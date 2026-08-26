# 🧩 URL Shortener

Servicio de acortamiento de URLs con dashboard de analytics: conteo de clics, origen geográfico, dispositivo y gráficos de uso en el tiempo.

## Stack

- **Backend:** FastAPI (Python 3.12+), SQLAlchemy 2.0, PostgreSQL
- **Frontend:** Vue 3 + Vite + Tailwind CSS, Chart.js
- **Slug generation:** nanoid
- **Rate limiting:** slowapi
- **Deploy:** Railway (backend) + Vercel (frontend)

## Features

- Acortar cualquier URL y obtener un short link único
- Slug personalizado opcional
- Redirección 302 con tracking de clics
- Dashboard de analytics: clics totales, clics en el tiempo, top referrers
- Detección de dispositivo/navegador (user-agent) y geolocalización por IP
- Expiración opcional de links (TTL)
- Rate limiting anti-abuso
- Copiar al portapapeles al crear un link

## Desarrollo local

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
pip install -r requirements.txt
cp .env.example .env
```

Levanta PostgreSQL local con Docker:

```bash
docker compose up -d db
```

Corre el servidor:

```bash
uvicorn app.main:app --reload
```

API disponible en `http://localhost:8000`. Docs interactivas en `http://localhost:8000/docs`.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

App disponible en `http://localhost:5173`.

## API

| Método | Ruta                       | Descripción                          |
| ------ | -------------------------- | ------------------------------------- |
| POST   | `/shorten`                 | Crea un short link                    |
| GET    | `/{slug}`                  | Redirige a la URL original + tracking |
| GET    | `/api/links`                | Lista todos los links con click count |
| GET    | `/api/links/{slug}/stats`   | Analytics detallado de un link        |

## Deploy

- **Backend → Railway:** define `DATABASE_URL`, `BASE_URL`, `FRONTEND_ORIGIN` como variables de entorno. Usa el `Procfile` incluido.
- **Frontend → Vercel:** define `VITE_API_URL` apuntando a la URL de Railway. `vercel.json` ya está configurado.
