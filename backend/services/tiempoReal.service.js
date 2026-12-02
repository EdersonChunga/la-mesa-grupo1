// Actualización en tiempo real con Server-Sent Events (SSE).
// El frontend abre una conexión a GET /reservas/stream y el servidor le avisa
// cada vez que una reserva o una mesa cambia. Solo se envía el tipo de cambio
// y la fecha (no datos personales); el frontend vuelve a pedir los datos con su token.

const clientes = new Set();

function suscribir(req, res) {
    res.set({
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive'
    });
    res.flushHeaders();
    res.write('retry: 3000\n\n');

    clientes.add(res);

    // Latido cada 25 s para que la conexión no se cierre
    const latido = setInterval(() => res.write(': ping\n\n'), 25000);

    req.on('close', () => {
        clearInterval(latido);
        clientes.delete(res);
    });
}

function notificar(tipo, datos = {}) {
    const mensaje = `event: cambio\ndata: ${JSON.stringify({ tipo, ...datos, en: Date.now() })}\n\n`;
    clientes.forEach((res) => res.write(mensaje));
}

module.exports = { suscribir, notificar, totalClientes: () => clientes.size };
