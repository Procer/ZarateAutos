const { poolPromise, sql } = require('../../models/db');
const puppeteer = require('puppeteer');

class PublicController {
    static async getInventory(req, res) {
        const { make, model, maxPrice, agencyId } = req.query;
        try {
            const pool = await poolPromise;
            let query = `
                SELECT v.Id, v.Make, v.Model, v.[Year], v.Mileage, 
                       ISNULL(v.ViewsCount, 0) as ViewsCount, 
                       v.Description, v.Transmission, v.FuelType, v.VehicleType,
                       ISNULL(v.Price, 0) as Price,
                       ISNULL(v.Currency, 'USD') as Currency,
                       (SELECT ImageUrl FROM VehicleImages WHERE VehicleId = v.Id ORDER BY IsPrimary DESC FOR JSON PATH) as ImagesJson
                FROM Vehicles v
                INNER JOIN Agencies a ON v.AgencyId = a.Id
                WHERE v.Status IN ('PUBLISHED', 'ACTIVE', 'PUBLISHED_EDITABLE') 
                AND (
                    a.SubscriptionStatus = 'ACTIVE' 
                    OR DATEADD(day, 8, ISNULL(a.NextBillingDate, GETDATE())) >= GETDATE()
                )
            `;
            const request = pool.request();

            if (agencyId) {
                query += ` AND v.AgencyId = @agencyId`;
                request.input('agencyId', sql.Int, agencyId);
            }

            if (make && make !== 'ALL' && make !== 'TODOS') {
                query += ` AND UPPER(v.Make) = UPPER(@make)`;
                request.input('make', sql.NVarChar, make);
            }
            if (model && model.trim() !== '' && model !== 'ALL') {
                query += ` AND (UPPER(v.Model) LIKE UPPER(@model) OR UPPER(v.Make) LIKE UPPER(@model))`;
                request.input('model', sql.NVarChar, `%${model.trim()}%`);
            }
            let finalQuery = `SELECT * FROM (${query}) as X WHERE Price <= @maxPrice ORDER BY Id DESC`;
            request.input('maxPrice', sql.Decimal, maxPrice ? parseFloat(maxPrice) : 999999999);
            const result = await request.query(finalQuery);
            res.json(result.recordset || []);
        } catch (err) {
            console.error("Error en getInventory:", err.message);
            res.status(500).json([]);
        }
    }

    static async getAgencyProfile(req, res) {
        const { id } = req.params;
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('Id', sql.Int, id)
                .query(`
                    SELECT Name, LogoUrl, ContactPhone, BrandColorPrimary, BrandColorSecondary, AboutText
                    FROM Agencies
                    WHERE Id = @Id
                `);

            if (result.recordset.length === 0) return res.status(404).json({ error: "Agencia no encontrada" });
            res.json(result.recordset[0]);
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    }

    static async getVehicle(req, res) {
        const { id } = req.params;
        try {
            const pool = await poolPromise;

            // 1. Actualizar contador Y Registro detallado
            await pool.request()
                .input('Id', sql.Int, id)
                .input('Ip', sql.NVarChar, req.ip || req.connection.remoteAddress)
                .query(`
                    UPDATE Vehicles SET ViewsCount = ISNULL(ViewsCount, 0) + 1 WHERE Id = @Id;
                    INSERT INTO InteractionLogs (VehicleId, ActionType, IpAddress) VALUES (@Id, 'MORE_DETAILS', @Ip);
                `);

            // 2. Obtener Datos del Vehículo (Excluyendo PurchasePrice!)
            const vRes = await pool.request().input('Id', sql.Int, id).query(`
                SELECT v.Id, v.Vin, v.Make, v.Model, v.[Year], v.Mileage, v.Description, 
                       v.VehicleType, v.Status, v.Transmission, v.FuelType, v.Condition,
                       v.ViewsCount, v.WhatsappClicks, v.ShareCount, v.PdfDownloads, v.MicrositeClicks,
                       v.CreatedAt, v.AgencyId,
                       ISNULL(p.Value, 0) as Price, ISNULL(p.Currency, 'USD') as Currency, a.Name as AgencyName
                FROM Vehicles v 
                LEFT JOIN Agencies a ON v.AgencyId = a.Id
                OUTER APPLY (SELECT TOP 1 Value, Currency FROM PriceHistory WHERE VehicleId = v.Id ORDER BY Timestamp DESC) p
                WHERE v.Id = @Id
            `);

            if (vRes.recordset.length === 0) return res.status(404).json({ error: "No encontrado" });
            const vehicle = vRes.recordset[0];

            // 3. Obtener Imágenes por separado (Más seguro)
            const imgRes = await pool.request().input('Id', sql.Int, id).query(`
                SELECT ImageUrl FROM VehicleImages WHERE VehicleId = @Id ORDER BY IsPrimary DESC
            `);

            vehicle.Images = imgRes.recordset;
            res.json(vehicle);
        } catch (e) {
            console.error("Error en getVehicle:", e.message);
            res.status(500).json({ error: e.message });
        }
    }

