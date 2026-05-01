# Informe Técnico: Proyecto ZarateAutos

## 1. Resumen Ejecutivo
ZarateAutos es una plataforma de clasificados de vehículos de alta fidelidad diseñada para ofrecer una experiencia premium tanto a agencias como a compradores finales. El sistema integra auditoría automatizada por IA, un modelo de monetización basado en slots (UP) y una interfaz sofisticada denominada "Emerald Dark".

## 2. Arquitectura del Sistema

### 2.1. Backend (Core)
- **Tecnología:** Node.js con el framework Express.
- **Base de Datos:** SQL Server (MSSQL) para la persistencia transaccional de datos de vehículos, agencias e historial de precios.
- **Procesamiento en Segundo Plano (Workers):**
  - `audit-worker.js`: Gestiona el flujo de aprobación "GEMA Auditor". Actualmente simula un análisis de IA para validar la calidad de las publicaciones.
  - `billing-worker.js`: Maneja la lógica de facturación y expiración de slots.
- **Generación de Documentos:** Uso de `Puppeteer` para la creación dinámica de fichas técnicas en PDF de marca blanca.
- **Gestión de Medios:** Integración con `Sharp` para optimización de imágenes (conversión a WebP) y almacenamiento local.

### 2.2. Frontend (Interfaces)
- **Sitio Público (`src/public-site`):** Implementado con HTML5, Vanilla JavaScript y Tailwind CSS. Enfocado en la velocidad de carga y SEO.
- **Dashboard Administrativo (`src/frontend`):** Interfaz para agencias y administradores. Permite la carga de inventario, gestión de precios y visualización de métricas de telemetría.
- **Sistema de Diseño:** Basado en "Stitch SOP", utiliza el tema "Emerald Dark" con efectos de glassmorphism y tipografía moderna (Inter/Roboto).

## 3. Lógica de Negocio Crítica

### 3.1. Ciclo de Vida del Vehículo
1. **Suscripción:** Validación de cupo disponible en la agencia.
2. **Auditoría GEMA:** Análisis automático de imágenes y contenido.
3. **Publicación:** Estado `PUBLISHED_EDITABLE` tras aprobación.
4. **Inmutabilidad:** Ventana de 120 minutos para correcciones; luego, los datos clave se bloquean para garantizar la integridad.
5. **Historial de Precios:** Registro *append-only* de todos los cambios de valor (Precio de Venta vs. Precio de Compra).

### 3.2. Telemetría y Seguimiento
El sistema registra detalladamente las interacciones:
- Clics en WhatsApp.
- Visualizaciones de detalles.
- Descargas de PDF.
- Búsquedas realizadas (segmentadas por marca, modelo y precio).

## 4. Estructura de Datos (Tablas Principales)
- `Vehicles`: Almacena el núcleo del inventario (VIN, Marca, Modelo, Km, etc.).
- `Agencies`: Perfiles de agencias con límites de slots y branding propio.
- `PriceHistory`: Auditoría completa de evolución de precios.
- `SearchLogs` / `InteractionLogs`: Almacén de datos para análisis de tendencias.

## 5. Próximos Pasos Recomendados
- **Integración Real de IA:** Pasar de la simulación en `audit-worker.js` a una integración con APIs de visión computacional.
- **Escalamiento de Medios:** Considerar la migración de `/uploads` locales a un servicio de almacenamiento en la nube (S3/Azure Blobs).
- **Optimización de Búsqueda:** Implementar índices de texto completo en SQL Server para mejorar la velocidad de filtrado dinámico.

---
*Generado por Antigravity AI - 2026-04-21*
