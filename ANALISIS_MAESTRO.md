# ANÁLISIS MAESTRO: ZarateAutos - Sistema de Clasificados de Alta Fidelidad

Este documento consolida la totalidad de los requerimientos y especificaciones del sistema, actuando como la **Única Fuente de Verdad** (SSOT) para el desarrollo, auditoría y despliegue del proyecto.

---

## 1. Misión y Estrategia (SOP 01 - Stitch PRD)
El sistema ZarateAutos, según el PRD generado en Google Stitch, se centra en:
- **Branding Personal:** El sitio destaca la figura de **Ricardo Zárate (Fundador & CEO)** como garante de "hitos de ingeniería y diseño".
- **Higiene de Datos:** Vida útil de 30 días + 8 días de gracia. Purga física a los 45 días.
- **Ecosistema de Agencias:** URL única (`tuweb.com/agencia`), micro-sitios y "Certificado Premium".
- **Monetización:** Modelo de **Unidad de Publicación (UP)** basado en slots prepagos vía Mercado Pago.

## 2. Ciclo de Vida y Auditoría IA (SOP 02)
El vehículo atraviesa estados críticos automatizados:
1.  **Suscripción:** Validación de cupo (Slots) antes de la carga.
2.  **GEMA Auditor (IA):** Análisis de visuales (calidad, rostros, logos externos).
    - *Fallo:* `AUDIT_REJECTED` (Invisibilidad inmediata).
    - *Éxito:* `PUBLISHED_EDITABLE`.
3.  **Inmutabilidad (120 min):** Tras este tiempo, los campos clave se bloquean.
    - **Regla de Oro:** El precio solo puede bajar tras la ventana de gracia.
4.  **Expiración y Purga:** 
    - Día 30: `EXPIRED`.
    - Día 38: `ARCHIVED`.
    - Día 45: **Purga física** de activos del VPS.

## 3. Arquitectura Técnica e Infraestructura (SOP 03)
- **Stack:** Node.js (Express), SQL Server, Redis (Colas), SQLite (Auditoría local), Sharp (WebP), Puppeteer (PDF).
- **Orquestación MCP:**
    - **Stitch:** `https://stitch.googleapis.com/mcp` (Diseño asistido por IA).
    - **Filesystem:** Gestión de storage `/var/www/zarate-autos/data/storage`.
    - **Sqlite:** Cola de mensajes de alta velocidad para GEMA Auditor.
- **Nginx:** Wildcard subdomains (`*.zarateautos.com.ar`) redirigidos al API Gateway.

## 4. Contrato de Datos e Integridad (SOP 04)
- **Primary Logic Key:** `vin` (Vehicle Identification Number).
- **Inmutabilidad:** Tabla `price_history` de tipo *Append-only*.
- **Contrato ZarateVehicle (TS):**
    ```typescript
    interface ZarateVehicle {
      readonly uuid: string;
      readonly vin: string;
      status: 'DRAFT' | 'PENDING_AUDIT' | 'AUDIT_REJECTED' | 'PUBLISHED_EDITABLE' | 'EXPIRED' | 'SOLD';
      price: { current: number; history: Array<{timestamp, value, reason}> };
      auditPayload: { imageUrl, facesDetected, brandLogoMatch };
      pdfMetadata: { qrUrl, agencyLogo };
    }
    ```

## 5. Interfaz Transaccional: Dashboard Stitch (SOP 05)
La interfaz refleja la estética **"Emerald Dark"** definida en el lienzo de Stitch:
- **Design Tokens:** 
    - `--bg-primary`: `#040506` (Noche Profunda)
    - `--accent-success`: `#2ea043` (Emerald Glow)
    - **Efectos:** Glassmorphism avanzado y gradientes radiales.
- **Tri-View (Vistas del Dashboard):**
    1.  **Compact:** Tabla de alta densidad para gestión rápida.
    2.  **Standard:** Listado con detalles e historial de precios visible.
    3.  **Grid:** Cards visuales con énfasis en imágenes optimizadas (WebP).
- **Componentes Clave:** 
    - `toggle-theme-switch` (Control de tema)
    - `txt-vin-display` (Copiado de VIN monospaced)
    - `pdf-download-action` (Ficha única de marca blanca)

---

> [!IMPORTANT]
> Este informe sustituye a los SOPs individuales como guía de referencia única. Cualquier discrepancia futura debe resolverse contra este análisis maestro.
