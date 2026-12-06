# LocAI API

Express + MongoDB backend for LocAI.

## Run it

```bash
# 1. MongoDB (pick one)
docker compose up -d            # uses ./docker-compose.yml
#    or use a MongoDB Atlas URI in MONGODB_URI

# 2. Configure
cp .env.example .env            # set JWT_SECRET (and optionally GEMINI_API_KEY)

# 3. Install, seed, start
npm install
npm run seed                    # 20 places + reviews + admin + demo user
npm run dev                     # http://localhost:5000
```

Then in the repo root: `npm run dev` (Vite proxies `/api` to port 5000).

Seeded logins (change in `.env` before seeding):
- admin: `admin@locai.dev` / `Admin@12345`
- demo user: `poonam@example.com` / `Demo@12345`

## Endpoints

| Area | Endpoint | Auth |
|---|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` | – / – / user |
| Places | `GET /api/places` (filters: `q category price tag minRating maxDistance openNow sort lat lng`), `GET /api/places/:id` | public |
| Places admin | `POST /api/places`, `PUT /api/places/:id`, `DELETE /api/places/:id` | admin |
| Reviews | `GET/POST /api/places/:id/reviews`, `POST /api/reviews/:id/helpful` | public / user |
| Profile | `GET/PUT /api/me` | user |
| Saved | `GET /api/me/saved`, `PUT/DELETE /api/me/saved/:placeId` | user |
| Collections | `GET/POST /api/me/collections`, `DELETE /api/me/collections/:id`, `PUT/DELETE /api/me/collections/:id/places/:placeId` | user |
| Trips | `POST /api/trips/generate` (public), `GET/POST /api/me/trips`, `DELETE /api/me/trips/:id` | user |
| AI | `POST /api/ai/search`, `POST /api/ai/chat` (optional login), `POST /api/ai/summarize-reviews` (user) | – |
| Admin | `GET /api/admin/stats`, `GET /api/admin/users` | admin |

## Tests

`npm test` runs route tests with the database stubbed (validation, auth/role guards, AI endpoints).
Database behaviour (persistence, rating averages, cascade delete) needs a real MongoDB — run the app against one.

## Gemini

Set `GEMINI_API_KEY` in `.env` (free key: https://aistudio.google.com). With a key:
- `POST /api/ai/search` — Gemini ranks places for any phrasing and explains each pick (`aiReason`).
- `POST /api/trips/generate` and itinerary chat — Gemini plans the day; the server re-checks every stop and enforces the budget.
- `POST /api/ai/chat` — Gemini answers using only places from the database.
- `POST /api/ai/summarize-reviews` — pros / cons summary.

Model output is always validated (unknown or duplicate place ids dropped, budget and open-now enforced server-side). If Gemini errors or returns junk, the rule-based engine answers instead. Emergency questions never go through the model. Responses include `source: "gemini" | "local"`.

## Notes
- AI search/chat load all places per request. Fine for hundreds of places; add a cache or a text index query beyond that.
- Public sign-ups are always role `user`; admins come from the seed script or a manual DB update.
