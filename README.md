# 🍽️ La Mesa · Sistema de Reservas — Grupo 1

Sistema web para el **Restaurante La Mesa** (cocina peruana, San Isidro, Lima). Los clientes reservan una mesa en 3 pasos sin llamar por teléfono, y el personal administra reservas, mesas y la carta desde un panel.

## 🌐 Ver el proyecto en la web

| Parte | Dirección |
|---|---|
| **Página web (frontend)** | https://la-mesa-grupo1.vercel.app |
| **API (backend)** | https://la-mesa-backend.onrender.com |
| **Documentación de la API (Swagger)** | https://la-mesa-backend.onrender.com/api-docs |
| **Estado del servidor** | https://la-mesa-backend.onrender.com/health |

### Pasos para abrirlo en la web

1. **Despierta el backend primero.** Abre https://la-mesa-backend.onrender.com/health y espera a que aparezca `{"ok":true,...}`. Puede tardar **hasta 1 minuto**: el plan gratuito de Render apaga el servidor tras 15 minutos sin uso.
2. **Abre la página:** https://la-mesa-grupo1.vercel.app
3. **Como cliente:** clic en **Reservar mesa** → elige fecha → elige horario → completa tus datos → recibes tu **código de reserva**. Puedes ver o cancelar tus reservas en **Mis reservas**.
4. **Como administrador:** entra a https://la-mesa-grupo1.vercel.app/admin/login con el usuario admin (ver tabla de abajo).

### 👤 Usuarios de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@lamesa.pe` | `Admin2026!` |
| Cliente | `ana@correo.com` | `Cliente2026!` |

> ⚠️ **Importante:** en la versión publicada, las reservas nuevas se guardan mientras el servidor está encendido. Cuando Render reinicia o vuelve a desplegar el backend, los datos regresan a los que están en `backend/data/*.json`.

---

## ✨ Funcionalidades

**Cliente**
- Ver la **carta** de platos peruanos.
- **Reservar mesa** en 3 pasos (fecha → horario → datos), viendo **solo los horarios libres**.
- **Confirmación inmediata** con código de reserva.
- **Mis reservas:** consultar y cancelar.

**Administrador** (`/admin`)
- **Agenda del día** y **calendario** de reservas.
- Crear, editar, cancelar y cambiar el estado de reservas.
- Gestión de **mesas** (capacidad, zona, bloquear/activar).
- Gestión de la **carta** (crear, editar y eliminar platos).
- **Actualización en tiempo real** (Server-Sent Events): los cambios se ven al instante sin recargar.
- Control de **conflictos**: no permite reservar dos veces la misma mesa a la misma hora.

**General**
- Inicio de sesión con **JWT** y rutas protegidas por rol (cliente/admin).
- Tema **claro/oscuro**.
- Aviso si el servidor está desconectado.

---

## 🛠️ Tecnologías

| Parte | Tecnologías |
|---|---|
| **Frontend** | React 19, Vite 7, React-Bootstrap 5, React Router 7 (loaders y actions), Redux Toolkit, Axios |
| **Backend** | Node.js + Express 4, JWT (jsonwebtoken), bcryptjs, Swagger, express-rate-limit |
| **Datos** | Archivos JSON en `backend/data/` |
| **Pruebas** | Jest + Testing Library (frontend) · Jest + Supertest (backend) |
| **Despliegue** | Frontend en **Vercel** · Backend en **Render** |

---

## 📁 Estructura del proyecto

```
la-mesa-grupo1/
├── backend/                  API REST (Express)
│   ├── app.js                Punto de entrada
│   ├── routes/               Endpoints
│   ├── controllers/          Lógica de cada módulo
│   ├── utils/                Reglas de negocio y lectura/escritura de JSON
│   ├── middleware/           Validación de token JWT y rol
│   ├── services/             Tiempo real (Server-Sent Events)
│   ├── data/                 Base de datos en archivos JSON
│   ├── docs/swagger.js       Documentación de la API
│   ├── scripts/seed.js       Genera datos de ejemplo
│   └── tests/                Pruebas del backend
│
└── frontend/                 Aplicación React (Vite)
    ├── public/img/           Fotos de platos y logo
    ├── src/
    │   ├── router/           Rutas, loaders y actions
    │   ├── pages/            Páginas del cliente
    │   ├── pages/admin/      Páginas del administrador
    │   ├── components/       Componentes reutilizables
    │   ├── services/         Llamadas a la API (Axios)
    │   ├── contexts/         Sesión y tema
    │   ├── store/            Estado global (Redux)
    │   ├── hooks/            Hooks personalizados
    │   └── utils/            Funciones de apoyo
    └── vercel.json           Configuración para Vercel
```

