<div align="center">

# LocAI

**AI-Powered Local Discovery, Interactive Map & Smart Trip Planner**

Discover nearby places, ask natural-language questions grounded in real local listings, summarize community reviews, and generate budget-aware day itineraries — powered by React, Express, MongoDB, and Google Gemini (with a built-in rule-based fallback).

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20.6-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-8-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-Optional_AI-4285F4?style=flat-square&logo=googlegemini&logoColor=white)

[Features](#features) • [Architecture](#architecture) • [Quick Start](#quick-start) • [API Overview](#api-overview) • [Scripts & Tests](#scripts--tests)

</div>

---

## Why LocAI?

Finding places in a city usually means jumping between maps, review sites, and separate notes to plan a day. **LocAI** brings discovery, AI-assisted search, review synthesis, and budget-constrained itinerary generation into one full-stack workspace:

- **Grounded AI, never hallucinated places:** Every AI search pick, chat recommendation, and trip stop is validated server-side against the database (unknown or duplicate place IDs are stripped, and budget/open-now constraints are enforced).
- **Works with or without an API key:** Configure `GEMINI_API_KEY` for Gemini-powered ranking, chat, itineraries, and review summaries — or run completely locally using the built-in rule-based fallback engine.
- **Offline-friendly frontend:** If the backend server is unavailable, the React client gracefully falls back to bundled sample data so the UI remains browsable.

---

## Features

| Area | What It Does | Route / Endpoint |
| --- | --- | --- |
| **Smart Discovery** | Search & filter places by category (Restaurants, Cafés, Hotels, Parks, Tourist Places, Shopping, Hospitals, Petrol Pumps, Temples, ATMs), price, tags, rating, distance, and open-now status | `/explore`, `/places`, `/places/:id` |
| **AI Search** | Natural-language query ranking with per-place explanations (`aiReason`) | `POST /api/ai/search` |
| **Local AI Assistant** | Conversational Q&A grounded strictly in database places; emergency queries bypass the LLM | `/assistant`, `POST /api/ai/chat` |
| **Review Summaries** | One-click pros & cons synthesis from user reviews | `POST /api/ai/summarize-reviews` |
| **AI Trip Planner** | Generates day itineraries that respect budget and opening hours; save trips to your account | `/trip-planner`, `POST /api/trips/generate` |
| **Interactive Map** | Custom map canvas with category markers, search, nearby places panel, and mobile sheet | `/map` |
| **Personal Dashboard** | Quick actions, weather card, AI insight cards, and nearby/recommended places | `/dashboard` |
| **Saved & Collections** | Bookmark places, organize custom collections, and manage user preferences | `/saved`, `/profile` |
| **Admin Console** | Role-protected place management (`POST`/`PUT`/`DELETE`) and platform stats/users | `/admin`, `/api/admin/*` |

---

## Architecture

```mermaid
flowchart LR
    UI["React 19 + Vite 8\n(Tailwind CSS v4)"] -->|"/api proxy (dev)\nor VITE_API_URL"| API["Express 4 API\n(Helmet, CORS, Rate Limit, Zod)"]
    UI -.->|"Fallback if API down"| Mock["Bundled Sample Places\n(src/data/places.js)"]
    API --> DB[("MongoDB\n(Mongoose 8)")]
    API -->|"GEMINI_API_KEY set"| Gemini["Google Gemini\n(gemini-2.0-flash)"]
    API -->|"No key / error fallback"| Local["Rule-Based Engine\n(source: 'local')"]
```

---

## Tech Stack

- **Frontend:** React 19, Vite 8, React Router 7, Tailwind CSS v4, Lucide React, Oxlint
- **Backend:** Node.js (`>= 20.6`), Express 4, MongoDB & Mongoose 8, Zod, Helmet, CORS, `express-rate-limit`
- **Authentication:** JWT (`jsonwebtoken`) + password hashing (`bcryptjs`)
- **AI (Optional):** Google Gemini (`GEMINI_API_KEY`, default `gemini-2.0-flash`) with deterministic local fallback
- **Testing:** Node.js built-in test runner (`node --test`) + Supertest

---

## Quick Start

### Prerequisites

- **Node.js** `>= 20.6` (required for `--env-file-if-exists` in `server/package.json`)
- **MongoDB** (via Docker Compose or a MongoDB Atlas connection string)

### 1. Start the Backend (`server/`)

```bash
cd server

# 1. Start MongoDB (or set a MongoDB Atlas URI in MONGODB_URI)
docker compose up -d

# 2. Create environment config
cp .env.example .env
# Update JWT_SECRET (and optionally add GEMINI_API_KEY)

# 3. Install dependencies, seed sample data, and start the API
npm install
npm run seed
npm run dev
```

The API will be available at `http://localhost:5000` (health check: `GET /api/health`).

> **Seeded Demo Accounts** (defined in [`server/.env.example`](server/.env.example) — change before seeding in shared environments):
> - **Admin:** `admin@locai.dev` / `Admin@12345`
> - **Demo User:** `poonam@example.com` / `Demo@12345`

### 2. Start the Frontend (repo root)

Open a new terminal in the project root:

```bash
npm install
npm run dev
```

Vite starts at `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

---

## Environment Variables

### Backend (`server/.env`)

Reference template: [`server/.env.example`](server/.env.example)

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `5000` | Express server port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/locai` | MongoDB connection URI |
| `JWT_SECRET` | `dev-only-secret-change-me` *(dev only)* | Secret for signing JWTs (required in production) |
| `JWT_EXPIRES_IN` | `7d` | JWT token lifetime |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |
| `GEMINI_API_KEY` | *(empty)* | Optional Google Gemini API key ([get one at Google AI Studio](https://aistudio.google.com)) |
| `GEMINI_MODEL` | `gemini-2.0-flash` | Gemini model name |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | `admin@locai.dev` / `Admin@12345` | Admin credentials created by `npm run seed` |
| `SEED_DEMO_EMAIL` / `SEED_DEMO_PASSWORD` | `poonam@example.com` / `Demo@12345` | Demo user credentials created by `npm run seed` |

### Frontend

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | `/api` | Override API base URL in production builds when not using the Vite proxy |

---

## API Overview

Full endpoint documentation is available in [`server/README.md`](server/README.md).

| Group | Endpoints | Auth |
| --- | --- | --- |
| **Health** | `GET /api/health` | Public |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` | Public / User |
| **Places** | `GET /api/places`, `GET /api/places/:id` | Public |
| **Places (Admin)** | `POST /api/places`, `PUT /api/places/:id`, `DELETE /api/places/:id` | Admin |
| **Reviews** | `GET`/`POST /api/places/:placeId/reviews`, `POST /api/reviews/:id/helpful` | Public / User |
| **Account (`/api/me`)** | Profile (`GET`/`PUT`), Saved (`GET`/`PUT`/`DELETE`), Collections, Saved Trips | User |
| **AI & Trips** | `POST /api/ai/search`, `POST /api/ai/chat`, `POST /api/ai/summarize-reviews`, `POST /api/trips/generate` | Public / Optional / User |
| **Admin** | `GET /api/admin/stats`, `GET /api/admin/users` | Admin |

---

## Project Structure

```text
LocAI/
├── index.html                  # HTML entry point
├── package.json                # Frontend dependencies & scripts
├── vite.config.js              # Vite config & /api dev proxy
├── src/
│   ├── api/client.js           # Fetch wrapper & JWT token store
│   ├── components/             # UI, layout, auth, dashboard, explore, map, and place components
│   ├── context/                # AppStore, AuthContext, ThemeContext
│   ├── data/                   # Bundled fallback places & mock data
│   ├── hooks/                  # Custom React hooks
│   ├── pages/                  # Route pages (Home, Explore, MapPage, TripPlanner, Assistant, Admin, etc.)
│   └── utils/                  # Client-side AI/trip engines & helpers
└── server/
    ├── docker-compose.yml      # Local MongoDB 7 service
    ├── package.json            # Backend dependencies & scripts
    ├── data/places.json        # Seed dataset (20 places)
    ├── src/
    │   ├── app.js              # Express app, security headers, rate limiting, routes
    │   ├── config.js           # Environment loader
    │   ├── middleware/         # Auth, validation, error handling
    │   ├── models/             # Mongoose models
    │   ├── routes/             # Route handlers
    │   ├── scripts/seed.js     # Database seeder
    │   └── services/           # Gemini + local fallback AI services
    └── test/                   # Route & Gemini tests (stubbed DB)
```

---

## Scripts & Tests

### Frontend (root)

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview production build |
| `npm run lint` | Run Oxlint |

### Backend (`server/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start Express server in watch mode |
| `npm start` | Start Express server |
| `npm run seed` | Seed 20 places, reviews, admin, and demo user |
| `npm test` | Run route & Gemini tests (`node --test test/*.test.js` with stubbed DB) |

---

## Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the repository
2. Create your feature branch (`git checkout -b feat/your-feature`)
3. Commit your changes (`git commit -m "Add your feature"`)
4. Push to the branch (`git push origin feat/your-feature`)
5. Open a Pull Request
