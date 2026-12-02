# La Mesa · FRONTEND (React + Vite + Bootstrap)

Proyecto independiente. Ábrelo solo en una ventana de Visual Studio Code. Necesita que el backend esté encendido.

| Dato | Valor |
|---|---|
| Tecnología | React 19, Vite 7, React-Bootstrap, React Router 7, Redux Toolkit, Axios |
| Puerto | **5173** (`VITE_PORT` en `.env`) · preview 4173 |
| Backend | `VITE_API_URL` en `.env` (por defecto http://localhost:8080) |

```bash
npm install
npm run dev            # http://localhost:5173
npm test               # 39 pruebas (Jest + Testing Library)
npm run lint           # ESLint
npm run build          # versión de producción en dist/
npm run preview        # sirve dist/ en http://localhost:4173
```

Estructura de `src/`: `router/` (rutas, loaders y actions) · `services/` (Axios y llamadas a la API) · `contexts/` (sesión y tema) ·
`store/` (Redux) · `components/` · `pages/` · `hooks/` · `utils/` · `rediseno.css` (sistema de diseño v3).
