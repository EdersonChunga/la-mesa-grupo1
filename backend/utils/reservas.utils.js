const fs = require('node:fs/promises');
const path = require('node:path');

const archivo = path.join(__dirname, '../data/reservas.json');

// Leer todas las reservas
async function getStoredReservas() {
    const rawFileContent = await fs.readFile(archivo, { encoding: 'utf-8' });
    const data = JSON.parse(rawFileContent);
    return data.reservas ?? [];
}

// Guardar todas las reservas (sobrescribe el archivo)
function storeReservas(reservas) {
    return fs.writeFile(archivo, JSON.stringify({ reservas: reservas || [] }, null, 2));
}

// Cola de escritura: las operaciones que leen-validan-guardan se ejecutan de una en una.
// Así, si dos clientes confirman la misma fecha y hora al mismo tiempo, el segundo
// ya ve la reserva del primero y recibe el aviso de conflicto (no se duplica la mesa).
let cola = Promise.resolve();
function conBloqueo(tarea) {
    const resultado = cola.then(() => tarea());
    cola = resultado.catch(() => {});
    return resultado;
}

exports.getStoredReservas = getStoredReservas;
exports.storeReservas = storeReservas;
exports.conBloqueo = conBloqueo;