    static async trackGeneric(req, res) {
        const { id, type } = req.params;
        const { agencyId } = req.query; // Opcional, para interacciones a nivel agencia
        const ip = req.ip || req.connection.remoteAddress;

        try {
            const pool = await poolPromise;
            const actionType = type.toUpperCase();
            const request = pool.request()
                .input('Type', sql.NVarChar, actionType)
                .input('Ip', sql.NVarChar, ip);

            if (id) {
                request.input('Id', sql.Int, id);
                await request.query(`
                    IF @Type LIKE 'AD_%' 
                    BEGIN
                        IF @Type = 'AD_CLICK' UPDATE ADM_Publicidades SET ClicksCount = ISNULL(ClicksCount, 0) + 1 WHERE Id = @Id;
                        IF @Type = 'AD_VIEW'  UPDATE ADM_Publicidades SET ViewsCount = ISNULL(ViewsCount, 0) + 1 WHERE Id = @Id;
                        -- Not inserting into InteractionLogs to avoid VehicleId Foreign Key mismatch
                    END
                    ELSE 
                    BEGIN
                        INSERT INTO InteractionLogs (VehicleId, ActionType, IpAddress) VALUES (@Id, @Type, @Ip);
                        IF @Type = 'WHATSAPP' UPDATE Vehicles SET WhatsappClicks = ISNULL(WhatsappClicks, 0) + 1 WHERE Id = @Id;
                        IF @Type = 'SHARE' UPDATE Vehicles SET ShareCount = ISNULL(ShareCount, 0) + 1 WHERE Id = @Id;
                        IF @Type = 'PDF_DOWNLOAD' UPDATE Vehicles SET PdfDownloads = ISNULL(PdfDownloads, 0) + 1 WHERE Id = @Id;
                        IF @Type = 'MICROSITE_LINK' UPDATE Vehicles SET MicrositeClicks = ISNULL(MicrositeClicks, 0) + 1 WHERE Id = @Id;
                    END
                `);
            } else {
                request.input('AgencyId', sql.Int, agencyId ? parseInt(agencyId) : null);
                await request.query(`
                    INSERT INTO InteractionLogs (ActionType, IpAddress, AgencyId) VALUES (@Type, @Ip, @AgencyId);
                    
                    -- Si es una interacción de agencia, intentar actualizar contador
                    IF @Type = 'AGENCY_WHATSAPP' AND @AgencyId IS NOT NULL 
                        UPDATE Agencies SET AgencyWhatsappClicks = ISNULL(AgencyWhatsappClicks, 0) + 1 WHERE Id = @AgencyId;
                `);
            }
            res.json({ success: true });
        } catch (e) {
            console.error("❌ Error en trackGeneric:", e.message);
            res.status(500).json({ error: e.message });
        }
    }

