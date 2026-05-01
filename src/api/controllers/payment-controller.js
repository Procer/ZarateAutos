const { poolPromise, sql } = require('../../models/db');
const { MercadoPagoConfig, Preference, Payment } = require('mercadopago');

// Configurar Mercado Pago (Reemplazar con tu Access Token real en .env)
const client = new MercadoPagoConfig({
    accessToken: process.env.MP_ACCESS_TOKEN || 'APP_USR-7824838637766323-010418-472d829986377663234d-12345678' // Ejemplo de formato válido
});

const PLANS = {
    'PLAN_1': { slots: 1, price: 2900.00, title: 'Plan 1 Auto' },
    'PLAN_5': { slots: 5, price: 7900.00, title: 'Plan 5 Autos' },
    'PLAN_15': { slots: 15, price: 16900.00, title: 'Plan 15 Autos' },
    'PLAN_50': { slots: 50, price: 39900.00, title: 'Plan 50 Autos' }
};

class PaymentController {

    /**
     * Crea un link de pago (Preferencia) para un plan específico
     */
    static async createPreference(req, res) {
        console.log("💳 Creando preferencia para:", req.body);
        const { agencyId, planId } = req.body;

        if (!agencyId || !planId) {
            return res.status(400).json({ error: "Faltan parámetros (agencyId o planId)" });
        }

        const plan = PLANS[planId];
        if (!plan) {
            return res.status(400).json({ error: "Plan inválido" });
        }

        // --- MODO SIMULACIÓN SI NO HAY TOKEN ---
        if (!process.env.MP_ACCESS_TOKEN || process.env.MP_ACCESS_TOKEN.includes('TU_ACCESS_TOKEN')) {
            console.log("🧪 [SIMULACIÓN] Usando modo de prueba (Sin Token real)");
            const mockUrl = `${process.env.BACKEND_URL || 'http://localhost:3000'}/api/payments/webhook?test_agency=${agencyId}&test_plan=${planId}&redirect=true`;
            return res.json({ id: 'mock_pref_123', init_point: mockUrl });
        }

        try {
            const preference = new Preference(client);
            const body = {
                items: [
                    {
                        id: planId,
                        title: `${plan.title} (Zárate Autos)`,
                        quantity: 1,
                        unit_price: Number(plan.price),
                        currency_id: 'ARS'
                    }
                ],
                back_urls: {
                    success: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/index.html?payment=success`,
                    failure: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/index.html?payment=error`,
                    pending: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/index.html?payment=pending`
                },
                auto_return: 'approved',
                external_reference: String(agencyId),
                metadata: {
                    plan_id: planId,
                    agency_id: agencyId
                }
            };

            // Solo agregar notification_url si es HTTPS (Requisito de MP para webhooks reales)
            if (process.env.BACKEND_URL && process.env.BACKEND_URL.startsWith('https')) {
                body.notification_url = `${process.env.BACKEND_URL}/api/payments/webhook`;
            }

            const response = await preference.create({ body });
            res.json({ id: response.id, init_point: response.init_point });
        } catch (err) {
            console.error("❌ Error creando preferencia MP:", err);
            res.status(500).json({ error: err.message, details: err.cause || err });
        }
    }

    /**
     * Webhook que recibe las notificaciones de Mercado Pago
     */
    static async webhook(req, res) {
        const { query, body } = req;
        const topic = query.topic || query.type || body.topic || body.type;

        // --- PUERTA TRASERA DE PRUEBAS ---
        const testAgency = query.test_agency || body.test_agency;
        const testPlan = query.test_plan || body.test_plan;

        if (testAgency && testPlan) {
            const plan = PLANS[testPlan];
            if (plan) {
                console.log(`🧪 [TEST] Simulando acreditación de pago para plan ${testPlan}.`);
                try {
                    const agencyId = parseInt(testAgency);
                    const pool = await poolPromise;

                    await pool.request()
                        .input('Id', sql.Int, agencyId)
                        .input('Slots', sql.Int, plan.slots)
                        .input('PlanId', sql.NVarChar, testPlan)
                        .query(`
                            UPDATE Agencies 
                            SET SubscriptionStatus = 'ACTIVE',
                                MaxSlots = @Slots,
                                LastPaymentDate = GETDATE(),
                                NextBillingDate = DATEADD(month, 1, GETDATE()),
                                CurrentPlanId = @PlanId
                            WHERE Id = @Id
                        `);

                    console.log(`🧪 [TEST] Acreditado ${plan.title} a la Agencia ${agencyId}.`);
                    if (query.redirect) {
                        return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/index.html?payment=success`);
                    }
                    return res.sendStatus(200);
                } catch (err) {
                    console.error("🧪 [TEST] Error en simulación:", err);
                    return res.status(500).send("Error en simulación");
                }
            }
        }

        if (topic === 'payment') {
            const paymentId = query.id || query['data.id'] || body.data?.id;
            if (!paymentId) return res.sendStatus(200);

            try {
                const mpPayment = new Payment(client);
                const data = await mpPayment.get({ id: paymentId });

                if (data.status === 'approved') {
                    const agencyId = parseInt(data.external_reference);
                    const planId = data.metadata?.plan_id || data.additional_info?.items[0]?.id;
                    const plan = PLANS[planId];

                    if (!plan) throw new Error("Plan no identificado en el pago");

                    const pool = await poolPromise;

                    // 1. Actualizar Agencia
                    await pool.request()
                        .input('Id', sql.Int, agencyId)
                        .input('Slots', sql.Int, plan.slots)
                        .input('PlanId', sql.NVarChar, planId)
                        .query(`
                            UPDATE Agencies 
                            SET SubscriptionStatus = 'ACTIVE',
                                MaxSlots = @Slots,
                                LastPaymentDate = GETDATE(),
                                NextBillingDate = DATEADD(month, 1, GETDATE()),
                                CurrentPlanId = @PlanId
                            WHERE Id = @Id
                        `);

                    // 2. Registrar Pago
                    await pool.request()
                        .input('AgencyId', sql.Int, agencyId)
                        .input('PaymentId', sql.NVarChar, paymentId.toString())
                        .input('Amount', sql.Decimal(18, 2), data.transaction_amount)
                        .input('Status', sql.NVarChar, 'APPROVED')
                        .input('Slots', sql.Int, plan.slots)
                        .input('PlanId', sql.NVarChar, planId)
                        .query(`
                            INSERT INTO Payments (AgencyId, MercadoPagoPaymentId, Amount, Status, SlotsPurchased, PlanId)
                            VALUES (@AgencyId, @PaymentId, @Amount, @Status, @Slots, @PlanId)
                        `);
                }
            } catch (err) {
                console.error("Error procesando Webhook MP:", err);
            }
        }
        res.sendStatus(200);
    }
}

module.exports = PaymentController;
