<<<<<<< HEAD
# SocietyHub

Apartment-based Hyperlocal Commerce & Home Services Platform

## Overview

SocietyHub connects residents of residential societies with local grocery suppliers, fresh vegetable vendors, household essentials suppliers, and verified home service professionals (plumbers, electricians, AC repair, etc.).

**Core Proposition:** "Write what you need tonight. Get it at your doorstep tomorrow."

## Technology Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, shadcn/ui components
- **Backend:** FastAPI, Python 3.11, SQLAlchemy 2.x, Alembic migrations
- **Database:** PostgreSQL 16
- **Cache/Queue:** Redis 7
- **Authentication:** Mobile OTP-based, JWT tokens, Role-based access control
- **Payments:** Razorpay integration (with mock adapter for development)
- **Deployment:** Docker, Docker Compose

## Project Structure

```
societyhub/
├── apps/
│   ├── customer-web/       # Resident-facing Next.js application
│   ├── partner-portal/     # Supplier/Technician portal (TODO)
│   └── admin-dashboard/    # Operations admin dashboard (TODO)
├── backend/                # FastAPI backend
│   ├── app/
│   │   ├── api/           # API routes
│   │   ├── core/          # Configuration, security
│   │   ├── database/      # Database session, models
│   │   ├── models/        # SQLAlchemy models
│   │   ├── schemas/       # Pydantic schemas
│   │   ├── services/      # Business logic
│   │   └── workers/       # Background jobs
│   ├── migrations/        # Alembic migrations
│   └── tests/             # Backend tests
├── infrastructure/         # Docker, deployment configs
├── docs/                   # Documentation
└── scripts/               # Utility scripts
```

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 20+ (for local frontend development)
- Python 3.11+ (for local backend development)

### Using Docker Compose (Recommended)

1. Copy environment file:
   ```bash
   cp .env.example .env
   ```

2. Start all services:
   ```bash
   docker-compose up -d
   ```

3. Access the applications:
   - Customer Web: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

### Local Development

#### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -e .[dev]
cp ../.env.example .env
alembic upgrade head
uvicorn app.main:app --reload
```

#### Frontend (Customer Web)

```bash
cd apps/customer-web
npm install
cp ../../.env.example .env.local
npm run dev
```

## Demo Accounts (Development)

After running the application with seed data:

| Role | Phone | OTP |
|------|-------|-----|
| Resident | +919876543210 | 123456 |
| Admin | +919876543211 | 123456 |

**Note:** In development mode, OTP is always `123456` (configured via `DEV_OTP_CODE`).

## Environment Variables

See `.env.example` for all available configuration options.

Key variables:
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `SECRET_KEY` - JWT signing key (min 32 chars)
- `OTP_SECRET` - OTP encryption key
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` - Payment gateway credentials
- `SMS_PROVIDER` - SMS provider (mock, twilio, etc.)

## API Documentation

When running locally, visit http://localhost:8000/docs for interactive Swagger UI.

## Development Commands

### Backend

```bash
# Run tests
pytest

# Lint
ruff check .

# Format
ruff format .

# Type check
mypy .

# Create migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head
```

### Frontend

```bash
# Type check
npm run type-check

# Lint
npm run lint

# Build
npm run build
```

## Features Implemented (Phase 1)

- ✅ Monorepo structure
- ✅ Docker Compose with PostgreSQL & Redis
- ✅ FastAPI backend with SQLAlchemy 2.x & Alembic
- ✅ Next.js 14 customer web app with Tailwind CSS
- ✅ Mobile OTP authentication (login/register)
- ✅ JWT access/refresh token system
- ✅ Role-based user model
- ✅ Health check endpoints
- ✅ Responsive homepage with hero, categories, sticky notes, deliveries, orders
- ✅ Login/Register pages with form validation

## Roadmap

- [ ] Phase 2: Identity & Communities (society management, invitations)
- [ ] Phase 3: Customer Commerce (catalogue, cart, natural language ordering)
- [ ] Phase 4: Sticky Notes (custom requests, quotations)
- [ ] Phase 5: Demand Aggregation & Procurement
- [ ] Phase 6: Fulfilment & Delivery
- [ ] Phase 7: Home Services
- [ ] Phase 8: Partner & Admin Portals
- [ ] Phase 9: Payments & Notifications
- [ ] Phase 10: Testing & Deployment

## License

Proprietary - SocietyHub Team
=======
# SocietyHub

Proprietary - SocietyHub Team