    static async trackSearch(req, res) {
        const { agencyId, make, model, price, condition, trans, fuel, year, type, resultCount } = req.body;
        const ip = req.ip || req.connection.remoteAddress;

        console.log("📊 [TRACK-SEARCH] Datos recibidos:", { make, model, condition, trans, fuel, year, type, resultCount });

        try {
            const pool = await poolPromise;
            await pool.request()
                .input('AgencyId', sql.Int, agencyId ? parseInt(agencyId) : null)
                .input('Make', sql.NVarChar, make || 'ALL')
                .input('Model', sql.NVarChar, model || 'ALL')
                .input('Price', sql.Decimal(18, 2), price ? parseFloat(price) : 999999999)
                .input('Condition', sql.NVarChar, condition || 'ALL')
                .input('Trans', sql.NVarChar, trans || 'ALL')
                .input('Fuel', sql.NVarChar, fuel || 'ALL')
                .input('Year', sql.NVarChar, year || 'ALL')
                .input('Type', sql.NVarChar, type || 'ALL')
                .input('ResultCount', sql.Int, resultCount || 0)
                .input('Ip', sql.NVarChar, ip)
                .query(`
                    INSERT INTO SearchLogs (AgencyId, Make, Model, MaxPrice, Condition, Transmission, FuelType, [Year], VehicleType, ResultCount, IpAddress)
                    VALUES (@AgencyId, @Make, @Model, @Price, @Condition, @Trans, @Fuel, @Year, @Type, @ResultCount, @Ip)
                `);
            res.json({ success: true });
        } catch (e) {
            console.error("❌ Error en trackSearch:", e.message);
            res.status(500).json({ error: e.message });
        }
    }

    static async getSearchTrends(req, res) {
        const { agencyId } = req.query;
        try {
            const pool = await poolPromise;

            // Función helper para obtener TOP 5 de una columna
            const getTop = async (column, where = "WHERE 1=1") => {
                const request = pool.request();
                if (agencyId && agencyId !== 'null') {
                    where += " AND AgencyId = @AgencyId";
                    request.input('AgencyId', sql.Int, agencyId);
                }
                const result = await request.query(`
                    SELECT TOP 5 ${column} as Label, COUNT(*) as Value 
                    FROM SearchLogs 
                    ${where} AND ${column} IS NOT NULL AND ${column} != 'ALL' AND ${column} != ''
                    GROUP BY ${column} ORDER BY Value DESC
                `);
                return result.recordset;
            };

            const trends = {
                makes: await getTop('Make'),
                models: await getTop('Model'),
                transmissions: await getTop('Transmission'),
                fuels: await getTop('FuelType'),
                conditions: await getTop('Condition'),
                years: await getTop('[Year]'),
                types: await getTop('VehicleType'),
                totalSearches: 0,
                totalVisits: 0
            };

            const countReq = pool.request();
            let countQuery = "SELECT COUNT(*) as Total FROM SearchLogs WHERE 1=1";
            if (agencyId && agencyId !== 'null') {
                countQuery += " AND AgencyId = @AgencyId";
                countReq.input('AgencyId', sql.Int, agencyId);
            }
            const countRes = await countReq.query(countQuery);
            trends.totalSearches = countRes.recordset[0].Total;

            const visitReq = pool.request();
            let visitQuery = "SELECT COUNT(*) as Total FROM InteractionLogs WHERE ActionType IN ('MORE_DETAILS', 'VIEW_INVENTORY')";
            if (agencyId && agencyId !== 'null') {
                visitQuery = `
                    SELECT COUNT(*) as Total FROM InteractionLogs i
                    LEFT JOIN Vehicles v ON i.VehicleId = v.Id
                    WHERE i.ActionType IN ('MORE_DETAILS', 'VIEW_INVENTORY')
                    AND (v.AgencyId = @AgencyId OR i.AgencyId = @AgencyId)
                `;
                visitReq.input('AgencyId', sql.Int, agencyId);
            }
            const visitRes = await visitReq.query(visitQuery);
            trends.totalVisits = visitRes.recordset[0].Total;

            res.json(trends);
        } catch (e) {
            console.error("Error en getSearchTrends:", e.message);
            res.status(500).json({ error: e.message });
        }
    }

