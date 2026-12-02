const fs = require('node:fs/promises');
const path = require('node:path');

// Mismo patrón que utils/products.utils.js del backend del curso
const archivo = path.join(__dirname, '../data/platos.json');

// Leer todos los platos
async function getStoredPlatos() {
  const rawFileContent = await fs.readFile(archivo, { encoding: 'utf-8' });
  const data = JSON.parse(rawFileContent);
  return data.platos ?? [];
}

// Escribir los platos
function storePlatos(platos) {
  return fs.writeFile(archivo, JSON.stringify({ platos: platos || [] }, null, 2));
}

exports.getStoredPlatos = getStoredPlatos;
exports.storePlatos = storePlatos;
