\### 1. Mapa de Procesos: Ciclo de Vida del Vehículo

1\.  \*\*Suscripción Activa:\*\* El sistema verifica que la agencia tenga un plan vigente en Mercado Pago con cupo de unidades disponible (Slot libre).

2\.  \*\*Carga y Auditoría (GEMA Auditor):\*\* Al subir las fotos, la IA analiza calidad y marcas de agua.

&#x20;   \* \*Fallo:\* Estado `AUDIT\_REJECTED`. El reloj de 30 días \*\*inicia\*\*, obligando a la agencia a corregir rápido para no perder días de visibilidad.

&#x20;   \* \*Éxito:\* Estado `PUBLISHED\_EDITABLE`.

3\.  \*\*Ventana de Inmutabilidad (120 min):\*\* Transcurridas 2 horas, el sistema bloquea el 90% de los campos.

&#x20;   \* \*Excepción:\* El campo `precio` permanece editable, pero \*\*solo permite valores menores al original\*\* (protección contra especulación).

4\.  \*\*Expiración y Purga:\*\*

&#x20;   \* \*\*Día 30:\*\* Estado `EXPIRED` (Invisible al público).

&#x20;   \* \*\*Día 38:\*\* Estado `ARCHIVED` (Fin de gracia).

&#x20;   \* \*\*Día 45:\*\* El \*\*Cron de Purga\*\* elimina las imágenes del VPS para optimizar almacenamiento.



\### 2. Matriz de Comportamiento de Agentes IA

| Agente | Scope | Lógica Quirúrgica |

| :--- | :--- | :--- |

| \*\*GEMA Auditor\*\* | Higiene Visual | Detecta texto, logos de terceros o rostros. Si detecta anomalías, cambia el estado a `AUDIT\_REJECTED` y bloquea la visibilidad pública. |

| \*\*GEMA PDF Maker\*\* | Generación de Ficha | Toma los datos y el logo de "Zárate Autos". Inserta el \*\*QR Dinámico\*\* configurado según la preferencia de la Agencia (Link a Web o Link a WhatsApp). |



\### 3. Roles y Permisos

\* \*\*Super Admin:\*\* Acceso total a base de datos, métricas de Mercado Pago y bypass de bloqueos de edición.

\* \*\*Agencia (Cuenta Única):\*\* Gestión de stock dentro de su cupo mensual y configuración de destino del QR.





