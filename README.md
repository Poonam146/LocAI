# LocAI

**LocAI** is a full-stack AI-powered local discovery, interactive map, and trip-planning web application. Built with React, Vite, and Tailwind CSS on the frontend and Express, MongoDB, and optional Google Gemini integration on the backend, it helps users discover nearby places, ask natural-language questions, summarize reviews, and generate budget-aware day itineraries.

---

## Features

- **Smart Place Discovery & Exploration** (`/explore`, `/places`, `/places/:id`)
  - Search and filter places by category (Restaurants, Cafés, Hotels, Parks, Tourist Places, Shopping, Hospitals, Petrol Pumps, Temples, ATMs), price, tags, rating, distance, and open-now status.
  - Detailed place pages with photo galleries, opening hours, highlights, location info, rating breakdowns, and community reviews.
- **AI Search, Assistant & Review Summaries** (`/assistant`)
  - Natural-language place search (`POST /api/ai/search`) with AI-ranked picks and explanations (`aiReason`).
  - Conversational local assistant (`POST /api/ai/chat`) grounded strictly in places from the database, with emergency queries handled outside the model.
  - AI-generated pros/cons review summaries (`POST /api/ai/summarize-reviews`).
  - Automatic fallback to a built-in rule-based engine when `GEMINI_API_KEY` is not configured or unavailable (responses include `source: "gemini" | "local"`).
- **AI Trip Planner** (`/trip-planner`)
  - Generates structured day itineraries (`POST /api/trips/generate`) with server-side validation of place IDs, open-now status, and budget constraints.
  - Save and manage generated trips in your account.
- **Interactive Map & Dashboard** (`/map`, `/dashboard`)
  - Interactive map canvas with category markers, search, nearby places panel, and mobile place sheet.
  - Personalized dashboard with quick actions, weather card, AI insights, and nearby/recommended places.
- **Saved Places, Collections & Auth** (`/saved`, `/profile`, `/login`, `/register`)
  - JWT-authenticated accounts (`bcryptjs` + `jsonwebtoken`) with saved places, custom collections, and user preferences.
  - Graceful offline/read-only fallback: if the backend API is unreachable, the frontend falls back to bundled sample data in [`src/data/places.js`](src/data/places.js).
- **Admin Console** (`/admin`)
  - Role-protected admin views and API endpoints for managing places and viewing platform stats/users.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, React Router 7, Tailwind CSS v4, Lucide React, Oxlint |
| **Backend** | Node.js (>= 20.6), Express 4, MongoDB & Mongoose 8, Zod, Helmet, CORS, `express-rate-limit` |
| **Auth** | JWT (`jsonwebtoken`), `bcryptjs` |
| **AI (Optional)** | Google Gemini (`GEMINI_API_KEY`, defaults to `gemini-2.0-flash`) with local rule-based fallback |
| **Testing** | Node.js built-in test runner (`node --test`) + Supertest (backend route tests) |

---

## Project Structure

```text
LocAI/
├── index.html                  # Vite HTML entry
├── package.json                # Frontend scripts & dependencies
├── vite.config.js              # Vite config (proxies /api -> http://localhost:5000)
├── public/                     # Static public assets
├── src/
│   ├── api/client.js           # Fetch wrapper with JWT token storage
│   ├── components/             # UI, layout, auth, dashboard, explore, map, and place components
│   ├── context/                # AppStore, AuthContext, ThemeContext
│   ├── data/                   # Bundled fallback places and mock data
│   ├── hooks/                  # Custom React hooks
│   ├── pages/                  # Route pages (Home, Explore, MapPage, TripPlanner, Assistant, Admin, etc.)
│   └── utils/                  # Local AI, assistant, and trip planner engines + utilities
└── server/
    ├── docker-compose.yml      # Local MongoDB 7 container
    ├── package.json            # Backend scripts & dependencies
    ├── .env.example            # Environment variable template
    ├── data/places.json        # Seed places dataset
    ├── src/
    │   ├── app.js              # Express app, security middleware, rate limiters, routes
    │   ├── config.js           # Environment config
    │   ├── index.js            # Server entry point
    │   ├── middleware/         # Auth, validation, and error handlers
    │   ├── models/             # Mongoose schemas
    │   ├── routes/             # auth, places, reviews, me, ai, trips, admin
    │   ├── scripts/seed.js     # Database seed script
    │   └── services/           # AI (Gemini + fallback) and helper services
    └── test/                   # API and Gemini integration tests
```

---

## Getting Started

### Prerequisites

- **Node.js** `>= 20.6` (required by `server/package.json` for `--env-file-if-exists`)
- **MongoDB** (via Docker Compose or a MongoDB Atlas URI)

### 1. Start the Backend (`server/`)

```bash
cd server

# 1. Start MongoDB (or set a MongoDB Atlas URI in MONGODB_URI)
docker compose up -d

# 2. Configure environment variables
cp .env.example .env
# Edit .env to set a strong JWT_SECRET (and optionally GEMINI_API_KEY)

# 3. Install dependencies, seed sample data, and start the API server
npm install
npm run seed
npm run dev
```

The API server runs on `http://localhost:5000` by default.

**Seeded accounts** (configured in `server/.env.example`; change before seeding in shared environments):
- **Admin:** `admin@locai.dev` / `Admin@12345`
- **Demo user:** `poonam@example.com` / `Demo@12345`

### 2. Start the Frontend (repo root)

In a new terminal from the repository root:

```bash
npm install
npm run dev
```

Vite serves the app at `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

---

## Environment Variables

### Backend (`server/.env`)

See [`server/.env.example`](server/.env.example):

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `5000` | Express server port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/locai` | MongoDB connection string |
| `JWT_SECRET` | `dev-only-secret-change-me` (dev only) | JWT signing secret (required in production) |
| `JWT_EXPIRES_IN` | `7d` | JWT expiration duration |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |
| `GEMINI_API_KEY` | *(empty)* | Optional Google Gemini API key for AI search, chat, trip generation, and review summaries |
| `GEMINI_MODEL` | `gemini-2.0-flash` | Gemini model ID |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | `admin@locai.dev` / `Admin@12345` | Credentials created by `npm run seed` |
| `SEED_DEMO_EMAIL` / `SEED_DEMO_PASSWORD` | `poonam@example.com` / `Demo@12345` | Demo user credentials created by `npm run seed` |

### Frontend

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | `/api` | Override API base URL in production builds when not using Vite's dev proxy |

---

## Available Scripts

### Frontend (root)

- `npm run dev` — Start Vite development server
- `npm run build` — Build production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run Oxlint

### Backend (`server/`)

- `npm run dev` — Start Express server with `--watch`
- `npm start` — Start Express server
- `npm run seed` — Seed 20 places, reviews, an admin account, and a demo user
- `npm test` — Run backend route and Gemini tests (`node --test test/*.test.js` with stubbed DB)

---

## API Overview

Full endpoint details are documented in [`server/README.md`](server/README.md). Main route groups:

- **Health:** `GET /api/health`
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Places:** `GET /api/places`, `GET /api/places/:id`, plus admin `POST`/`PUT`/`DELETE`
- **Reviews:** `GET`/`POST /api/places/:placeId/reviews`, `POST /api/reviews/:id/helpful`
- **User Account (`/api/me`):** profile, saved places, collections, and saved trips
- **Trips & AI:** `POST /api/trips/generate`, `POST /api/ai/search`, `POST /api/ai/chat`, `POST /api/ai/summarize-reviews`
- **Admin:** `GET /api/admin/stats`, `GET /api/admin/users`
