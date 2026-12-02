// Pruebas del módulo de reservas (Jest + Supertest)
const fs = require('fs');
const path = require('path');
const request = require('supertest');
const app = require('../app');
const { hayConflicto, mesasLibres } = require('../utils/conflictos.utils');

const archivo = path.join(__dirname, '../data/reservas.json');
let respaldo;
beforeAll(() => { respaldo = fs.readFileSync(archivo, 'utf8'); });
afterAll(() => { fs.writeFileSync(archivo, respaldo); }); // deja los datos como estaban

const manana = () => { const d = new Date(); d.setDate(d.getDate() + 40); return d.toISOString().slice(0, 10); };

async function token(email, password) {
    const res = await request(app).post('/auth/login').send({ email, password });
    return res.body.token;
}

describe('reglas de conflicto', () => {
    const base = [{ id: 'a', fecha: '2026-12-05', hora: '19:30', mesaId: '5', estado: 'confirmada' }];
    test('detecta choque en la misma mesa y horario cruzado', () => {
        expect(hayConflicto({ fecha: '2026-12-05', hora: '20:00', mesaId: '5' }, base)).toBeTruthy();
    });
    test('no hay choque en otra mesa o pasados 90 minutos', () => {
        expect(hayConflicto({ fecha: '2026-12-05', hora: '20:00', mesaId: '3' }, base)).toBeNull();
        expect(hayConflicto({ fecha: '2026-12-05', hora: '21:00', mesaId: '5' }, base)).toBeNull();
    });
    test('una reserva cancelada no ocupa la mesa', () => {
        expect(hayConflicto({ fecha: '2026-12-05', hora: '19:30', mesaId: '5' }, [{ ...base[0], estado: 'cancelada' }])).toBeNull();
    });
    test('mesasLibres respeta capacidad y mesas bloqueadas', () => {
        const mesas = [{ id: '1', numero: 1, capacidad: 2, estado: 'activa' }, { id: '4', numero: 4, capacidad: 4, estado: 'bloqueada' }, { id: '5', numero: 5, capacidad: 4, estado: 'activa' }];
        expect(mesasLibres({ fecha: '2026-12-05', hora: '20:00', personas: 3 }, mesas, base).map((m) => m.id)).toEqual([]);
        expect(mesasLibres({ fecha: '2026-12-05', hora: '21:00', personas: 3 }, mesas, base).map((m) => m.id)).toEqual(['5']);
    });
});

describe('API /reservas', () => {
    test('disponibilidad es pública', async () => {
        const res = await request(app).get(`/reservas/disponibilidad?fecha=${manana()}&personas=2`);
        expect(res.status).toBe(200);
        expect(res.body.disponibilidad.turnos).toHaveLength(2);
    });

    test('listar reservas exige token', async () => {
        const res = await request(app).get('/reservas');
        expect(res.status).toBe(401);
    });

    test('el cliente crea una reserva, solo ve las suyas y la cancela (borrado lógico)', async () => {
        const t = await token('ana@correo.com', 'Cliente2026!');
        const crear = await request(app).post('/reservas').set('Authorization', `Bearer ${t}`)
            .send({ fecha: manana(), hora: '13:00', personas: 2, cliente: { nombre: 'Ana Pérez', telefono: '987654321' } });
        expect(crear.status).toBe(201);
        expect(crear.body.reserva.codigo).toMatch(/^RSV-\d{4}$/);

        const lista = await request(app).get('/reservas').set('Authorization', `Bearer ${t}`);
        expect(lista.body.reservas.every((r) => r.cliente.nombre === 'Ana Pérez')).toBe(true);

        const id = crear.body.reserva.id;
        const borrar = await request(app).delete(`/reservas/${id}`).set('Authorization', `Bearer ${t}`);
        expect(borrar.status).toBe(204);
        const despues = await request(app).get(`/reservas/${id}`).set('Authorization', `Bearer ${t}`);
        expect(despues.body.reserva.estado).toBe('cancelada'); // el registro sigue existiendo
    });

    test('el admin recibe 409 y sugerencias si la mesa está ocupada', async () => {
        const t = await token('admin@lamesa.pe', 'Admin2026!');
        const datos = { fecha: manana(), hora: '20:00', personas: 2, mesaId: '3', cliente: { nombre: 'Jorge Salas', telefono: '987111222' } };
        expect((await request(app).post('/reservas').set('Authorization', `Bearer ${t}`).send(datos)).status).toBe(201);
        const choque = await request(app).post('/reservas').set('Authorization', `Bearer ${t}`).send({ ...datos, hora: '20:30' });
        expect(choque.status).toBe(409);
        expect(choque.body.sugerencias.length).toBeGreaterThan(0);
    });

    test('dos clientes a la vez en la misma fecha y hora: no se duplica la mesa y el último recibe el aviso', async () => {
        const t = await token('ana@correo.com', 'Cliente2026!');
        const d = new Date(); d.setDate(d.getDate() + 41);
        const fecha = d.toISOString().slice(0, 10);
        // Solo hay 3 mesas de 6 personas: 4 pedidos simultáneos para 6 -> 3 entran y 1 recibe 409
        const pedido = () => request(app).post('/reservas').set('Authorization', `Bearer ${t}`)
            .send({ fecha, hora: '19:00', personas: 6, cliente: { nombre: 'Ana Pérez', telefono: '987654321' } });
        const respuestas = await Promise.all([pedido(), pedido(), pedido(), pedido()]);

        const creadas = respuestas.filter((r) => r.status === 201).map((r) => r.body.reserva);
        const rechazada = respuestas.find((r) => r.status === 409);
        expect(creadas).toHaveLength(3);
        expect(new Set(creadas.map((r) => r.mesaId)).size).toBe(3); // cada una en una mesa distinta
        expect(rechazada.body.message).toMatch(/ya está reservado/);
        expect(rechazada.body.horasAlternativas).not.toContain('19:00');

        const disp = await request(app).get(`/reservas/disponibilidad?fecha=${fecha}&personas=6`);
        const h1900 = disp.body.disponibilidad.turnos.flatMap((x) => x.horarios).find((h) => h.hora === '19:00');
        expect(h1900).toMatchObject({ libre: false, mesasLibres: 0, reservadas: 3 });
    });

    test('un cliente no puede editar reservas', async () => {
        const t = await token('ana@correo.com', 'Cliente2026!');
        const res = await request(app).put('/reservas/cualquiera').set('Authorization', `Bearer ${t}`).send({ estado: 'confirmada' });
        expect(res.status).toBe(403);
    });
});
