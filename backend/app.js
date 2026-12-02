require('dotenv').config({ quiet: true });
const express = require("express");
const cors = require("cors");
const authRoutes = require('./routes/auth.routes');
const productsRoutes = require("./routes/products.routes");
const customersRoutes = require("./routes/customers.routes");
const ordersRoutes = require("./routes/orders.routes");
const reservasRoutes = require("./routes/reservas.routes");
const mesasRoutes = require("./routes/mesas.routes");
const platosRoutes = require("./routes/platos.routes");

const app = express();

// Validar configuración
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is not configured');
}

const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./docs/swagger');

app.use(express.json());

// Nota: middleware/cors.js es el middleware manual del curso; aquí se usa el paquete cors con lista de orígenes.
// CORS: el frontend (Vite) corre en OTRO puerto (5173 en desarrollo, 4173 en preview),
// por eso el navegador necesita que el backend autorice ese origen de forma explícita.
const ORIGENES = (process.env.FRONTEND_URL || 'http://localhost:5173,http://localhost:4173,http://127.0.0.1:5173')
  .split(',').map((o) => o.trim()).filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    // Sin "origin" = Postman, curl, Swagger o las pruebas: se permite
    if (!origin || ORIGENES.includes('*') || ORIGENES.includes(origin)) return callback(null, true);
    return callback(new Error(`Origen no permitido por CORS: ${origin}`));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Rutas de autenticación
app.use('/auth', authRoutes);

app.use("/products", productsRoutes);
app.use("/customers", customersRoutes);
app.use("/orders", ordersRoutes);
app.use("/reservas", reservasRoutes);   // Módulo nuevo: Restaurante La Mesa
app.use("/mesas", mesasRoutes);         // Módulo nuevo: Restaurante La Mesa
app.use("/platos", platosRoutes);       // Módulo nuevo: carta (réplica del módulo products)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Iniciar servidor
const PORT = process.env.PORT || 8080;

app.get('/', (req, res) => res.json({ message: 'API La Mesa funcionando', docs: '/api-docs', salud: '/health' }));

// Salud del servicio: el frontend lo usa para mostrar si el backend está encendido
app.get('/health', (req, res) => res.json({ ok: true, servicio: 'la-mesa-backend', puerto: Number(PORT), hora: new Date().toISOString() }));

if (require.main === module) app.listen(PORT, () => {
  console.log('');
  console.log('  🍽  La Mesa · BACKEND (API REST Express)');
  console.log(`  ➜  API:            http://localhost:${PORT}`);
  console.log(`  ➜  Documentación:  http://localhost:${PORT}/api-docs`);
  console.log(`  ➜  Frontend permitido (CORS): ${ORIGENES.join(', ')}`);
  console.log('');
});

module.exports = app;
