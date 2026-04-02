# Evotrux — Freight Management Dashboard

Full-stack freight management application built with Django + DRF, React + TypeScript, PostgreSQL, and Docker.

## Tech Stack

| Layer      | Technology                                      |
| ---------- | ----------------------------------------------- |
| Backend    | Django 4.2, Django REST Framework, SimpleJWT     |
| Frontend   | React 18, TypeScript, Vite, React Router 6       |
| Database   | PostgreSQL 15                                    |
| Infra      | Docker, Docker Compose                           |

## Quick Start

### 1. Clone & configure

```bash
git clone <repo-url> && cd evotrux-proj-sample
cp .env.example .env     # edit credentials if desired
```

### 2. Start services

```bash
docker-compose up --build
```

This starts:
- **PostgreSQL** on `localhost:5432`
- **Django API** on `localhost:8000`
- **React app** on `localhost:3000`

### 3. Run migrations

```bash
docker-compose exec backend python manage.py migrate
```

### 4. Create a superuser

```bash
docker-compose exec backend python manage.py createsuperuser
```

### 5. Seed sample data

```bash
docker-compose exec backend python manage.py seed_data
```

This creates:
- 2 shipper users (`shipper1`, `shipper2`)
- 2 carrier users (`carrier1`, `carrier2`)
- 5 shipments in various statuses
- Sample quotes and payments
- All passwords: `password123`

### 6. Open the app

- **Dashboard**: [http://localhost:3000](http://localhost:3000)
- **API root**: [http://localhost:8000/api/](http://localhost:8000/api/)
- **Admin panel**: [http://localhost:8000/admin/](http://localhost:8000/admin/)

## API Endpoints

| Method | Endpoint                             | Description                |
| ------ | ------------------------------------ | -------------------------- |
| POST   | `/api/auth/register/`                | Register a user            |
| POST   | `/api/auth/login/`                   | Login (returns JWT)        |
| GET    | `/api/auth/me/`                      | Current user info          |
| GET    | `/api/shipments/`                    | List shipments             |
| POST   | `/api/shipments/`                    | Create shipment (shipper)  |
| GET    | `/api/shipments/<id>/`               | Shipment detail + quotes   |
| POST   | `/api/shipments/<id>/accept_quote/`  | Accept a quote (shipper)   |
| POST   | `/api/shipments/<id>/mark_delivered/`| Mark delivered (shipper)   |
| GET    | `/api/quotes/`                       | List quotes                |
| POST   | `/api/quotes/`                       | Submit quote (carrier)     |
| GET    | `/api/payments/`                     | List payments              |
| PATCH  | `/api/payments/<id>/`                | Update payment status      |

## Project Structure

```
evotrux-proj-sample/
├── backend/
│   ├── config/           # Django settings, urls, wsgi
│   ├── freight/          # Main app (models, views, serializers)
│   │   ├── management/commands/seed_data.py
│   │   ├── models.py
│   │   ├── views.py
│   │   ├── serializers.py
│   │   ├── permissions.py
│   │   ├── admin.py
│   │   └── urls.py
│   ├── Dockerfile
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/   # Shared UI components
│   │   ├── context/      # React context (auth)
│   │   ├── hooks/        # Custom data hooks
│   │   ├── pages/        # Page components
│   │   ├── services/     # API client
│   │   └── types/        # TypeScript interfaces
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```
