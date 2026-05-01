const { poolPromise, sql } = require('../../models/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class AuthController {
    // Generar Token JWT
    static generateToken(user) {
        return jwt.sign(
            { id: user.Id, email: user.Email, role: user.Role, agencyId: user.AgencyId },
            process.env.JWT_SECRET || 'zarate_secret_key_2024',
            { expiresIn: '24h' }
        );
    }

    // Registro Tradicional (Email/Password)
    static async register(req, res) {
        const { email, password, role = 'PARTICULAR' } = req.body;

        try {
            const pool = await poolPromise;

            // Verificar si el usuario ya existe
            const checkUser = await pool.request()
                .input('Email', sql.NVarChar, email)
                .query('SELECT Id FROM Users WHERE Email = @Email');

            if (checkUser.recordset.length > 0) {
                return res.status(400).json({ error: "El email ya está registrado" });
            }

            // Encriptar contraseña
            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(password, salt);

            // Insertar usuario
            const result = await pool.request()
                .input('Email', sql.NVarChar, email)
                .input('Password', sql.NVarChar, passwordHash)
                .input('Role', sql.NVarChar, role)
                .query(`
                    INSERT INTO Users (Email, Password, Role) 
                    VALUES (@Email, @Password, @Role);
                    SELECT SCOPE_IDENTITY() as Id;
                `);

            const newUser = { Id: result.recordset[0].Id, Email: email, Role: role };
            const token = AuthController.generateToken(newUser);

            res.status(201).json({
                success: true,
                token,
                user: { id: newUser.Id, email: newUser.Email, role: newUser.Role }
            });

        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    // Login Tradicional
    static async login(req, res) {
        const { email, password } = req.body;
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('Email', sql.NVarChar, email)
                .query('SELECT * FROM Users WHERE Email = @Email');

            if (result.recordset.length === 0) {
                return res.status(401).json({ error: "Credenciales inválidas" });
            }

            const user = result.recordset[0];

            // Si el usuario se registró con Google/FB y no tiene password
            if (!user.Password) {
                return res.status(401).json({ error: "Esta cuenta utiliza inicio de sesión social" });
            }

            // Comparar Hash (Soporte temporal para texto plano del seed si es necesario)
            let isMatch = false;
            if (user.Password.startsWith('$2a$') || user.Password.startsWith('$2b$')) {
                isMatch = await bcrypt.compare(password, user.Password);
            } else {
                // Fallback para las cuentas del seed inicial (texto plano)
                isMatch = (password === user.Password);
            }

            if (!isMatch) {
                return res.status(401).json({ error: "Credenciales inválidas" });
            }

            const token = AuthController.generateToken(user);
            res.json({
                success: true,
                token,
                user: { id: user.Id, email: user.Email, role: user.Role, agencyId: user.AgencyId }
            });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    // Lógica para Google y Facebook (Social Upsert)
    static async handleSocialAuth(profile, provider) {
        const { id, emails, displayName, photos } = profile;
        const email = emails[0].value;
        const avatar = photos && photos[0] ? photos[0].value : null;

        try {
            const pool = await poolPromise;

            // Buscar por Email primero (para vincular cuentas)
            let result = await pool.request()
                .input('Email', sql.NVarChar, email)
                .query('SELECT * FROM Users WHERE Email = @Email');

            let user;

            if (result.recordset.length > 0) {
                user = result.recordset[0];
                // Actualizar ID social si no lo tiene
                const updateField = provider === 'google' ? 'GoogleId' : 'FacebookId';
                if (!user[updateField]) {
                    await pool.request()
                        .input('Id', sql.Int, user.Id)
                        .input('SocialId', sql.NVarChar, id)
                        .input('Avatar', sql.NVarChar, avatar)
                        .query(`UPDATE Users SET ${updateField} = @SocialId, AvatarUrl = @Avatar WHERE Id = @Id`);
                }
            } else {
                // Crear nuevo usuario social
                const insertField = provider === 'google' ? 'GoogleId' : 'FacebookId';
                const insertResult = await pool.request()
                    .input('Email', sql.NVarChar, email)
                    .input('SocialId', sql.NVarChar, id)
                    .input('Avatar', sql.NVarChar, avatar)
                    .query(`
                        INSERT INTO Users (Email, ${insertField}, AvatarUrl, Role, IsEmailVerified) 
                        VALUES (@Email, @SocialId, @Avatar, 'PARTICULAR', 1);
                        SELECT SCOPE_IDENTITY() as Id;
                    `);

                user = { Id: insertResult.recordset[0].Id, Email: email, Role: 'PARTICULAR' };
            }

            return user;
        } catch (err) {
            console.error(`Error en handleSocialAuth:`, err);
            throw err;
        }
    }

    // Onboarding para nuevos usuarios (Elegir Agencia o Particular)
    static async onboarding(req, res) {
        const { userId, type } = req.body; // type: 'AGENCIA' or 'PARTICULAR'
        if (!userId || !type) return res.status(400).json({ error: "Faltan datos de usuario o tipo" });

        try {
            const pool = await poolPromise;

            // 1. Crear el contexto de Agencia (Necesario para el AgencyId)
            const agencyName = type === 'AGENCIA' ? `Mi Concesionaria` : `Perfil Particular`;
            const maxSlots = type === 'AGENCIA' ? 5 : 1;

            const agencyResult = await pool.request()
                .input('Name', sql.NVarChar, agencyName)
                .input('MaxSlots', sql.Int, maxSlots)
                .query(`
                    INSERT INTO Agencies (Name, MaxSlots, SubscriptionStatus, Plan) 
                    VALUES (@Name, @MaxSlots, 'ACTIVE', 'BRONCE');
                    SELECT SCOPE_IDENTITY() as Id;
                `);

            const agencyId = agencyResult.recordset[0].Id;
            const newRole = type === 'AGENCIA' ? 'ADMIN' : 'PARTICULAR';

            // 2. Vincular usuario a la agencia y actualizar rol
            await pool.request()
                .input('AgencyId', sql.Int, agencyId)
                .input('Role', sql.NVarChar, newRole)
                .input('UserId', sql.Int, userId)
                .query(`UPDATE Users SET AgencyId = @AgencyId, Role = @Role WHERE Id = @UserId`);

            // 3. Obtener usuario actualizado para regenerar token
            const userResult = await pool.request()
                .input('Id', sql.Int, userId)
                .query(`SELECT * FROM Users WHERE Id = @Id`);

            const user = userResult.recordset[0];
            const token = AuthController.generateToken(user);

            res.json({
                success: true,
                token,
                user: { id: user.Id, email: user.Email, role: user.Role, agencyId: user.AgencyId }
            });
        } catch (err) {
            console.error("Error en onboarding:", err);
            res.status(500).json({ error: err.message });
        }
    }
}

module.exports = AuthController;