---

## 💻 Cómo ejecutarlo en tu computadora

### Requisitos
- [Node.js](https://nodejs.org/) **20 o superior**
- [Git](https://git-scm.com/)
- Visual Studio Code (recomendado)

### 1. Clonar el repositorio
```bash
git clone https://github.com/EdersonChunga/la-mesa-grupo1.git
cd la-mesa-grupo1
```

### 2. Iniciar el backend (terminal 1)
```bash
cd backend
npm install
```
Crea el archivo `backend/.env` copiando `backend/.env.example`:
```env
PORT=8080
JWT_SECRET=una_clave_secreta_larga
JWT_EXPIRES_IN=2h
FRONTEND_URL=http://localhost:5173,http://localhost:4173
```
Luego:
```bash
npm run seed     # (opcional) datos de ejemplo con fechas de esta semana
npm run dev      # inicia en http://localhost:8080
```
✅ Comprueba en http://localhost:8080/health y la documentación en http://localhost:8080/api-docs

### 3. Iniciar el frontend (terminal 2)
```bash
cd frontend
npm install
```
Crea el archivo `frontend/.env` copiando `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:8080
VITE_PORT=5173
```
Luego:
```bash
npm run dev      # abre http://localhost:5173
```

> El backend debe estar encendido **antes** de usar el frontend.

### Comandos disponibles

| Carpeta | Comando | Qué hace |
|---|---|---|
| backend | `npm run dev` | Inicia con recarga automática |
| backend | `npm start` | Inicia en modo producción |
| backend | `npm run seed` | Genera datos de ejemplo |
| backend | `npm test` | Ejecuta las pruebas |
| frontend | `npm run dev` | Servidor de desarrollo (puerto 5173) |
| frontend | `npm run build` | Genera la versión de producción en `dist/` |
| frontend | `npm run preview` | Sirve `dist/` en el puerto 4173 |
| frontend | `npm test` | Ejecuta las pruebas |
| frontend | `npm run lint` | Revisa el código con ESLint |

---

## 🔌 Endpoints principales de la API

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/auth/register` | Registrar usuario | Público |
| POST | `/auth/login` | Iniciar sesión (devuelve token) | Público |
| GET | `/auth/profile` | Perfil del usuario | Con token |
| GET | `/platos` | Listar la carta | Público |
| POST / PUT / DELETE | `/platos/:id` | Gestionar platos | Admin |
| GET | `/reservas/disponibilidad` | Horarios libres | Público |
| GET | `/reservas/resumen` | Resumen de ocupación | Público |
| GET | `/reservas/stream` | Avisos en tiempo real (SSE) | Público |
| GET / POST | `/reservas` | Listar / crear reservas | Con token |
| GET / DELETE | `/reservas/:id` | Ver / cancelar reserva | Con token |
| PUT | `/reservas/:id` | Editar reserva | Admin |
| GET | `/mesas` · `/mesas/:id` | Ver mesas | Público |
| POST / PUT / DELETE | `/mesas/:id` | Gestionar mesas | Admin |
| GET | `/health` | Estado del servidor | Público |

La lista completa, con ejemplos, está en **Swagger**: `/api-docs`.

---

## 🚀 Despliegue

Cada vez que se sube un cambio a la rama `main` de GitHub, **Vercel y Render vuelven a publicar el proyecto automáticamente**.

### Backend en Render
| Opción | Valor |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Plan | Free |
| Variables de entorno | `JWT_SECRET`, `JWT_EXPIRES_IN=2h`, `FRONTEND_URL=https://la-mesa-grupo1.vercel.app` |

### Frontend en Vercel
| Opción | Valor |
|---|---|
| Root Directory | `frontend` |
| Framework | Vite |
| Variable de entorno | `VITE_API_URL=https://la-mesa-backend.onrender.com` |

> `frontend/vercel.json` redirige todas las rutas a `index.html` para que React Router funcione al recargar la página.

---

## 👥 Integrantes — Grupo 1

| Nombre | Rol |
|---|---|
| Ederson Chunga | |
| | |
| | |

*Curso: Desarrollo de Interfaces 2 — Evaluación final.*
# La Mesa - Grupo 1
