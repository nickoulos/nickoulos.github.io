# Nikos Koulos — desktop portfolio

A personal portfolio you explore like a **Windows-95 desktop inside an old CRT
monitor**: double-click icons to open windows, drag them around, find hidden
secrets. The "My Work" folder is generated from my public GitHub repos at build
time. Inspired by the spirit of [awge.com](https://awge.com).

Built with Next.js 15 (static export) · React 19 · TypeScript · Tailwind 4.
Deploys to **https://nickoulos.github.io** via GitHub Pages.

## Develop

```bash
npm install
npm run gen      # fetch my GitHub repos -> app/content/projects.ts
npm run dev      # http://localhost:3000
npm run test     # Vitest unit tests (window manager, secrets, idle)
```

## Build (static export)

```bash
npm run build    # runs `gen` first (prebuild), then exports static site to ./out
```

The `./out` directory is a fully static site — no server required.

## "My Work" content

`scripts/fetch-repos.mjs` fetches my public repos from the GitHub API and writes
`app/content/projects.ts`. To change what shows up:

- Edit the `CURATED` array (which repos, in what order).
- Edit `OVERRIDES` for friendlier titles/blurbs.
- Re-run `npm run gen` (or just `npm run build`, which runs it automatically).

## Other content

- `app/content/about.ts` — the About.txt bio.
- `app/apps/MailWindow.tsx` — the Contact links (email / LinkedIn / GitHub).
- `app/os/CrtFrame.tsx` — the monitor brand label ("KOULOS·OS").
- `public/cursors/` — optional `pointer.png` / `busy.png` pixel cursors (the CSS
  falls back to the default cursor without them).

## Deploy to GitHub Pages

This repo deploys automatically on every push to `main` via
`.github/workflows/deploy.yml` (build → static export → upload → deploy).

**One-time setup in the GitHub repo:** Settings → Pages → "Build and deployment"
→ Source = **GitHub Actions**. After that, every push to `main` rebuilds and
publishes to https://nickoulos.github.io.

Since this is a user site (`nickoulos.github.io`) served from the root, no
`basePath` is needed. The workflow runs the GitHub fetch on each deploy, so the
project list stays current automatically.
