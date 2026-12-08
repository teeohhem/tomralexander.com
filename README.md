# tomralexander.com

Tom Alexander's personal website. Static site built with [Astro](https://astro.build),
deployed on [Vercel](https://vercel.com) at [tomralexander.com](https://tomralexander.com).

## Stack

- **Astro 5** — static site generator, a single `src/pages/index.astro`
- **Content collections** — one Markdown file per project in `src/content/projects/`,
  validated by a Zod schema in `src/content/config.ts`
- **Vanilla CSS** — custom properties, light + dark via `prefers-color-scheme`,
  responsive down to 390px
- **Fonts** — Inter (UI) and DM Serif Display (headings), loaded from Google Fonts
- **Hosting** — Vercel static deployment, long-cache headers for `/images/*` and `/_astro/*`
  (see [`vercel.json`](vercel.json))

## Run locally

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # production build -> dist/
npm run preview      # preview the production build
```

Node 18+ is required (Astro 5). Node 22 is used in CI.

## Repository layout

```
.
├── public/                 # static assets copied as-is to the site root
│   ├── favicon.svg
│   ├── robots.txt
│   └── images/
│       ├── tom.jpg
│       └── projects/*
├── src/
│   ├── components/Icon.astro
│   ├── content/
│   │   ├── config.ts       # Zod schema for project frontmatter
│   │   └── projects/*.md   # one Markdown file per project
│   ├── layouts/Base.astro  # <head>, meta, fonts, JSON-LD
│   ├── pages/index.astro   # the whole site, one page
│   └── styles/global.css   # design tokens + base styles
├── astro.config.mjs
├── vercel.json             # framework + long-cache image/asset headers
└── tsconfig.json
```

See [`AGENTS.md`](AGENTS.md) for the agent-focused guide: how to add or edit a
project, how deploys work, and how the custom domain is pointed.

## Deploy

Pushing to `main` triggers an automatic Vercel deployment (framework: Astro,
build command `npm run build`, output `dist/`). PRs get preview deployments.
See [`AGENTS.md`](AGENTS.md#deploy) for the full checklist, including the
one-time DNS cutover from Hostinger.

## License

Code in this repo is MIT-licensed. Personal content, the portrait, and project
assets belong to their respective owners.
