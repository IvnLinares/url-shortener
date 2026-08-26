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

Hay dos modos de despliegue soportados:

### Modo completo (backend real): Railway + Vercel

- **Backend → Railway:** define `DATABASE_URL`, `BASE_URL`, `FRONTEND_ORIGIN` como variables de entorno. Usa el `Procfile` incluido.
- **Frontend → Vercel:** define `VITE_API_URL` apuntando a la URL de Railway. `vercel.json` ya está configurado.

### Modo estático: GitHub Pages + GitHub Actions (sin servidor)

GitHub Pages solo sirve archivos estáticos, así que no puede correr FastAPI/PostgreSQL. Este modo reemplaza el backend por el propio repo de GitHub:

1. **Crear un link** → el frontend abre un [GitHub Issue Form](.github/ISSUE_TEMPLATE/new-link.yml) con la URL (y slug opcional).
2. **`.github/workflows/new-link.yml`** se dispara con ese issue, valida los datos (`scripts/process_link_issue.mjs`), genera una página estática de redirect en `redirects/<slug>/index.html`, actualiza `data/links.json`, comenta el short link en el issue, lo cierra y dispara el deploy de Pages.
3. **`.github/workflows/pages.yml`** compila el frontend en modo estático (`VITE_STATIC_MODE=true`), junta el build con `redirects/` y `data/links.json`, y lo publica en GitHub Pages.
4. **Eliminar un link** → desde el listado, el ícono de basurero abre un [Issue Form de borrado](.github/ISSUE_TEMPLATE/delete-link.yml) con el slug. **`.github/workflows/delete-link.yml`** quita la entrada de `data/links.json` y la página de `redirects/<slug>`, comitea, cierra el issue y dispara el deploy de Pages.

> **Nota:** los commits automáticos de estos workflows usan el `GITHUB_TOKEN` por defecto, cuyos pushes **no** disparan otros workflows (para evitar loops infinitos) — por eso todos los workflows llaman explícitamente a `gh workflow run pages.yml` después de comitear.

Extras del modo estático:

- **Código QR** por link, generado 100% en el navegador (librería `qrcode`), con descarga en PNG.
- **Expiración (TTL)**: campo opcional "Expira en X días" en el Issue Form. `.github/workflows/prune-expired.yml` corre a diario (`cron`) y elimina los links vencidos.
- **Open Graph**: al crear un link, el Action hace un fetch best-effort de la URL destino para copiar su `<title>`/`<meta description>` a la página de redirect, así comparte bien en redes sociales.
- **404 personalizada** (`frontend/public/404.html`) con el mismo estilo glass/dark-light del resto del sitio.
- **Favicon y SEO**: favicon SVG/PNG generados con `npm run icons` (`frontend/scripts/generate-icons.mjs`, usa `sharp`), `manifest.webmanifest`, `robots.txt`, `sitemap.xml`, meta tags Open Graph/Twitter Card con imagen social (`og-image.png`) y JSON-LD (`WebApplication`). Las páginas de redirect llevan `noindex` para no ensuciar el índice de Google con URLs de terceros.

Limitaciones de este modo (inherentes a no tener servidor):

- Crear un link no es instantáneo: requiere que el Action del issue corra y luego el deploy de Pages (unos minutos).
- No hay analytics reales por link (clics, dispositivo, geolocalización) porque no hay backend que registre las visitas — el JSON solo guarda quién creó cada link.
- El listado de links (`LinkList.vue`) lee `data/links.json` directamente; el dashboard de stats (`LinkStats.vue`) no se muestra en este modo.

Para habilitarlo: en GitHub → **Settings → Pages → Build and deployment → Source: GitHub Actions**. El workflow `pages.yml` se encarga del resto en cada push a `master`.
