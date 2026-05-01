Este archivo es la "Única Fuente de Verdad" (SSOT). Cualquier dato que no pase por este filtro será descartado por el sistema.



\### ANALISIS DE INTEGRIDAD (GEMA 3)

\* \*\*Seguridad de Identidad:\*\* El `vin` (Vehicle Identification Number) es la clave primaria lógica. No se permiten dos vehículos con el mismo `vin` en estado activo.

\* \*\*Sincronización de Pagos:\*\* El campo `subscription\_id` es el ancla con Mercado Pago. Si el webhook reporta `payment\_required`, el `status` del vehículo vira automáticamente a `EXPIRED`.

\* \*\*Regla de Auditoría:\*\* Ningún vehículo puede alcanzar el estado `PUBLISHED\_EDITABLE` si el objeto `auditPayload` contiene `facesDetected: true`.



\### INTERFACES DEFINITIVAS (TypeScript)



```typescript

/\*\*

&#x20;\* @entity Vehicle

&#x20;\* @description Representación inmutable del activo en Zárate Autos.

&#x20;\*/

interface ZarateVehicle {

&#x20; readonly uuid: string;

&#x20; readonly vin: string; // Chasis del auto

&#x20; make: string;

&#x20; model: string;

&#x20; year: number;

&#x20; status: 'DRAFT' | 'PENDING\_AUDIT' | 'AUDIT\_REJECTED' | 'PUBLISHED\_EDITABLE' | 'EXPIRED' | 'SOLD';

&#x20; 

&#x20; // Contrato de Precios (Append-only history)

&#x20; price: {

&#x20;   current: number;

&#x20;   currency: 'ARS' | 'USD';

&#x20;   history: Array<{

&#x20;     timestamp: string;

&#x20;     value: number;

&#x20;     reason: string; // Ej: "Ajuste por inflación", "Promoción"

&#x20;   }>;

&#x20; };



&#x20; // Contrato con GEMA Auditor (Visión Artificial)

&#x20; auditPayload: {

&#x20;   imageUrl: string;

&#x20;   facesDetected: boolean;

&#x20;   brandLogoMatch: boolean;

&#x20;   rejectionCode?: 'PRIVACY\_VIOLATION' | 'BRAND\_MISMATCH' | 'LOW\_QUALITY';

&#x20; };



&#x20; // Contrato con Mercado Pago (Gestión de Slots)

&#x20; subscription: {

&#x20;   id: string; // subscription\_id de MP

&#x20;   status: 'authorized' | 'paused' | 'cancelled';

&#x20;   slotId: number; // Identificador del cupo ocupado en la agencia

&#x20; };



&#x20; // Contrato con GEMA PDF Maker

&#x20; pdfMetadata: {

&#x20;   generatedAt?: string;

&#x20;   qrUrl?: string; // Link al perfil público del auto

&#x20;   agencyLogo: string;

&#x20; };

}

```



