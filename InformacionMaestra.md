# 📂 Información Maestra: Proyecto ZarateAutos

Este documento es la **Única Fuente de Verdad (SSOT)** para el desarrollo, operación y mantenimiento del sistema ZarateAutos. Está diseñado como manual de inducción integral para nuevos programadores.

---

## 1. Visión del Sistema
ZarateAutos es una plataforma transaccional premium de gestión de inventario vehicular. No es solo un sitio de clasificados; es un ecosistema para agencias que integra:
*   **Gestión Profesional:** Control de stock masivo para concesionarias.
*   **Auditoría de IA:** Validación de calidad de datos e imágenes (GEMA Auditor).
*   **Transparencia:** Historial de precios inmutable para generar confianza en el comprador.
*   **Telemetría Comercial:** Análisis de tendencias de búsqueda y conversión de leads.

---

## 2. Reglas de Negocio y Lógica Crítica

### Modelo de Monetización (Slots / UP)
*   **Unidad de Publicación (UP):** El sistema se basa en "slots" (espacios) activos. Si un usuario agota sus slots, no puede publicar hasta adquirir un plan superior o archivar vehículos viejos.
*   **Periodo de Gracia:** Se otorgan 8 días adicionales tras el vencimiento de una suscripción antes de dar de baja las publicaciones.

### Inmutabilidad de Datos
*   **Historial de Precios:** Los cambios de precio no se sobreescriben; se registran en una tabla histórica (`PriceHistory`) para auditoría.
*   **Ventana de Edición:** Existe un tiempo límite (120 min configurables) para editar datos clave del vehículo tras su publicación; luego, ciertos campos se bloquean para garantizar la integridad de la oferta.

---

## 3. Usuarios, Roles y Publicaciones

### Tipos de Usuarios
1.  **PARTICULAR:** Vendedor individual. Suele tener límite de 1 slot.
2.  **ADMIN (Agencia):** Gestiona múltiples slots, perfil de marca, logos y colores institucionales.
3.  **SUPERADMIN:** Control total del sistema, gestión de planes de precios y métricas globales.

### Estados de Publicación
*   `DRAFT`: En edición, no visible.
*   `PENDING_AUDIT`: En cola de revisión técnica.
*   `PUBLISHED`: Visible al público y consumiendo slot.
*   `ARCHIVED`: Fuera de línea, pero conserva historial (libera slot).

---

## 4. Stack Tecnológico (Arquitectura)
*   **Backend:** Node.js + Express.
*   **Base de Datos:** Microsoft SQL Server (Transaccional) + SQLite (Local/Workers).
*   **Frontend:** Vanilla JavaScript + Tailwind CSS (Diseño "Emerald Dark").
*   **Cache/Sesiones:** Redis.
*   **Multimedia:** Sharp (Conversión WebP) y almacenamiento local optimizado.
*   **Documentación:** Puppeteer (Generación de fichas técnicas en PDF).
*   **Pagos:** Integración con Mercado Pago API.

---

## 5. Esquema de Base de Datos (SQL Server)
**Nombre de la BD:** `ZarateAutos`

### Tablas y Relaciones Principales

#### 🔹 `Agencies`
| Campo | Tipo | Notas |
| :--- | :--- | :--- |
| `Id` | `INT` | `PK`, `IDENTITY(1,1)` |
| `Name` | `NVARCHAR(100)` | NOT NULL |
| `MaxSlots` | `INT` | DEFAULT 10 |
| `SubscriptionStatus`| `NVARCHAR(20)` | `ACTIVE` / `INACTIVE` |

#### 🔹 `Users`
| Campo | Tipo | Notas |
| :--- | :--- | :--- |
| `Id` | `INT` | `PK`, `IDENTITY(1,1)` |
| `Email` | `NVARCHAR(100)` | UNIQUE |
| `Role` | `NVARCHAR(20)` | `ADMIN`, `PARTICULAR`, `SUPERADMIN` |
| `AgencyId` | `INT` | `FK -> Agencies(Id)` |

#### 🔹 `Vehicles`
| Campo | Tipo | Notas |
| :--- | :--- | :--- |
| `Id` | `INT` | `PK`, `IDENTITY(1,1)` |
| `Vin` | `NVARCHAR(17)` | UNIQUE |
| `AgencyId` | `INT` | `FK -> Agencies(Id)` |
| `Price` | `DECIMAL(18,2)` | Valor actual |
| `Status` | `NVARCHAR(50)` | Ciclo de vida |

#### 🔹 `PriceHistory`
| Campo | Tipo | Notas |
| :--- | :--- | :--- |
| `Id` | `INT` | `PK`, `IDENTITY(1,1)` |
| `VehicleId` | `INT` | `FK -> Vehicles(Id) ON DELETE CASCADE` |
| `Value` | `DECIMAL(18,2)` | Valor histórico |
| `Timestamp` | `DATETIME` | DEFAULT GETDATE() |

---

## 6. Guía de Puesta en Marcha (Programador Nuevo)

### 1. Infraestructura (Docker)
El proyecto usa Docker para las bases de datos. Abre una terminal y ejecuta:
```bash
# SQL Server
docker run -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=YourPassword123!" -p 1433:1433 --name mssql-zarateautos -d mcr.microsoft.com/mssql/server:2022-latest

# Redis
docker run --name redis-zarateautos -p 6379:6379 -d redis
```

### 2. Instalación y Configuración
1.  Ejecuta `npm install` en la raíz.
2.  Configura el archivo `.env` con las credenciales de los contenedores creados.

### 3. El archivo `iniciar.bat`
Este script centraliza las tareas comunes. Ejecútalo y verás este menú:
*   **Opción 1:** Inicia el servidor y abre el navegador.
*   **Opción 2:** Limpia publicaciones (Borra datos de prueba).
*   **Opción 3:** Resetear Usuarios (Crea la estructura de BD y cuentas de prueba).
*   **Opción 4:** Simular Pago MP (Agrega slots para pruebas).

---

## 7. Credenciales de Acceso (Pruebas)
Generadas tras usar la **Opción 3** del `.bat`:

| Perfil | Email | Contraseña |
| :--- | :--- | :--- |
| **Agencia 1** | `agencia1@test.com` | `agencia123` |
| **Agencia 2** | `agencia2@test.com` | `agencia223` |
| **Particular** | `usuario@test.com` | `user123` |
| **SuperAdmin** | `admin@zarateautos.com` | `Zarate2024!` |

---
*Fin del documento.*
