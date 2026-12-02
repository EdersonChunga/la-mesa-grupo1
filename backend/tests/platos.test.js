// Pruebas del módulo de la carta (Jest + Supertest)
const fs = require('fs');
const path = require('path');
const request = require('supertest');
const app = require('../app');

const archivo = path.join(__dirname, '../data/platos.json');
let respaldo;
beforeAll(() => { respaldo = fs.readFileSync(archivo, 'utf8'); });
afterAll(() => { fs.writeFileSync(archivo, respaldo); }); // deja los datos como estaban

async function token(email, password) {
    const res = await request(app).post('/auth/login').send({ email, password });
    return res.body.token;
}

test('GET /platos es público y filtra por categoría', async () => {
    const res = await request(app).get('/platos?categoria=postres');
    expect(res.status).toBe(200);
    expect(res.body.platos.length).toBeGreaterThan(0);
    expect(res.body.platos.every((p) => p.categoria === 'postres')).toBe(true);
});

test('un cliente no puede crear platos (403) y sin token es 401', async () => {
    const t = await token('ana@correo.com', 'Cliente2026!');
    expect((await request(app).post('/platos').set('Authorization', `Bearer ${t}`).send({ nombre: 'Tacu tacu', categoria: 'fondos', precio: 30 })).status).toBe(403);
    expect((await request(app).post('/platos').send({ nombre: 'Tacu tacu', categoria: 'fondos', precio: 30 })).status).toBe(401);
});

test('el administrador crea, edita y elimina un plato', async () => {
    const t = await token('admin@lamesa.pe', 'Admin2026!');
    const auth = { Authorization: `Bearer ${t}` };
    const mal = await request(app).post('/platos').set(auth).send({ nombre: 'X', categoria: 'otra', precio: 0 });
    expect(mal.status).toBe(400);
    const creado = await request(app).post('/platos').set(auth).send({ nombre: 'Tacu tacu', categoria: 'fondos', precio: 30 });
    expect(creado.status).toBe(201);
    const id = creado.body.plato.id;
    const editado = await request(app).put(`/platos/${id}`).set(auth).send({ precio: 32, disponible: false });
    expect(editado.body.plato.precio).toBe(32);
    expect((await request(app).get('/platos')).body.platos.some((p) => p.id === id)).toBe(false); // no disponible: no se muestra
    expect((await request(app).delete(`/platos/${id}`).set(auth)).status).toBe(204);
});
