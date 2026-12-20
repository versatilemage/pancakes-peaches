# Pancakes & Peaches

Our Story — a private digital memory book for two people.

## Current status

Phase 1 is in place: Google sign-in, the two-user allowlist, companion identity, and the shared diary shell.

Phase 2 adds memory recording, places, the timeline, plans, and the map list. Photographs stay in Google Photos; this app stores album links only.

## Local setup

1. Create a Neon project and copy both connection strings into `.env`:
   - `DATABASE_URL` — the pooled string, with `-pooler` in the host
   - `DATABASE_URL_UNPOOLED` — the direct string, used by Prisma migrations
2. Copy `.env.example` to `.env` and fill in:
   - `AUTH_SECRET`
   - `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`
   - `ALLOWED_EMAILS` with the two invited Google accounts
   - `PANCAKE_EMAIL` and `PEACH_EMAIL` so each person receives the correct companion avatar
   - optional `GOOGLE_PLACES_API_KEY` and `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` for place search and the map
   - in Google Cloud, enable **Places API (New)** and **Maps JavaScript API** for that key

3. In Google Cloud, create an OAuth web client with this redirect URI:

```text
http://localhost:3000/api/auth/callback/google
```

4. Install, migrate, and run:

```bash
npm install
npx prisma migrate deploy
npm run dev
```

Only the two allowlisted Google accounts can enter. Unauthorized accounts see a private-space message and never see the allowlist.

## Production identity

- Domain: `pancakes-peaches.in`
- Application host: `app.pancakes-peaches.in`
- Configure Google OAuth origins and redirect URIs against the production host after DNS and TLS are ready.
