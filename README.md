# Ausbildung Tracker

A bilingual application tracker for people applying to an Ausbildung in Germany, built with Next.js 16 and deployed on Vercel.

**Live:** https://ausbildung-tracker.vercel.app

![Ausbildung Tracker](docs/screenshot.png)

## Features

- Track company, city, specialization, status, application date, and notes.
- Search applications and filter by city or status.
- Update an application status or remove an entry.
- View application totals and status counts.
- Switch the interface between English and German.
- Responsive layout designed for mobile and desktop.

## Important: session-only data

This version does **not** connect to a database. Applications live in browser memory for the current session only and are cleared when you reload, close, or leave the page. Nothing is sent to a server. Do not enter sensitive information. Persistent storage is a planned next step.

## Tech stack

- Next.js 16 App Router
- React 19 and TypeScript
- CSS design tokens and responsive styles
- Vercel deployment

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

4. Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

Import this GitHub repository into Vercel and keep the project root at the repository root. Vercel detects Next.js automatically; no environment variables are required. Deployments publish the interface, but they do not persist applications between sessions.

## Project structure

```text
app/
  globals.css        # responsive design system and layouts
  layout.tsx         # page metadata, fonts, and viewport
  page.tsx           # app route
postcss.config.mjs   # Tailwind CSS processing
components/
  application-form.tsx
  tracker-app.tsx
  translations.ts
next.config.ts       # security response headers
package.json
README.md
```
