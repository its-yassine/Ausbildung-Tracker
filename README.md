# Ausbildung Tracker

A bilingual application tracker for people applying to an Ausbildung in Germany. The Streamlit interface has been replaced with a responsive Next.js app with private, account-backed persistence.

## Features

- Create an account and sign in with email and password.
- Track company, city, specialization, status, application date, and notes.
- Search applications and filter by city or status.
- Update an application status or remove an entry.
- View application totals and status counts.
- Switch the interface between English and German.
- Responsive layout designed for mobile and desktop.
- Applications are stored in Neon Postgres and scoped to the signed-in account.

## Tech stack

- Next.js 16 App Router
- React 19 and TypeScript
- Better Auth (email + password sessions)
- Neon Postgres with Drizzle ORM
- CSS design tokens and responsive styles
- Vercel deployment

## Environment variables

The project needs the Neon and Better Auth variables provided by the integrations:

- `DATABASE_URL` (plus the other `POSTGRES_*` aliases supplied by the Neon integration)
- `BETTER_AUTH_SECRET`

In v0, connect the Neon integration from the project settings; the environment variables are injected automatically. For a manual setup, create a `.env.local` with the same variable names.

## Run locally

1. Install Node.js 20.9 or newer.
2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Start the development server:

   ```bash
   pnpm dev
   ```

4. Open [http://localhost:3000](http://localhost:3000). You will be redirected to the sign-in page until you create an account.

## Deploy to Vercel

Import this GitHub repository into Vercel with the repository root as the project root. Connect a Neon database to the Vercel project (or copy the database and auth environment variables into the project settings). Vercel detects Next.js automatically; the `/api/auth/*` route handles authentication.

## Project structure

```text
app/
  actions/applications.ts   # authenticated create, status update, delete actions
  api/auth/[...all]/route.ts # Better Auth handler
  sign-in/page.tsx
  sign-up/page.tsx
  globals.css               # responsive design system and layouts
  layout.tsx                # page metadata, fonts, and viewport
  page.tsx                  # authenticated tracker route
components/
  application-form.tsx
  auth-form.tsx
  tracker-app.tsx
  translations.ts
lib/
  application-validation.ts # shared input rules
  applications.ts           # user-scoped application queries
  auth-client.ts
  auth.ts                   # Better Auth server configuration
  db/                       # Drizzle schema and Postgres connection
next.config.ts              # security response headers
```
