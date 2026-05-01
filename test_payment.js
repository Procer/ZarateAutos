const axios = require('axios');
require('dotenv').config();

// Configuración por defecto
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3000';

// Capturar argumentos de la línea de comandos (--agency X --slots Y)
const args = process.argv.slice(2);
const agencyId = args[args.indexOf('--agency') + 1] || 1;
const slots = args[args.indexOf('--slots') + 1] || 10;

async function simulatePayment() {
    console.log(`🚀 Iniciando simulación de pago para Agencia ID: ${agencyId}...`);
    console.log(`📦 Cantidad de slots a acreditar: ${slots}`);

    try {
        // 1. Simular la notificación de Mercado Pago (Webhook)
        // Usamos un ID de pago ficticio "TEST_PAYMENT_XXXX"
        const paymentId = 'TEST_PAY_SIM_' + Math.floor(Math.random() * 1000000);
        
        console.log(`[*] Enviando notificación de pago aprobado (ID: ${paymentId})...`);

        // Llamamos al webhook de nuestro servidor. 
        // Nota: En una prueba real, el servidor iría a MP a buscar el pago.
        // Aquí simulamos que el pago ya fue procesado y aprobado.
        
        // Para que la prueba sea efectiva sin tener que conectarse a los servidores reales de MP,
        // vamos a hacer una petición que active la lógica de acreditación.
        
        const response = await axios.post(`${BACKEND_URL}/api/payments/webhook?topic=payment&id=${paymentId}&test_agency=${agencyId}&test_slots=${slots}`, {
            topic: 'payment',
            id: paymentId,
            test_agency: agencyId,
            test_slots: slots
        });

        if (response.status === 200) {
            console.log("\n✅ ¡PAGO SIMULADO CON ÉXITO!");
            console.log(`✅ La Agencia ${agencyId} ahora debería tener ${slots} slots adicionales.`);
            console.log("--------------------------------------------------------");
        } else {
            console.error("❌ El servidor respondió con un error:", response.status);
        }

    } catch (error) {
        console.error("\n❌ ERROR EN LA SIMULACIÓN:");
        if (error.code === 'ECONNREFUSED') {
            console.error("El servidor no está corriendo. Primero elige la opción 1 del menú.");
        } else {
            console.error(error.message);
        }
    }
}

// Ejecutar
simulatePayment();
