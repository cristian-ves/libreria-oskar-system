# Librería Oskar

Inventory system and public book catalog for a bookstore in Quetzaltenango, Guatemala. The interface is in Spanish and designed for phones first. There is no cart or online payment: the public browses the catalog, and staff run the store.

**Live demo:** https://libreria-oskar.netlify.app (the public catalog; the server sleeps when idle, so the first load can take about a minute). The staff area is private.

## What it does

- **Public catalog:** search by title, author or ISBN, filter by category, and view each book.
- **Inventory:** register books by scanning their ISBN, record stock in and out, adjustments and a movement history per warehouse and branch.
- **Sales:** register in-store sales.
- **Reports:** cash summary, best sellers, restocking and stock value, with PDF and Excel export.
- **Roles:** administrators manage prices, users and branches; employees handle stock and sales.
- **Security:** JWT sessions, rate-limited login and optional two-step verification.

## Built with

- **Frontend:** React 18, Vite, Tailwind CSS (`app/frontend`)
- **Backend:** Node.js 22, Express, Sequelize (`app/backend`), with automated tests
- **Database:** PostgreSQL (`app/database`)
- **Hosting:** Netlify (frontend), Render (backend), Neon (database)

## Built with AI agents

The project was developed with AI coding agents working under written rules and roles. See [`app/AGENTS.md`](app/AGENTS.md).

## Run it locally

Requires Node 22 and Docker. From `app/`:

```bash
cp backend/.env.example backend/.env
npm --prefix backend install && npm --prefix frontend install
docker compose up -d          # database and backend
npm run seed                  # local test users
npm run frontend:dev          # http://localhost:5173
```

Backend tests:

```bash
docker compose --profile test up -d db-test
npm test
```

Team project for the 2026 systems seminar.
