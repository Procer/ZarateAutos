\## 1. Configuración de Orquestación (MCP Servers)

Para que los agentes interactúen con el hardware virtual del VPS, se habilita la siguiente configuración en `mcp\_servers.json`:



```json

{

&#x20; "mcpServers": {

&#x20;   "filesystem": {

&#x20;     "command": "npx",

&#x20;     "args": \["-y", "@modelcontextprotocol/server-filesystem", "/var/www/zarate-autos/data/storage"],

&#x20;     "description": "Permite a GEMA Auditor mover y purgar imágenes físicamente."

&#x20;   },

&#x20;   "fetch": {

&#x20;     "command": "npx",

&#x20;     "args": \["-y", "@modelcontextprotocol/server-fetch"],

&#x20;     "description": "Consumo de Webhooks de Mercado Pago y validación de suscripciones."

&#x20;   },

&#x20;   "sqlite": {

&#x20;     "command": "npx",

&#x20;     "args": \["-y", "@modelcontextprotocol/server-sqlite", "--dbPath", "/var/www/zarate-autos/data/db/audit\_queue.db"],

&#x20;     "description": "Cola de mensajes de alta velocidad para auditoría de IA."

&#x20;   }

&#x20; }

}

```



\---



\## 2. Infraestructura de Red y Servidor Web



\### A. Subdominios Dinámicos (Nginx Wildcard)

Configuración para resolver `\*.zarateautos.com.ar` apuntando al mismo pool de la aplicación, donde el Middleware identifica a la agencia:



```nginx

server {

&#x20;   listen 80;

&#x20;   server\_name \~^(?<subdomain>.+)\\.zarateautos\\.com\\.ar$;



&#x20;   location / {

&#x20;       proxy\_set\_header X-Agency-Subdomain $subdomain;

&#x20;       proxy\_pass http://localhost:3000; # API Gateway

&#x20;       proxy\_set\_header Host $host;

&#x20;       proxy\_set\_header X-Real-IP $remote\_addr;

&#x20;   }

}

```



\### B. Gestión de Inodos y Almacenamiento

Para evitar el colapso del sistema de archivos por exceso de imágenes:

\* \*\*Formato:\*\* Conversión obligatoria a `WebP` (reducción de peso del 70% vs JPG).

\* \*\*Estructura de Directorios:\*\* `/storage/{agency\_id}/{year}/{month}/{vehicle\_id}/`.

\* \*\*Optimización:\*\* No guardamos las fotos originales tras la auditoría; solo las versiones optimizadas para web.



\---



\## 3. Lógica de Inmutabilidad y Reglas de Negocio (DB)



\### A. El "Smart Update" de Precios

Implementación de un procedimiento almacenado (o lógica de ORM) que valida la ventana de 120 min:



```sql

\-- Lógica: Si pasaron 120 min, solo permite bajar el precio.

UPDATE vehicles 

SET 

&#x20;   price = :new\_price,

&#x20;   updated\_at = NOW()

WHERE id = :id 

AND (

&#x20;   (created\_at > NOW() - INTERVAL '120 minutes') -- Ventana de gracia abierta

&#x20;   OR 

&#x20;   (:new\_price < price) -- Ventana cerrada, pero el precio es menor (anti-especulación)

);

```



\### B. Control de Slots (Mercado Pago)

Cada vez que llega un Webhook de pago exitoso, el sistema actualiza la tabla `agencies`:

\* \*\*Suscripción Bronce:\*\* 10 Slots.

\* \*\*Suscripción Plata:\*\* 30 Slots.

\* \*\*Suscripción Oro:\*\* Ilimitado (o 100).

\* \*Query de validación antes de publicar:\* `SELECT COUNT(\*) FROM vehicles WHERE agency\_id = ? AND status IN ('PUBLISHED\_EDITABLE', 'AUDIT\_PENDING')`.



\---



\## 4. Automatización de Ciclo de Vida (Scripts de Purga)



\### A. Script de Purga de Fotos (Cron 45 Días)

Archivo: `/infrastructure/cron/purge\_assets.sh`

```bash

\#!/bin/bash

\# 1. Identificar vehículos en estado ARCHIVED hace más de 7 días (Día 38 + 7 = 45)

\# 2. Borrar las imágenes físicas para liberar espacio.

\# 3. Mantener el registro en DB con el flag 'images\_purged = true'.



find /var/www/zarate-autos/data/storage/archived/ -mtime +7 -type f -exec rm -f {} \\;

echo "Purga de imágenes completada el $(date)" >> /var/log/zarate\_cleanup.log

```



\---



\## 5. Árbol de Directorios del Proyecto (`/src`)



```text

/src

├── /api

│   ├── /routes           # Endpoints de Mercado Pago y CRUD Vehículos

│   └── /middlewares      # Validación de Inmutabilidad (120 min)

├── /services

│   ├── /ia-orchestrator  # Conexión con GEMA Auditor (MCP Filesystem)

│   ├── /subscription     # Lógica de Slots y Mercado Pago

│   └── /asset-generator  # Wrapper para Puppeteer (PDF) y QRCode (QR)

├── /workers

│   ├── /audit-worker.js  # Listener de la cola SQLite para auditoría

│   └── /cleanup-cron.js  # Lógica de expiración (Día 30, 38, 45)

├── /models

│   └── /schema.sql       # Definición de tablas y constraints

└── /assets

&#x20;   └── /templates        # HTML para el PDF de Marca Blanca

```



\---



\## 6. Generación de Assets: Librerías Seleccionadas



| Asset | Librería | Justificación |

| :--- | :--- | :--- |

| \*\*QR Dinámico\*\* | `qrcode` (Node) | Permite generar buffers de imagen rápidos que apuntan a una URL de redirección controlada por nosotros. |

| \*\*Ficha PDF\*\* | `Puppeteer` | Renderizado exacto del diseño "Zárate Autos". Permite inyectar el logo de la agencia dinámicamente. |

| \*\*Procesamiento de Fotos\*\* | `Sharp` | La más rápida para redimensionar y convertir a WebP, minimizando uso de CPU en el VPS. |