    static async getTemporalStats(req, res) {
        const { agencyId } = req.query;
        try {
            const pool = await poolPromise;

            const getStats = async (periodType) => {
                let datePart = "";
                let labels = [];
                let offset = 1;

                switch (periodType) {
                    case 'hour':
                        datePart = "DATEPART(HOUR, Timestamp)";
                        labels = Array.from({ length: 24 }, (_, i) => `${i}h`);
                        offset = 0;
                        break;
                    case 'weekday':
                        datePart = "DATEPART(WEEKDAY, Timestamp)";
                        labels = ['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab'];
                        break;
                    case 'month':
                        datePart = "DATEPART(MONTH, Timestamp)";
                        labels = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
                        break;
                    case 'year':
                        datePart = "DATEPART(YEAR, Timestamp)";
                        break;
                }

                const request = pool.request();
                let searchWhere = "WHERE 1=1";
                if (agencyId && agencyId !== 'null') {
                    searchWhere += " AND AgencyId = @AgencyId";
                    request.input('AgencyId', sql.Int, agencyId);
                }

                const query = `
                    SELECT ${datePart} as LabelPart, COUNT(*) as Value 
                    FROM SearchLogs 
                    ${searchWhere}
                    GROUP BY ${datePart}
                    ORDER BY LabelPart ASC
                `;

                const result = await request.query(query);

                if (periodType === 'year') {
                    return result.recordset.map(r => ({ Label: r.LabelPart.toString(), Value: r.Value }));
                }

                return labels.map((l, i) => {
                    const match = result.recordset.find(r => r.LabelPart === (i + offset));
                    return { Label: l, Value: match ? match.Value : 0 };
                });
            };

            res.json({
                hourly: await getStats('hour'),
                weekly: await getStats('weekday'),
                monthly: await getStats('month'),
                annual: await getStats('year')
            });
        } catch (e) {
            console.error("Error en getTemporalStats:", e.message);
            res.status(500).json({ error: e.message });
        }
    }

