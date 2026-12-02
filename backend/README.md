# La Mesa · BACKEND (API REST)

Proyecto independiente. Ábrelo solo en una ventana de Visual Studio Code.

| Dato | Valor |
|---|---|
| Tecnología | Node.js 20 + Express, JWT, archivos JSON, Swagger |
| Puerto | **8080** (`PORT` en `.env`) |
| Documentación | http://localhost:8080/api-docs |
| Salud | http://localhost:8080/health |
| Frontend permitido (CORS) | `FRONTEND_URL` en `.env` (por defecto 5173 y 4173) |

```bash
npm install
npm run seed     # datos de ejemplo con fechas de esta semana
npm run dev      # inicia con recarga automática (node --watch)
npm start        # inicia sin recarga (producción)
npm test         # 12 pruebas (Jest + Supertest)
```

Estructura: `routes/` (endpoints) → `controllers/` (lógica) → `utils/` (reglas y lectura/escritura) → `data/*.json`.
`middleware/` valida el token JWT y el rol; `services/tiempoReal.service.js` envía los avisos en vivo (Server-Sent Events).

## Base: backend del curso (profesor)

Este backend es el proyecto del curso **di2-03-backend-express-products** sin cambios en sus archivos base, más los módulos del restaurante creados con **el mismo patrón** (`routes → controllers → utils → data/*.json`).

| Archivo | Origen |
|---|---|
| `routes/`, `controllers/`, `utils/` de **auth, products, customers, orders** | Del profesor, idénticos |
| `middleware/auth.middleware.js`, `authorize.middleware.js`, `cors.js` | Del profesor, idénticos |
| `data/products.json`, `customers.json`, `orders.json` | Del profesor, idénticos |
| `data/users.json` | Del profesor + usuarios de prueba (admin@lamesa.pe, ana@correo.com) |
| Módulo **platos** (`/platos`) | Réplica del módulo `products`: mismo controlador (md5 para el id, 201 al crear, 204 al eliminar) y mismas rutas protegidas con `authMiddleware` + `authorizeMiddleware('admin')` |
| Módulos **reservas** y **mesas** | Nuevos, con la misma estructura |
| `app.js` | El del profesor + registro de los módulos nuevos, CORS con lista de orígenes y `GET /health` |
| `docs/swagger.js` | El del profesor con el título del proyecto |
