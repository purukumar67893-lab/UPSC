# IAS Classroom — Deployment & Search Console Guide

## 1. Environment Variables
Set the following environment variables in your deployment environment (do not commit secrets):

- `GEMINI_API_KEY`: Google Gemini API key for server-side question generation, Study Assistant, and RSS article structuring.
- `SQL_HOST`: Cloud SQL / PostgreSQL host.
- `SQL_USER`: Database user.
- `SQL_PASSWORD`: Database password.
- `SQL_DB_NAME`: Database name.
- `APP_URL`: Public HTTPS origin of your deployed service (used for `/sitemap.xml` and `/robots.txt`).

## 2. Database Schema Push
Run Drizzle schema push when deploying against a fresh Cloud SQL PostgreSQL instance:

```bash
npx drizzle-kit push --config=src/db/drizzle.config.ts
```

Initial seed content (categories, verified sources, curated current affairs lessons, verified PYQs, mock tests, and Prof. S. P. Goyal's YouTube channel videos) automatically populates once on first `/api/bootstrap` or `/sitemap.xml` request.

## 3. Build & Run

```bash
npm install
npm run build
npm run start
```

- Development runs on port `3000` (`npm run dev` -> `tsx server.ts`).
- Production serves Vite static assets from `dist/` and all `/api/*` endpoints from `server.ts`.

## 4. Google Search Console & SEO Verification
1. Verify `https://<your-domain>/robots.txt` returns `Sitemap: https://<your-domain>/sitemap.xml`.
2. Submit `https://<your-domain>/sitemap.xml` in Google Search Console.
3. Every published article has a unique canonical hash route (`/#article/<slug>`), dynamic `<title>`, `<meta name="description">`, OpenGraph metadata, and `EducationalOrganization` Schema.org JSON-LD.
