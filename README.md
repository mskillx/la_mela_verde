# La Mela Verde — Dog Spa & Training Academy

Full-stack production-ready web application for a dog grooming and teaching workshop business.

## Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | React 18, Vite, TailwindCSS             |
| Backend   | FastAPI (Python 3.12), SQLAlchemy 2     |
| Database  | PostgreSQL 16                           |
| Auth      | JWT (python-jose + passlib/bcrypt)      |
| Migrations| Alembic                                 |
| Serving   | nginx (frontend) + Gunicorn/Uvicorn     |
| Orchestration | Docker Compose                      |

---

## Quick Start

### 1. Clone and configure

```bash
cp .env.example .env
```

Edit `.env` and set at minimum a strong `SECRET_KEY`:

```
SECRET_KEY=a-very-long-random-string-change-me
```

### 2. Build and run

```bash
docker compose up --build
```

The first run will:
- Start PostgreSQL and wait for it to be healthy
- Run Alembic migrations to create all tables
- Seed the admin user (`admin` / `admin123` by default)
- Start the FastAPI backend on port 8000
- Build the React frontend and serve it via nginx on port 80

### 3. Open in browser

| URL | Description |
|-----|-------------|
| http://localhost | Landing page |
| http://localhost/book | Customer booking flow |
| http://localhost/admin/login | Admin login |
| http://localhost/admin/dashboard | Admin dashboard |
| http://localhost:8000/docs | FastAPI Swagger UI |

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `POSTGRES_DB` | *(required)* | Database name |
| `POSTGRES_USER` | *(required)* | Database user |
| `POSTGRES_PASSWORD` | *(required)* | Database password |
| `SECRET_KEY` | *(required)* | JWT signing secret — change in production |
| `ALGORITHM` | `HS256` | JWT algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `1440` | Token TTL (24 hours) |
| `ADMIN_USERNAME` | `admin` | Seeded admin username |
| `ADMIN_PASSWORD` | `admin123` | Seeded admin password |
| `BUSINESS_HOURS_START` | `9` | Opening hour (24h) |
| `BUSINESS_HOURS_END` | `18` | Closing hour (24h) |

---

## Project Structure

```
.
├── docker-compose.yml
├── .env.example
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── alembic.ini
│   ├── start.sh              # entrypoint: wait-for-pg -> migrate -> seed -> serve
│   ├── seed.py               # idempotent admin user seeder
│   ├── alembic/
│   │   ├── env.py
│   │   └── versions/
│   │       └── 001_initial_schema.py
│   └── app/
│       ├── main.py           # FastAPI app, CORS, routers
│       ├── config.py         # pydantic-settings
│       ├── database.py       # SQLAlchemy engine + session
│       ├── models/           # ORM models
│       ├── schemas/          # Pydantic request/response schemas
│       ├── routers/          # Route handlers
│       └── utils/            # JWT helpers
└── frontend/
    ├── Dockerfile            # multi-stage: node build -> nginx serve
    ├── nginx.conf            # SPA routing + /api proxy to backend
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── App.jsx           # BrowserRouter + protected routes
        ├── api/client.js     # Axios instance with JWT interceptors
        ├── components/
        │   ├── Navbar.jsx
        │   └── Footer.jsx
        └── pages/
            ├── Home.jsx              # Marketing landing page
            ├── BookAppointment.jsx   # 4-step booking flow
            ├── AdminLogin.jsx        # JWT login
            └── AdminDashboard.jsx    # Appointments management
```

---

## API Endpoints

### Public

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check |
| GET | `/appointments/available-slots?date=YYYY-MM-DD` | Available time slots |
| POST | `/appointments/` | Create a booking |

### Admin (JWT required)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/login` | Obtain JWT token |
| GET | `/appointments/` | List all (filterable) |
| GET | `/appointments/stats/dashboard` | Aggregate stats |
| PATCH | `/appointments/{id}` | Update status |
| DELETE | `/appointments/{id}` | Delete appointment |

---

## Development (without Docker)

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

export DATABASE_URL=postgresql://postgres:password@localhost:5432/doggrooming
export SECRET_KEY=dev-secret-key

alembic upgrade head
python seed.py
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev     # proxies /api to http://localhost:8000
```

---

## Changing Admin Credentials

Update `.env`:
```
ADMIN_USERNAME=your_username
ADMIN_PASSWORD=your_strong_password
```

Then rebuild and restart:
```bash
docker compose down && docker compose up --build
```

---

## Production Checklist

- [ ] Set a strong, random `SECRET_KEY`
- [ ] Change `ADMIN_PASSWORD` from the default `admin123`
- [ ] Restrict `allow_origins` in `backend/app/main.py` to your actual domain
- [ ] Enable HTTPS (Traefik / Caddy / Cloudflare in front of nginx)
- [ ] Set up PostgreSQL backups for the `postgres_data` volume
