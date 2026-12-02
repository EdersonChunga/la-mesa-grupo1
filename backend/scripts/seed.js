// Genera datos de ejemplo para La Mesa con fechas cercanas a HOY.
// Uso:  npm run seed
// Crea/reescribe data/mesas.json y data/reservas.json, y agrega los usuarios de La Mesa a data/users.json.
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');

const dataDir = path.join(__dirname, '../data');
const escribir = (archivo, contenido) =>
    fs.writeFileSync(path.join(dataDir, archivo), JSON.stringify(contenido, null, 2));

// ---------- Mesas ----------
const mesas = [
    [1, 2, 'Ventana'], [2, 2, 'Ventana'], [3, 4, 'Salón'], [4, 4, 'Salón', 'bloqueada'],
    [5, 4, 'Salón'], [6, 6, 'Salón'], [7, 6, 'Terraza'], [8, 6, 'Terraza']
].map(([numero, capacidad, zona, estado = 'activa']) => ({ id: String(numero), numero, capacidad, zona, estado }));
escribir('mesas.json', { mesas });

// ---------- Usuarios (se agregan sin borrar los del profesor) ----------
const usersPath = path.join(dataDir, 'users.json');
const users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
const nuevos = [
    { name: 'Carla Rojas', email: 'admin@lamesa.pe', password: 'Admin2026!', role: 'admin', phone: '' },
    { name: 'Ana Pérez', email: 'ana@correo.com', password: 'Cliente2026!', role: 'user', phone: '987654321' }
];
const ids = {};
nuevos.forEach((u) => {
    let existente = users.find((x) => x.email === u.email);
    if (!existente) {
        existente = { id: randomUUID(), name: u.name, email: u.email, password: bcrypt.hashSync(u.password, 10), role: u.role, phone: u.phone, createdAt: new Date().toISOString() };
        users.push(existente);
    }
    ids[u.email] = existente.id;
});
fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));

// ---------- Reservas ----------
let semilla = 7;
const azar = () => { semilla = (semilla * 9301 + 49297) % 233280; return semilla / 233280; };
const elegir = (lista) => lista[Math.floor(azar() * lista.length)];

const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const dia = (offset) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + offset); return d; };

const NOMBRES = ['Luis Gómez', 'María Soto', 'Pedro Lara', 'Grupo Ríos', 'Jorge Salas', 'Rosa Vega', 'Carlos Ruiz', 'Lucía Paz',
    'Andrea Cruz', 'Miguel Mena', 'Sofía Andía', 'Diego Rojas', 'Valeria Quispe', 'Renzo Huamán', 'Paola Salazar', 'Óscar Tello'];
const COMENTARIOS = ['', '', '', 'Cumpleaños', 'Mesa cerca a la ventana', 'Silla para bebé', 'Aniversario', 'Reunión de trabajo'];
const ACTIVAS = mesas.filter((m) => m.estado === 'activa');

const reservas = [];
let n = 1000;
const agregar = (fecha, hora, mesa, extra = {}) => {
    const nombre = extra.nombre || elegir(NOMBRES);
    reservas.push({
        id: randomUUID(),
        codigo: 'RSV-' + (++n + 3800),
        fecha, hora,
        personas: extra.personas || Math.max(1, mesa.capacidad - Math.floor(azar() * 2)),
        mesaId: mesa.id,
        cliente: { nombre, telefono: extra.telefono || '9' + String(Math.floor(10000000 + azar() * 89999999)), correo: '' },
        comentario: extra.comentario ?? elegir(COMENTARIOS),
        estado: extra.estado || (azar() < 0.8 ? 'confirmada' : 'pendiente'),
        activo: extra.estado !== 'cancelada',
        origen: extra.userId ? 'web' : elegir(['web', 'admin']),
        userId: extra.userId || null,
        creadaEn: new Date().toISOString(),
        actualizadaEn: new Date().toISOString(),
        ...(extra.estado === 'cancelada' ? { canceladaEn: new Date().toISOString(), canceladaPor: 'user' } : {})
    });
};

// Horarios que no se cruzan en la misma mesa (90 min)
const PATRONES = [['12:00', '13:30', '19:00', '20:30'], ['12:30', '14:00', '19:30', '21:00'], ['13:00', '20:00'], ['12:00', '21:30'], ['14:30', '19:30']];

for (let offset = -3; offset <= 20; offset++) {
    const d = dia(offset);
    const fecha = iso(d);
    const finDeSemana = [5, 6, 0].includes(d.getDay());

    if (offset === 9) {
        // Un día LLENO para mostrar el bloqueo en el calendario del cliente
        ACTIVAS.forEach((m) => ['12:30', '14:00', '19:30', '21:00'].forEach((h) => agregar(fecha, h, m, { estado: 'confirmada' })));
        continue;
    }

    ACTIVAS.forEach((m) => {
        if (azar() > (finDeSemana ? 0.85 : 0.45)) return;
        const patron = elegir(PATRONES);
        patron.forEach((h) => { if (azar() < (finDeSemana ? 0.8 : 0.5)) agregar(fecha, h, m); });
    });
}

// Reservas de la clienta de prueba (Ana Pérez)
const ana = ids['ana@correo.com'];
const libre = (fecha, hora) => ACTIVAS.find((m) => m.capacidad >= 4 && !reservas.some((r) => r.fecha === fecha && r.mesaId === m.id &&
    Math.abs((+r.hora.slice(0, 2) * 60 + +r.hora.slice(3)) - (+hora.slice(0, 2) * 60 + +hora.slice(3))) < 90 && r.estado !== 'cancelada'));
[[2, '20:30', 'confirmada', 'Cumpleaños, mesa cerca a la ventana'], [6, '13:30', 'pendiente', ''], [-2, '19:00', 'confirmada', '']].forEach(([off, hora, estado, comentario]) => {
    const fecha = iso(dia(off));
    const mesa = libre(fecha, hora);
    if (mesa) agregar(fecha, hora, mesa, { nombre: 'Ana Pérez', telefono: '987654321', personas: 4, estado, comentario, userId: ana });
});

// Algunas canceladas (borrado lógico) para la lista del admin
reservas.filter((_, i) => i % 17 === 5).forEach((r) => { r.estado = 'cancelada'; r.activo = false; r.canceladaEn = new Date().toISOString(); r.canceladaPor = 'admin'; });

escribir('reservas.json', { reservas });
console.log(`Listo: ${mesas.length} mesas, ${reservas.length} reservas (desde ${iso(dia(-3))} hasta ${iso(dia(20))}).`);
console.log('Admin:   admin@lamesa.pe / Admin2026!');
console.log('Cliente: ana@correo.com  / Cliente2026!');