    static async generatePDF(req, res) {
        const { id } = req.params;
        const ip = req.ip || req.connection.remoteAddress;
        let browser;
        try {
            const pool = await poolPromise;

            // 1. Log PDF Download Tracking
            await pool.request()
                .input('Id', sql.Int, id)
                .input('Ip', sql.NVarChar, ip)
                .query(`
                    UPDATE Vehicles SET PdfDownloads = ISNULL(PdfDownloads, 0) + 1 WHERE Id = @Id;
                    INSERT INTO InteractionLogs (VehicleId, ActionType, IpAddress) VALUES (@Id, 'PDF_DOWNLOAD', @Ip);
                `);

            // 2. Fetch Vehicle Data (Full) con Join a Agencia para datos reales
            const vRes = await pool.request().input('Id', sql.Int, id).query(`
                SELECT v.Make, v.Model, v.[Year], v.Vin, v.Mileage, v.Description, v.VehicleType,
                       v.Transmission, v.FuelType, v.Condition, v.QrCodeUrl, 
                       ISNULL(a.Location, 'Zárate, Buenos Aires') as Location, 
                       ISNULL(a.Name, 'ZÁRATE AUTOS') as AgencyName,
                       (SELECT TOP 1 Value FROM PriceHistory WHERE VehicleId = v.Id ORDER BY Timestamp DESC) as Price,
                       (SELECT TOP 1 Currency FROM PriceHistory WHERE VehicleId = v.Id ORDER BY Timestamp DESC) as Currency,
                       (SELECT TOP 1 ImageUrl FROM VehicleImages WHERE VehicleId = v.Id AND IsPrimary = 1) as MainImage,
                       (SELECT ImageUrl FROM VehicleImages WHERE VehicleId = v.Id FOR JSON PATH) as Gallery
                FROM Vehicles v 
                LEFT JOIN Agencies a ON v.AgencyId = a.Id
                WHERE v.Id = @Id
            `);

            if (vRes.recordset.length === 0) return res.status(404).send("Vehículo no encontrado");
            const v = vRes.recordset[0];

            // Parseo seguro de la galería
            let gallery = [];
            if (v.Gallery) {
                try {
                    gallery = typeof v.Gallery === 'string' ? JSON.parse(v.Gallery) : v.Gallery;
                } catch (pe) { console.error("Error parsing gallery JSON:", pe); }
            }

            const formatCurrency = (val, curr = 'ARS') => {
                if (!val) return 'Consultar Precio';
                const symbol = curr === 'USD' ? 'u$s ' : '$ ';
                return symbol + new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(val);
            };
            const formatKM = (val) => new Intl.NumberFormat('es-AR').format(val || 0) + ' KM';

            // Puppeteer headless render
            browser = await puppeteer.launch({
                headless: 'new',
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });
            const page = await browser.newPage();

            const baseUrl = req.protocol + '://' + req.get('host');
            const fullImageUrl = v.MainImage ? (v.MainImage.startsWith('http') ? v.MainImage : baseUrl + v.MainImage) : 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=1200';
            const qrCodeUrl = v.QrCodeUrl || '';

            // Premium PDF HTML Template
            const html = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <style>
                        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&display=swap');
                        * { box-sizing: border-box; -webkit-print-color-adjust: exact; }
                        body { font-family: 'Inter', sans-serif; margin: 0; padding: 0; background: #040506; color: #ffffff; }
                        .page { padding: 40px; min-height: 100vh; display: flex; flex-direction: column; }
                        .section { break-inside: avoid; margin-bottom: 30px; }
                        header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid rgba(255,255,255,0.05); padding-bottom: 20px; margin-bottom: 30px; }
                        .logo { font-weight: 900; font-size: 24px; letter-spacing: -1px; color: #fff; }
                        .hero-image { width: 100%; height: 420px; background: #111; border-radius: 24px; overflow: hidden; border: 1px solid rgba(255,255,255,0.05); }
                        .hero-image img { width: 100%; height: 100%; object-fit: cover; }
                        .title-section { margin-top: 30px; }
                        .make-model { font-size: 42px; font-weight: 900; margin: 0; line-height: 1.1; letter-spacing: -1.5px; }
                        .price { font-size: 32px; color: #ff5f56; font-weight: 700; margin-top: 5px; }
                        .specs-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-top: 30px; }
                        .spec-item { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); padding: 15px; border-radius: 16px; }
                        .spec-label { font-size: 9px; text-transform: uppercase; color: #94a3b8; font-weight: 700; letter-spacing: 0.5px; margin-bottom: 4px; display: block; }
                        .spec-value { font-size: 15px; font-weight: 700; color: #fff; text-transform: capitalize; }
                        .description-box { background: rgba(255,255,255,0.02); padding: 25px; border-radius: 20px; border: 1px solid rgba(255,255,255,0.05); }
                        .description-box h3 { margin-top: 0; font-size: 11px; text-transform: uppercase; color: #ff5f56; margin-bottom: 12px; letter-spacing: 1.5px; }
                        .description-box p { color: #cbd5e1; line-height: 1.6; font-size: 13px; margin: 0; white-space: pre-wrap; }
                        .gallery-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; }
                        .gallery-item { height: 140px; border-radius: 12px; overflow: hidden; border: 1px solid rgba(255,255,255,0.05); }
                        .gallery-item img { width: 100%; height: 100%; object-fit: cover; }
                        
                        footer { 
                            margin-top: auto; 
                            padding-top: 30px; 
                            display: flex; 
                            justify-content: space-between; 
                            align-items: center; 
                            border-top: 1px solid rgba(255,255,255,0.05); 
                        }
                        .footer-left { display: flex; align-items: center; gap: 20px; }
                        .qr-box { width: 80px; height: 80px; background: white; padding: 5px; border-radius: 8px; }
                        .qr-box img { width: 100%; height: 100%; }
                        .vin-info { display: flex; flex-direction: column; gap: 4px; }
                        .vin-code { font-family: monospace; color: #475569; font-size: 11px; letter-spacing: 1px; }
                        .footer-addr { text-align: right; color: #64748b; font-size: 10px; font-weight: 500; }
                    </style>
                </head>
                <body>
                    <div class="page">
                        <header>
                            <div style="display: flex; align-items: center; gap: 15px;">
                                <img src="${baseUrl}/LogoZarateAutos.png" style="height: 50px; width: auto;" />
                                <div class="logo">ZÁRATE AUTOS</div>
                            </div>
                            <div style="font-size: 10px; color: #64748b; font-weight: bold; letter-spacing: 1px;">FICHA TÉCNICA OFICIAL</div>
                        </header>
                        <div class="section">
                            <div class="hero-image">
                                <img src="${fullImageUrl}" />
                            </div>
                            <div class="title-section">
                                <h1 class="make-model">${v.Make} ${v.Model}</h1>
                                <div class="price">${formatCurrency(v.Price, v.Currency)}</div>
                            </div>
                            <div class="specs-grid">
                                <div class="spec-item"><span class="spec-label">Año</span><span class="spec-value">${v.Year}</span></div>
                                <div class="spec-item"><span class="spec-label">Kilometraje</span><span class="spec-value">${formatKM(v.Mileage)}</span></div>
                                <div class="spec-item"><span class="spec-label">Transmisión</span><span class="spec-value">${v.Transmission || 'Consultar'}</span></div>
                                <div class="spec-item"><span class="spec-label">Combustible</span><span class="spec-value">${v.FuelType || 'Nafta'}</span></div>
                                <div class="spec-item"><span class="spec-label">Tipo</span><span class="spec-value">${v.VehicleType || 'Sedán'}</span></div>
                            </div>
                        </div>
                        <div class="section description-box">
                            <h3>Reseña y Equipamiento</h3>
                            <p>${v.Description || 'Unidad seleccionada bajo los más altos estándares de calidad de Zárate Autos.'}</p>
                        </div>
                        ${gallery.length > 1 ? `
                        <div class="section">
                            <h3 style="font-size: 11px; text-transform: uppercase; color: #ff5f56; margin-bottom: 15px; letter-spacing: 1.5px;">Galería de Imágenes</h3>
                            <div class="gallery-grid">
                                ${gallery.filter(img => img.ImageUrl !== v.MainImage).slice(0, 6).map(img => `
                                    <div class="gallery-item">
                                        <img src="${img.ImageUrl.startsWith('http') ? img.ImageUrl : baseUrl + img.ImageUrl}" />
                                    </div>
                                `).join('')}
                            </div>
                        </div>` : ''}
                        <footer>
                            <div class="footer-left">
                                ${qrCodeUrl ? `
                                <div class="qr-box">
                                    <img src="${qrCodeUrl}" />
                                </div>
                                ` : ''}
                            </div>
                            <div class="footer-addr">${v.AgencyName || 'Zárate Autos'} • www.zarateautos.com.ar<br>${v.Location || 'Buenos Aires, Argentina'}</div>
                        </footer>
                    </div>
                </body>
                </html>
            `;

            await page.setContent(html);
            const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true, margin: { top: '0', right: '0', bottom: '0', left: '0' } });
            await browser.close();

            res.set({
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="Ficha_${v.Vin || 'Vehiculo'}.pdf"`,
                'Content-Length': pdfBuffer.length
            });
            res.send(pdfBuffer);
        } catch (e) {
            console.error("Error generating PDF:", e);
            if (browser) await browser.close();
            res.status(500).send("Error al generar PDF");
        }
    }

    static async getAdvertisements(req, res) {
        try {
            const pool = await poolPromise;
            await pool.request().query(`IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='SystemSettings' and xtype='U') CREATE TABLE SystemSettings ([Key] NVARCHAR(100) PRIMARY KEY, [Value] NVARCHAR(MAX) NOT NULL, LastUpdated DATETIME DEFAULT GETDATE())`);
            const result = await pool.request().query(`
                SELECT Id, ImageUrl, LinkUrl FROM ADM_Publicidades WHERE IsActive = 1 AND ExpirationDate >= GETDATE() ORDER BY CreatedAt DESC;
                SELECT [Value] FROM SystemSettings WHERE [Key] = 'AD_FREQUENCY';
            `);

            const ads = result.recordsets[0] || [];
            const frequency = result.recordsets[1] && result.recordsets[1][0] ? parseInt(result.recordsets[1][0].Value) : 6;

            res.json({ ads, frequency });
        } catch (err) {
            console.error("Error en getAdvertisements:", err.message);
            res.json({ ads: [], frequency: 6 });
        }
    }
}

module.exports = PublicController;
