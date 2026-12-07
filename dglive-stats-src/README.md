# DGLive stats

Admin usage dashboard for the DGLive disc golf app. It is a static Next.js export served at `/dglive-stats/` on the portfolio GitHub Pages site (`https://aruizdevelops.github.io/dglive-stats/`).

The page shows aggregate counts only. It never renders player names, email addresses, or user ids.

## Stack

- Next.js 16.5.1 static export (`output: 'export'`, `basePath` and `assetPrefix` `/dglive-stats`, `trailingSlash`, unoptimized images). Core declares Next 16.2.1; `overrides` force Next 16.5.1, PostCSS 8.5.34, and sharp 0.35.6 so `npm audit --omit=dev` does not stay on the vulnerable releases.
- `@bluebonnet-tech/core` pinned to commit `8c7641b33c58a8a6fc37b52c63c403373020f43d` via `git+https://github.com/aruizdevelops/bluebonnet-tech-core.git#8c7641b33c58a8a6fc37b52c63c403373020f43d`.
- `@supabase/supabase-js` pinned to `2.120.0`.
- MUI 7 and Emotion, matching the core package. The tenant manifest is `src/config/tenant.dglive.js` (DGLive, dark, disc-golf green). The shell reuses `AppShell`, `PageContainer`, `StatusChip`, `CoreThemeProvider`, and `TenantProvider`, plus the starter’s admin KPI-card pattern.

No other tenant, booking flow, checkout flow, or payment adapter is included. The typeface is the system font stack. Nothing is loaded from a font host, CDN, or analytics service.

## Scripts

```bash
cd dglive-stats-src
npm ci
npm test
npm run build
npm audit --omit=dev
```

`npm run build` writes `out/`, then `scripts/apply-csp.mjs` hashes every inline script and inserts a Content-Security-Policy meta tag into each HTML file.

## Sign-in

Email and password only. There is no sign-up, magic link, or password-reset UI.

The Supabase URL and publishable key live in `src/config/supabase.js`. That publishable key is the only credential in this app. After sign-in the page calls the Postgres RPC `admin_usage_stats` with `{ p_days: 7 }` and `{ p_days: 30 }`. The function raises SQLSTATE 42501 unless the caller is the admin account. This page does not decide who is an admin. A 42501 or “permission denied” response signs the browser out and shows “This account is not authorized.” Any other failure shows a fixed message and does not display the server text.

The auth client uses `window.sessionStorage`, `persistSession: true`, `autoRefreshToken: true`, and `detectSessionInUrl: false`. Sign-out clears that storage. The session ends after 30 minutes without pointer, key, touch, or scroll activity. The sign-in button is disabled while a request is in flight, and after 5 failed attempts in the tab it stays disabled for 60 seconds.

## Content Security Policy

```
default-src 'none'; script-src 'self' <sha256 hashes of that file's inline scripts>; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src https://pkxmbimaunigdncmdepk.supabase.co; font-src 'self'; form-action 'none'; base-uri 'none'; manifest-src 'self'
```

`style-src` allows `'unsafe-inline'` because Emotion writes `<style>` tags (and MUI sometimes writes style attributes) at build and hydration time. Script policy does not allow `'unsafe-inline'` or `'unsafe-eval'`. Next.js still emits inline bootstrap scripts in the static HTML, so the post-build step hashes each one. Hashes are per file, because each page’s inline scripts differ.

`frame-ancestors` cannot be set from a meta tag on GitHub Pages. `public/frame-buster.js` is loaded from this origin and runs `if (top !== self) top.location = self.location`.

The document also sets `no-referrer` and `noindex,nofollow`. The portfolio does not link here. This repo has no `robots.txt`; a new site-root file would apply to the whole portfolio, so none was added.

Counts are rendered as React text. The app does not assign `innerHTML` or `dangerouslySetInnerHTML`.

## GitHub Pages

`.github/workflows/pages.yml` builds the existing portfolio the same way as before, builds this export, and uploads one artifact: portfolio files at the site root, and this app under `/dglive-stats/`.

The Pages source has to be **Settings > Pages > Source: GitHub Actions**. Deploying from a branch would ignore this workflow’s artifact.

The previous portfolio-only workflow (`.github/workflows/deploy.yml`) no longer runs on push. Leaving it on `push` would publish a site that does not contain `/dglive-stats/` and would replace the combined deploy.
