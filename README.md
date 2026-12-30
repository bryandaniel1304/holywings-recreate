# Holywings — Never Stop Flying · recreated

[![CI](https://github.com/bryandaniel1304/holywings-recreate/actions/workflows/ci.yml/badge.svg)](https://github.com/bryandaniel1304/holywings-recreate/actions/workflows/ci.yml)

An editorial, daylife/nightlife **reimagining of the Holywings homepage** — not another pixel copy.
One address, two lives: a single gold **Daylife ↔ Nightlife** switch relights the whole issue, while a WebGL
golden eclipse, a magazine-style chapter structure, a type-driven brand index, a live poster wall and a
working demo concierge turn the brand's own ingredients (black + `#ffc90d` gold, Noto Sans ExtraBold,
"Never Stop Flying", 24 brands, stages, tables and the app) into a distinct piece of design.

The evidence-first clone lives separately at [`holywings-clone`](https://github.com/bryandaniel1304/holywings-clone);
this repository is the creative sibling.

> **Fan-made concept demo.** Not affiliated with, sponsored by, or endorsed by Holywings or HW Group
> Indonesia. No official APIs are called at runtime, nothing is bookable or payable, and every outbound
> link opens the official site in a new tab. All trademarks, logos, photography, video and copy belong to
> their respective owners. See [Credits & disclaimer](#credits--disclaimer).

## Preview (running now)

| What | URL |
| --- | --- |
| Recreated site (production build, `next start`) | **http://localhost:3610** |

## The idea in one breath

| Chapter | What happens |
| --- | --- |
| **Hero** | A polished gold halo around a black eclipse — real-time WebGL (R3F/Three) with 900 dust motes and a bezel of 72 turning ticks. It reacts to pointer and scroll, and changes metal + light with the mood. |
| **Daylife ↔ Nightlife** | One switch in the chrome (and a two-stop "ruler" in Chapter 01) flips `<html data-mood>`. Night: warm obsidian + brand gold. Day: sun-bleached sand + ink type + deep bronze. The WebGL scene, copy, glass header, concierge room and cards all cross-fade together. Persisted in `localStorage`. |
| **01 The Address** | The brand's own position ("Not your average lifestyle company") set as editorial display typography, with facts from the dataset and a day/night dial. |
| **02 The Lineup** | 24 brands as a typographic index + live stage: category pills with counts, hover-to-preview rows, an animated card that plays the brand's `.webm` clip, big serif rank, tagline, cities and official links. Mobile becomes a stage + chip selector. |
| **03 What's On** | Five event flyers as a calendar list; hovering a row swaps the square poster and pulls its data. Mobile becomes a snap-scrolling poster rail. |
| **04 Residents** | Six artists as a staggered poster wall with grayscale-to-colour portraits and a gold typographic note card. |
| **05 Backstage Pass** | The app chapter: an always-dark "backstage" room with the phone render, orbit ring, floating benefit chips, the four real benefit icons and store badges. |
| **06 Concierge** | Gold room at night / ink room by day, with an inverted card. Pick from 14 outlets (searchable, cleaned city names), choose a date, get a summary modal and a hand-off to `holywings.com/brands/reserve`. Demo only — stated in the UI. |
| **07 The Dispatch** | Two newsroom stories as asymmetric editorial cards with flyer crops blended into the page. |
| **Footer** | Giant "NEVER STOP FLYING.", four-column directory, disclaimer, gold legal bar, back-to-top. |

Plus: fixed glass header with scroll progress, full-screen mobile menu with focus handling and scroll lock,
a tilted gold ticker, film grain, custom selection/focus/scrollbar treatment, and an image-led booking flow.

## Stack

- **Next.js 16.4.6** (App Router, static prerender) · **React 19.3.1** · **TypeScript strict**
- **Three.js 0.188 + @react-three/fiber 9 + drei 10** for the hero halo (procedural environment, no HDR downloads)
- **Motion 15** for reveals and panel/modal transitions, wrapped in `MotionConfig reducedMotion="user"`
- **lucide-react** icons + two authored SVG marks (four-point star, crest asset)
- Hand-written CSS (`src/app/globals.css`, mobile-first with 1023/1119/1279 breakpoints) — no Tailwind
- Self-hosted **Noto Sans** (6 weights) + **Instrument Serif Italic** (SIL OFL, license in `public/fonts/`)
- Dataset `src/data/holywings.json`: 24 brands, 5 events, 6 artists, 2 articles, 14 outlets — built from the
  public API snapshots captured for the clone; **zero runtime calls to Holywings**

## Run it

Requirements: Node 22+, npm.

```bash
npm install
npm run dev -- -p 3610            # http://localhost:3610
# or production
npm run check                     # lint + typecheck + build
npm start -- -p 3610
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Next dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` · `npm run typecheck` · `npm run check` | ESLint · `tsc --noEmit` · all three + build (CI) |
| `npm run e2e` | Interaction suite (`scripts/e2e.cjs`) — needs `playwright` resolvable |
| `npm run capture` | Writes `docs/screens/*.png` (`scripts/capture.cjs`) |

Playwright is intentionally not a project dependency. Point `NODE_PATH` at an install (or install it
globally) and optionally set `CHROME_PATH`:

```bash
NODE_PATH="$HOME/.claude/skills/playwright-skill/node_modules" npm run e2e
NODE_PATH="$HOME/.claude/skills/playwright-skill/node_modules" npm run capture
```

`scripts/e2e.cjs` stubs external navigation at the browser-context level (URLs are still asserted), so the
suite never depends on the network. Results are written to `docs/e2e-results.json`.

## Verification at a glance

- `npm run check` — clean (ESLint, `tsc --noEmit`, static build of `/`).
- **`103 / 103` interaction checks** (`docs/e2e-results.json`):
  - **Desktop 1440×900 — 66/66**: header scroll glass + progress, mood day/night + persistence + ruler,
    ticker, brand tabs/counts/empty state/video autoplay/hover preview/arrow wrap/new-tab card click,
    events hover poster + links, artist hover, app badges, concierge picker/search/cleaned cities/date/
    modal/Escape/focus return/demo hand-off, day-mode inversion of concierge while app stays dark, news
    cards and crop, footer slogans/legal/back-to-top, link hygiene, zero console errors or failed requests.
  - **Mobile 390×844 — 30/30**: drawer dialog + focus + scroll lock + mood toggle + anchor navigation,
    chips + stage + arrow wrap, event snap rail, staggered poster wall, app, concierge panel and modal
    within viewport, footer stacking, **no horizontal overflow**.
  - **Reduced motion — 7/7**: ticker stopped, hero heading settled, app loops off, brand videos not
    mounted, interactions still work, no hydration or console errors.
- 35 final screenshots in `docs/screens/` (desktop + mobile, night + day, key states).

Design rationale in [`DESIGN.md`](DESIGN.md); measurements, fixes and gaps in [`docs/REPORT.md`](docs/REPORT.md).

## Source map

```
src/
  app/
    layout.tsx            Metadata, font preloads, pre-paint mood script, Providers + SmoothAnchors
    page.tsx              Chapter order
    globals.css           Tokens (night/day) + every chapter, state and media query (~4.9k lines)
    icon.png              Favicon
  components/
    Chrome.tsx            Fixed header, scroll progress, mobile menu (focus trap-lite, Esc)
    MoodToggle.tsx        Accessible day/night switch (sm / lg variants)
    Hero.tsx  Ticker.tsx  Manifesto.tsx
    HaloStage.tsx  HaloScene.tsx  SceneBoundary.tsx   Dynamic WebGL hero + CSS fallback
    BrandIndex.tsx  Events.tsx  Artists.tsx  AppPromo.tsx  Concierge.tsx  Dispatch.tsx  Footer.tsx
    Providers.tsx  SmoothAnchors.tsx  ui.tsx
  lib/
    data.ts               Typed dataset, outlet-city cleaning, date helpers, official URLs
    mood.ts               useSyncExternalStore mood store synced with <html data-mood>
    useReducedMotionSafe.ts  Hydration-safe reduced-motion hook for behaviour (video autoplay)
    scroll.ts  cn.ts
  data/holywings.json     Snapshot dataset
public/
  sites/holywings/        96 brand assets (webp/svg/webm) + jpg/png, 34 MB
  fonts/                  NotoSans-*.ttf (6 weights), InstrumentSerif-Italic.woff2 + OFL license
scripts/
  e2e.cjs                103-check Playwright suite (desktop / mobile / reduced motion)
  capture.cjs            Final screenshot capture
docs/
  screens/               35 captures
  e2e-results.json       Latest run
  REPORT.md              Method, audit notes, fixes, gaps
  SOURCES.md             Evidence & licensing
```

## Mood system

`data-mood` lives on `<html>`, defaulting to `night`. An inline script in `layout.tsx` applies a stored
choice before first paint; `src/lib/mood.ts` exposes the value via `useSyncExternalStore` and writes
`localStorage` + `<meta name="theme-color">` on change. Every color in the page is a CSS variable scoped on
`:root`/`[data-mood="night"]` and `[data-mood="day"]`; the WebGL scene receives `mood` as a prop and lerps
its gold, dust, disk and light colors every frame. The App chapter deliberately keeps its own ink palette
in both moods, and the Concierge chapter inverts (gold room + ink card at night, ink room + gold card by
day).

## Honest gaps

- **Homepage only.** Sub-pages, login, menus and the real reservation flow are not rebuilt; they open the
  official site in new tabs.
- **Concierge is a demo.** Data comes from a 14-outlet static snapshot; search is client-side substring
  matching; no availability, pricing, party size or submission. The modal says so explicitly.
- **No "near me" sort.** Outlets appear in snapshot order; one outlet's `city` field in the source API held
  a brand name ("HELENS NIGHT MART"), so the clone derives the real city from the outlet name.
- **Static content.** Events (all dated 29 Dec 2026 in the snapshot), news, artists, brands and videos are
  frozen at capture time; nothing polls or updates.
- **Copy is interpretative.** Section names and captions (e.g. "Shall we?", "Backstage pass", chapter
  labels) are written for this concept. Brand facts — names, taglines, city lines, app benefits, address,
  phone/email/socials, app copy and legal links — come from the snapshot/UI.
- **Tested viewports:** 1440×900 and 390×844 in Chrome plus a 1280×800 reduced-motion pass. The CSS targets
  1023/1119/1279 breakpoints and small-phone tweaks at 380 px, but not every intermediate width or browser
  was regression-tested.
- **WebGL:** the halo is real-time Three.js; on devices without WebGL the `SceneBoundary` swaps in a CSS
  conic-gradient ring, and the page still works with JavaScript-rendered content.
- **Noto Sans files** are the brand's static TTFs copied with the assets; Instrument Serif is SIL OFL 1.1.

## Credits & disclaimer

- Original brand, content and media: **Holywings Group / HW Group Indonesia** — <https://www.holywings.com>.
- All brand names, logos, photographs, videos and copy remain the property of their owners and are used
  here without permission solely as a non-commercial portfolio/educational exercise.
- This is **not** an official Holywings website. Do not deploy it as, or present it as, the official site.
- Fonts: Noto Sans (SIL Open Font License) and Instrument Serif (SIL OFL 1.1 — license text shipped at
  `public/fonts/InstrumentSerif-LICENSE.txt`).
- On request from the rights holder, the demo and copied assets will be removed or replaced.
