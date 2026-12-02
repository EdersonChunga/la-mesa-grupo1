const fs = require('node:fs/promises');
const path = require('node:path');

const archivo = path.join(__dirname, '../data/mesas.json');

// Leer todas las mesas
async function getStoredMesas() {
    const rawFileContent = await fs.readFile(archivo, { encoding: 'utf-8' });
    const data = JSON.parse(rawFileContent);
    return data.mesas ?? [];
}

// Guardar todas las mesas (sobrescribe el archivo)
function storeMesas(mesas) {
    return fs.writeFile(archivo, JSON.stringify({ mesas: mesas || [] }, null, 2));
}

exports.getStoredMesas = getStoredMesas;
exports.storeMesas = storeMesas;
