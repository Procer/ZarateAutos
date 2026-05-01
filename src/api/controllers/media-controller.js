const { poolPromise, sql } = require('../../models/db');
const sharp = require('sharp');
const QRCode = require('qrcode');
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class MediaController {

    // 1. Upload Images (Base64) & WebP conversion
    static async uploadImage(req, res) {
        const { vehicleId } = req.params;
        const { imageBase64, isPrimary } = req.body;
        if (!imageBase64) return res.status(400).json({ error: "No image provided" });

        try {
            // Remove data:image/...;base64, header
            const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
            const buffer = Buffer.from(base64Data, 'base64');

            // Process with Sharp to optimized WebP
            const filename = `veh_${vehicleId}_${crypto.randomBytes(4).toString('hex')}.webp`;
            const uploadDir = path.join(__dirname, '../../public-site/assets/uploads');

            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }

            const filepath = path.join(uploadDir, filename);
            await sharp(buffer)
                .resize({ width: 1200, withoutEnlargement: true })
                .webp({ quality: 80 })
                .toFile(filepath);

            const imageUrl = `/assets/uploads/${filename}`;

            // Save to DB
            const pool = await poolPromise;
            await pool.request()
                .input('VehicleId', sql.Int, vehicleId)
                .input('ImageUrl', sql.NVarChar, imageUrl)
                .input('IsPrimary', sql.Bit, isPrimary === true ? 1 : 0)
                .query(`
                    INSERT INTO VehicleImages (VehicleId, ImageUrl, IsPrimary)
                    VALUES (@VehicleId, @ImageUrl, @IsPrimary)
                `);

            res.json({ success: true, url: imageUrl });
        } catch (err) {
            console.error('Image upload crash:', err);
            res.status(500).json({ error: "Failed to process image" });
        }
    }

    // 2. Generate QR Code
    static async generateQr(req, res) {
        const { vehicleId } = req.params;
        try {
            // URL dinámica basada en el host actual
            const protocol = req.protocol;
            const host = req.get('host');
            const publicUrl = `${protocol}://${host}/?v=${vehicleId}`;
            
            console.log(`Generando QR para: ${publicUrl}`);
            
            const qrDataUrl = await QRCode.toDataURL(publicUrl, { 
                width: 600,
                margin: 2,
                color: { dark: '#040506', light: '#ffffff' } 
            });

            const pool = await poolPromise;
            await pool.request()
                .input('Id', sql.Int, vehicleId)
                .input('Qr', sql.NVarChar, qrDataUrl)
                .query(`UPDATE Vehicles SET QrCodeUrl = @Qr WHERE Id = @Id`);

            res.json({ success: true, qr: qrDataUrl });
        } catch (err) {
            console.error("QR Error:", err);
            res.status(500).json({ error: "QR generation failed", details: err.message });
        }
    }

    // 3. Generate PDF Spec Sheet (Puppeteer)
    static async generatePdf(req, res) {
        const { vehicleId } = req.params;
        let browser;
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('Id', sql.Int, vehicleId)
                .query(`
                    SELECT v.Make, v.Model, v.[Year], v.Vin, v.Mileage, v.Description, v.VehicleType,
                           v.QrCodeUrl,
                           (SELECT TOP 1 Value FROM PriceHistory WHERE VehicleId = v.Id ORDER BY Timestamp DESC) as Price,
                           (SELECT TOP 1 Currency FROM PriceHistory WHERE VehicleId = v.Id ORDER BY Timestamp DESC) as Currency,
                           (SELECT TOP 1 ImageUrl FROM VehicleImages WHERE VehicleId = v.Id AND IsPrimary = 1) as MainImage,
                           (SELECT ImageUrl FROM VehicleImages WHERE VehicleId = v.Id FOR JSON PATH) as Gallery
                    FROM Vehicles v 
                    WHERE v.Id = @Id
                `);

            if (result.recordset.length === 0) return res.status(404).json({ error: "Not found" });
            const v = result.recordset[0];
            const gallery = v.Gallery ? JSON.parse(v.Gallery) : [];
            const formatCurrency = (val, curr = 'ARS') => {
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
            const fullImageUrl = v.MainImage ? (v.MainImage.startsWith('http') ? v.MainImage : baseUrl + v.MainImage) : '';
            const qrCodeUrl = v.QrCodeUrl || '';

            // Build the HTML for a Premium PDF
            const html = `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&display=swap');
                        
                        * { box-sizing: border-box; -webkit-print-color-adjust: exact; }
                        
                        body { 
                            font-family: 'Inter', sans-serif; 
                            margin: 0; 
                            padding: 0; 
                            background: #040506; 
                            color: #ffffff;
                        }
                        
                        .page { 
                            padding: 40px; 
                            min-height: 100vh; 
                            display: flex;
                            flex-direction: column;
                        }

                        .section {
                            break-inside: avoid;
                            margin-bottom: 30px;
                        }
                        
                        header { 
                            display: flex; 
                            justify-content: space-between; 
                            align-items: center; 
                            border-bottom: 2px solid rgba(255,255,255,0.05); 
                            padding-bottom: 20px; 
                            margin-bottom: 30px; 
                        }
                        
                        .logo { font-weight: 900; font-size: 24px; letter-spacing: -1px; color: #fff; }
                        
                        .hero-image { 
                            width: 100%; 
                            height: 420px; 
                            background: #111; 
                            border-radius: 24px; 
                            overflow: hidden; 
                            border: 1px solid rgba(255,255,255,0.05); 
                        }
                        .hero-image img { width: 100%; height: 100%; object-fit: cover; }
                        
                        .title-section { margin-top: 30px; }
                        .make-model { font-size: 42px; font-weight: 900; margin: 0; line-height: 1.1; letter-spacing: -1.5px; }
                        .price { font-size: 32px; color: #ff5f56; font-weight: 700; margin-top: 5px; }
                        
                        .specs-grid { 
                            display: grid; 
                            grid-template-columns: repeat(4, 1fr); 
                            gap: 15px; 
                            margin-top: 30px;
                        }
                        
                        .spec-item { 
                            background: rgba(255,255,255,0.03); 
                            border: 1px solid rgba(255,255,255,0.08); 
                            padding: 15px; 
                            border-radius: 16px; 
                        }
                        
                        .spec-label { 
                            font-size: 9px; 
                            text-transform: uppercase; 
                            color: #94a3b8; 
                            font-weight: 700; 
                            letter-spacing: 0.5px; 
                            margin-bottom: 4px; 
                            display: block; 
                        }
                        
                        .spec-value { font-size: 15px; font-weight: 700; color: #fff; text-transform: capitalize; }
                        
                        .description-box { 
                            background: rgba(255,255,255,0.02); 
                            padding: 25px; 
                            border-radius: 20px; 
                            border: 1px solid rgba(255,255,255,0.05); 
                        }
                        
                        .description-box h3 { 
                            margin-top: 0; 
                            font-size: 11px; 
                            text-transform: uppercase; 
                            color: #ff5f56; 
                            margin-bottom: 12px; 
                            letter-spacing: 1.5px; 
                        }
                        
                        .description-box p { 
                            color: #cbd5e1; 
                            line-height: 1.6; 
                            font-size: 13px; 
                            margin: 0; 
                            white-space: pre-wrap;
                        }
                        
                        .gallery-grid {
                            display: grid;
                            grid-template-columns: repeat(3, 1fr);
                            gap: 15px;
                        }
                        
                        .gallery-item {
                            height: 140px;
                            border-radius: 12px;
                            overflow: hidden;
                            border: 1px solid rgba(255,255,255,0.05);
                        }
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

                        @media print {
                            body { background: #040506 !important; }
                            .page { min-height: 100%; }
                        }
                    </style>
                </head>
                <body>
                    <div class="page">
                        <header>
                            <div class="logo">ZÁRATE AUTOS</div>
                            <div style="font-size: 10px; color: #64748b; font-weight: bold; letter-spacing: 1px;">FICHA TÉCNICA OFICIAL</div>
                        </header>
                        
                        <div class="section">
                            <div class="hero-image">
                                <img src="${fullImageUrl || 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=1200'}" />
                            </div>
                            
                            <div class="title-section">
                                <h1 class="make-model">${v.Make} ${v.Model}</h1>
                                <div class="price">${v.Price ? formatCurrency(v.Price, v.Currency) : 'Consultar Precio'}</div>
                            </div>
                            
                            <div class="specs-grid">
                                <div class="spec-item">
                                    <span class="spec-label">Año</span>
                                    <span class="spec-value">${v.Year}</span>
                                </div>
                                <div class="spec-item">
                                    <span class="spec-label">Kilometraje</span>
                                    <span class="spec-value">${formatKM(v.Mileage)}</span>
                                </div>
                                <div class="spec-item">
                                    <span class="spec-label">Transmisión</span>
                                    <span class="spec-value">Consultar</span>
                                </div>
                                <div class="spec-item">
                                    <span class="spec-label">Combustible</span>
                                    <span class="spec-value">Nafta / GNC</span>
                                </div>
                                <div class="spec-item">
                                    <span class="spec-label">Tipo</span>
                                    <span class="spec-value">${v.VehicleType || 'Sedán'}</span>
                                </div>
                                <div class="spec-item">
                                    <span class="spec-label">Condición</span>
                                    <span class="spec-value">Seleccionado</span>
                                </div>
                                <div class="spec-item">
                                    <span class="spec-label">Color</span>
                                    <span class="spec-value">Consultar</span>
                                </div>
                                <div class="spec-item">
                                    <span class="spec-label">Ubicación</span>
                                    <span class="spec-value">Zárate, BA</span>
                                </div>
                            </div>
                        </div>
                        
                        <div class="section description-box">
                            <h3>Reseña y Equipamiento</h3>
                            <p>${v.Description || 'Unidad seleccionada bajo los más altos estándares de calidad de Zárate Autos. Documentación lista para transferir y garantía de satisfacción.'}</p>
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
                        </div>
                        ` : ''}
                        
                        <footer>
                            <div class="footer-left">
                                ${qrCodeUrl ? `
                                <div class="qr-box">
                                    <img src="${qrCodeUrl}" />
                                </div>
                                ` : ''}
                                <div class="vin-info">
                                    <div class="vin-code">VIN: ${v.Vin || 'N/A'}</div>
                                    <div style="font-size: 9px; color: #64748b;">Escanea para ver más detalles</div>
                                </div>
                            </div>
                            <div class="footer-addr">
                                Zárate Autos • www.zarateautos.com.ar<br>
                                Buenos Aires, Argentina
                            </div>
                        </footer>
                    </div>
                </body>
                </html>
            `;

            await page.setContent(html);
            const pdfBuffer = await page.pdf({
                format: 'A4',
                printBackground: true,
                margin: { top: '0px', right: '0px', bottom: '0px', left: '0px' }
            });
            await browser.close();

            res.set({
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="Ficha_${v.Vin || 'Vehiculo'}.pdf"`,
                'Content-Length': pdfBuffer.length
            });
            res.send(pdfBuffer);

        } catch (err) {
            console.error('PDF generation error', err);
            if (browser) await browser.close();
            res.status(500).json({ error: "PDF Generation Failed: " + err.message });
        }
    }
}

module.exports = MediaController;
