# AGENTS.md

A guide for coding agents (and humans) maintaining
[tomralexander.com](https://tomralexander.com).

The whole site is driven by one Astro page and a small set of Markdown files.
Most changes land as a single file edit plus a PR.

## Project structure

```
public/
├── favicon.svg                # inline SVG favicon
├── robots.txt
└── images/
    ├── tom.jpg                # hero portrait
    └── projects/              # project icons/screenshots
src/
├── components/Icon.astro      # inline SVG icon set (github, external, etc.)
├── content/
│   ├── config.ts              # Zod schema for the `projects` collection
│   └── projects/              # ONE Markdown file per project
├── layouts/Base.astro         # <html>, <head>, meta, fonts, JSON-LD
├── pages/index.astro          # the single page: hero -> about -> projects ->
│                              #   education -> elsewhere -> footer
└── styles/global.css          # design tokens: colors, spacing, fonts
astro.config.mjs               # site: 'https://tomralexander.com'
vercel.json                    # framework: astro, long-cache headers
```

- **Design tokens** live in `src/styles/global.css` as CSS custom properties.
  Light mode is the default; dark mode is applied automatically under
  `@media (prefers-color-scheme: dark)`. Add a token there before hard-coding
  a color anywhere else.
- **Component styles** are scoped `<style>` blocks inside `src/pages/index.astro`.
- Responsive design targets down to **390px** (iPhone 14 width).

## Run locally

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # must pass before every PR -> dist/
npm run preview      # preview the build locally
```

Node 18+ required. Always finish a change with `npm run build` — it type-checks
the content collection and catches almost everything.

## Add or edit a project

Projects are one Markdown file per project in `src/content/projects/`. Pick a
filename that becomes the slug, e.g. `src/content/projects/my-new-thing.md`.

### Frontmatter

The Zod schema is in [`src/content/config.ts`](src/content/config.ts). All
fields:

```yaml
---
title: "My New Thing"                  # required
tagline: "One short sentence."         # required, ~10 words
description: "2–4 sentence summary."   # required, shown on highlight cards
url: "https://example.com"             # optional, public live URL
repo: "https://github.com/user/repo"   # optional, public source URL
tech: ["TypeScript", "Vite"]           # optional, rendered as pill chips
icon: "/images/projects/my-thing.png"  # optional, square asset in /public
highlight: true                         # true = large highlighted card
order: 15                               # lower = earlier
---

Body copy (Markdown) goes here. Shown nowhere on the site today,
but kept for future longer-form project pages.
```

- Set `highlight: true` for projects you want featured in the large grid. Set
  it to `false` for the muted secondary row.
- `order` controls sort within each grid (ascending). Suggested spacing: 10,
  20, 30… so new entries slot in without renumbering.
- `url` / `repo` are both optional. Omit a link rather than linking to a
  private or dead URL. If the repo is private, say so with a `<!-- TODO -->`
  comment in the Markdown body so a human can fix it later.

### Icons and images

- Put icons under `public/images/projects/`. Prefer PNG for product icons and
  JPG for photographs. Square, ≥128px, keep them small (< 50 KB).
- Everything under `public/images/` is served with a long-lived immutable
  cache (see `vercel.json`); use a new filename if you replace an asset.

### Edit the hero, bio, or quote

They live inline in [`src/pages/index.astro`](src/pages/index.astro). Search
for `hero__title`, `About`, `quote`, `Education`, or `Elsewhere` to jump to
the right block.

## Deploy

### Vercel (production)

The repo is connected to a Vercel project that auto-deploys:

- Framework preset: **Astro** (matches `vercel.json`)
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`
- Node version: 20 or 22

Every push to `main` ships to production. Every PR gets a preview URL in a
Vercel comment.

If you need to set up Vercel from scratch:

1. Import the GitHub repo at [vercel.com/new](https://vercel.com/new).
2. Confirm the framework is detected as **Astro** (if not, pick it manually).
3. Deploy. Nothing else needs changing — `vercel.json` provides the headers.

### Point `tomralexander.com` from Hostinger to Vercel

The current site is a Hostinger / Zyro builder site. To cut the custom domain
over without downtime:

1. In Vercel, under the project's **Settings → Domains**, add
   `tomralexander.com` and `www.tomralexander.com`. Vercel will show the
   required DNS records (typically an `A` record to `76.76.21.21` for the
   apex, and a `CNAME` to `cname.vercel-dns.com` for `www`). Exact values
   come from Vercel — follow those, not these.
2. Log in to Hostinger → **Domains → tomralexander.com → DNS / Nameservers**.
3. Either:
   - Keep Hostinger nameservers and edit DNS records directly: remove the
     existing `A` / `CNAME` records that point at Zyro, add the Vercel
     records from step 1. Lower the TTL (e.g. to 300) a few hours ahead if
     you want a faster cutover.
   - Or switch the nameservers to Vercel's (shown in the Vercel UI) and let
     Vercel manage DNS entirely.
4. Wait for DNS to propagate (usually minutes, up to ~24h). Vercel will
   automatically provision a Let's Encrypt certificate once the records
   resolve.
5. Verify: `curl -I https://tomralexander.com` should return a `200` with a
   Vercel `server:` or `x-vercel-id:` header, and the site should render.
6. Once verified, you can decommission the Hostinger / Zyro site (keep the
   domain registration).

## Content changes without code

Two common content-only PRs:

- **Edit a project**: change one file under `src/content/projects/`.
- **Add a highlight**: set `highlight: true` on an existing project, or add
  a new Markdown file.

Run `npm run build` to validate the schema, open a PR, let the Vercel
preview render, merge.

## Conventions

- Branch names: `cursor/<short-description>-<suffix>` (the cloud agent
  creates these automatically).
- One logical change per commit, descriptive commit messages.
- Do **not** add tracking, analytics, or third-party embeds without the
  owner asking for them. The site should stay fast and private.
- Do **not** add a LinkedIn link unless the URL is explicitly confirmed by
  Tom — the previous builder site showed one, but the URL could not be
  verified when this site was rebuilt.
- Do **not** inline large base64 images in CSS/HTML. Put assets in
  `public/images/` so they get the long-cache headers from `vercel.json`.
