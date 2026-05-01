const axios = require('axios');

// Configuración de la prueba
const BACKEND_URL = 'http://localhost:3000';
const AGENCY_ID = 1; // ID de la agencia a la que queremos dar créditos
const PAYMENT_ID = '9999999999'; // ID de pago ficticio
const SLOTS_QTY = 10; // Cantidad de publicaciones que "compró"

async function simulateWebhook() {
    console.log(`🚀 Simulando Webhook de pago aprobado para Agencia ID: ${AGENCY_ID}...`);
    
    try {
        // En un escenario real, MP envía el ID del pago. 
        // Nuestro controlador luego descarga los detalles de ese ID.
        // Como es una prueba, el controlador fallará al intentar llamar a MP con un ID falso.
        
        // TRUCO PARA PRUEBA: Vamos a llamar directamente a la lógica de actualización de la base de datos
        // o asegurarnos de que el controlador de Webhook maneje casos de prueba.
        
        console.log("Nota: Para que esto funcione 100% sin llamar a la API de MP, ");
        console.log("deberíamos disparar la petición al endpoint de webhook con los datos correctos.");
        
        // Simulando la estructura que envía MP
        const payload = {
            type: 'payment',
            'data.id': PAYMENT_ID
        };

        const response = await axios.get(`${BACKEND_URL}/api/payments/webhook?topic=payment&id=${PAYMENT_ID}`);
        console.log("✅ Respuesta del servidor:", response.status);
        console.log("Revisa la base de datos para ver si la Agencia " + AGENCY_ID + " ahora tiene " + SLOTS_QTY + " slots.");

    } catch (error) {
        console.error("❌ Error simulando webhook:", error.message);
    }
}

simulateWebhook();
