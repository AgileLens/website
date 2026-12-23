# Agile Lens — Production Website

The official website for [Agile Lens](https://agilelens.com), an XR studio crafting immersive experiences for pre-construction visualization and live entertainment. Built with Next.js and deployed on Vercel.

**Live site:** [agilelens.com](https://agilelens.com)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, static export) |
| UI | React 19, TypeScript |
| Styling | Tailwind CSS v4 |
| Deployment | Vercel |

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Homepage (hero, products, testimonials, about)
│   ├── portfolio/
│   │   ├── page.tsx          # Portfolio grid with category filtering
│   │   └── [slug]/page.tsx   # Individual project detail pages
│   ├── team/page.tsx         # Team roster
│   ├── contact/page.tsx      # Contact form / info
│   └── layout.tsx            # Root layout (nav, footer, fonts)
├── components/
│   ├── Navigation.tsx        # Top nav
│   ├── Footer.tsx            # Site footer
│   └── ImageGallery.tsx      # Reusable image carousel
└── data/
    └── projects.ts           # Portfolio project data (typed, slug-indexed)

public/
├── logos/                    # Client logo images (Disney, CBS, Kennedy Center…)
├── portfolio/                # Project hero images
├── products/                 # Product card images
└── team/                     # Team member photos

portfolio_data.csv            # Source data for portfolio projects
```

---

## Pages

| Route | Description |
|---|---|
| `/` | Homepage — scroll-driven hero panels, client marquee, product cards, testimonials, about |
| `/portfolio` | Full project grid, filterable by category (Architecture / Entertainment) |
| `/portfolio/[slug]` | Individual project page with image carousel, video, credits, and press |
| `/team` | Team bios and headshots |
| `/contact` | Contact information and inquiry form |
| `/saved-lab` | Saved Lab YouTube information (local review draft) |
| `/saved-lab/privacy` | Saved Lab privacy notice (local review draft) |
| `/saved-lab/terms` | Saved Lab terms (local review draft) |

### Saved Lab review draft

The Saved Lab routes are static informational pages under `src/app/saved-lab/`.
They use the existing site theme, navigation and footer and contain no account
connection flow, saved research records or credentials. Copy is based on the
2026-11-03 Saved Lab OAuth pages draft in the canonical knowledge base.

Keep this draft local until Alex approves the policy wording and publication.
Pushing a branch can create a public Vercel preview. Google OAuth production
configuration must wait for the approved pages and data-handling review.

Local review:

```bash
npm ci --ignore-scripts --cache .npm-cache.local
npm run build
npm exec -- eslint --no-config-lookup --config node_modules/eslint-config-next/dist/core-web-vitals.js src/app/saved-lab
npm run dev -- --hostname 127.0.0.1 --port 3217
```

Open `http://127.0.0.1:3217/saved-lab` and follow the Privacy and Terms links.
The scoped lint command uses the installed Next.js rules because this repository
does not currently contain an ESLint flat configuration.
`next dev` can update the generated `next-env.d.ts`; exclude that generated
change from the content commit.

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Install & Run

```bash
npm install
npm run dev        # starts dev server at http://localhost:3000
```

### Build

```bash
npm test           # offline content and component tests (Node 26)
npm run build      # static export to /out
npm run start      # preview the production build locally
```

Production builds use webpack so PostCSS can run in a sandbox that denies local socket binding.

Because `output: 'export'` is set in `next.config.ts`, the build produces a fully static site in `/out` — no server runtime required.

---

## Things to Try

1. **Run `npm install && npm run dev` and open `http://localhost:3000`** — the Agile Lens homepage loads with hero, services, portfolio preview, and team sections; no credentials needed.
2. **Navigate to `/portfolio`** — real client projects organized by category (Architecture, Entertainment, Marketing, R&D) with filterable tabs.
3. **Open `src/` and edit the hero headline copy in the home page component** — Next.js HMR reflects the change instantly in the browser without a full reload.
4. **Run `npm run build`** — Next.js produces a fully static export in `/out`; run `npm start` to preview clean URLs and root-relative assets.
5. **Push to `main`** — Vercel auto-deploys; check [agilelens.com](https://agilelens.com) within ~90 seconds to see the live update.

## Deployment

The site deploys automatically to **Vercel** on every push to `main`. No manual steps needed.

- Preview URL: [website-ivory-omega-78.vercel.app](https://website-ivory-omega-78.vercel.app)
- Production URL: [agilelens.com](https://agilelens.com)

---

## Adding Portfolio Projects

Project data lives in `src/data/projects.ts` and is mirrored by `portfolio_data.csv` (used as a source of truth for bulk edits).

To add a new project:

1. Add a row to `portfolio_data.csv` with the project fields.
2. Update the `projects` array in `src/data/projects.ts`.
3. Drop a hero image into `public/portfolio/` and add it to the `imageMap` at the top of `projects.ts`.
4. If the project has multiple gallery images, add them to the `images` array on the project entry.

---

## Images and video

Add originals to `public/` as before. `scripts/optimize-media.mjs` runs before
`dev`, `build` and `test` and writes resized WebP copies to `public/_media/`
(not committed; originals are never changed). Components show images with
`SmartImage`, which picks the right size.

For an animated GIF over 1 MB, commit an MP4 with the same name beside it. The
site plays the video instead, and a test fails without it:

```bash
ffmpeg -i 02.gif -an -c:v libx264 -crf 26 -pix_fmt yuv420p \
  -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -movflags +faststart 02.mp4
```

If the GIF has transparency, lay it over the page color (`#101011`) first, or
the video will show white there.

## Search

The header search (also `/` or Ctrl/Cmd+K) and the portfolio search box share
`src/lib/search.ts`. Spelling variants and alternate names ("theatre",
"Vision Pro", "motion capture") are listed in `ALIASES` there. Projects,
products and team members are indexed automatically; standalone pages are
listed in `src/lib/site-index.ts`.

---

## Sister Companies

Agile Lens is part of a family of design and performance consulting firms:

- [Fisher Dachs Associates](https://www.fisherdachs.com) — Theater planning & design
- [Fisher Marantz Stone](https://www.fmsp.com) — Architectural lighting design
- [Alex Coulombe Presents](https://www.alexcoulombepresents.com) — XR performance & immersive experiences

---

## License

Proprietary — © Agile Lens. All rights reserved.
