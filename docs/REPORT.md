# Holywings Recreated — Research, Audit & Verification Report

Date: 30 Dec 2026 · Target: `https://www.holywings.com` (homepage, captured 29 Dec 2026) · Deliverable: an
independent creative recreation at `http://localhost:3610` (production build).

## 1. Source material

This project is the **creative sibling** of [`holywings-clone`](https://github.com/bryandaniel1304/holywings-clone).
It reuses that project's evidence and local snapshot, not the live site:

- Live captures (desktop 1440×900, mobile 390×844), DOM/CSS dumps and scoped CSS in
  `holywings-clone/docs/research/holywings/`.
- Public API snapshots (`outlets_brands.json`, `whats_ons_events_hot.json`, `artist.json`,
  `article_category_1.json`) → `src/data/holywings.json` (24 brands, 5 events, 6 artists, 2 articles, 14
  outlets) and the 96 assets under `public/sites/holywings/` (34 MB).
- Copy that states brand facts (positioning line, app paragraph, four app benefits, address, socials, mail,
  store links) comes from the captured UI; interpretative copy (chapter names, captions, "Shall we?", etc.)
  was written for this concept.
- Fonts: Noto Sans weights copied with the brand assets; Instrument Serif Italic (SIL OFL 1.1) copied from
  the `tiktok-recreate` project with its license.

No request is made to Holywings at runtime. External links open the official site in a new tab.

## 2. Design process (two passes)

1. **Plan** — `ui-ux-pro-max` design-system query for "nightlife entertainment venue daylife editorial dark
   gold immersive" produced a generic brutalist pink/white direction that did not fit; only the dial
   signals (bold variance, complex motion) were kept. The art direction was then set by hand from the
   brand's own ingredients: **"One address, two lives"** — a daylife/nightlife mood switch that relights a
   magazine-style issue, anchored by a WebGL gold halo.
2. **Build** with Next.js 16 + R3F + Motion + hand-written CSS, iterating on rendered screenshots at
   1440×900 and 390×844 in both moods, then an `impeccable`-style craft-floor pass (contrast, focus, touch
   sizes, reduced motion, copy, states).

Full rationale and token tables: [`DESIGN.md`](../DESIGN.md).

## 3. What was built

| Chapter | Components | Highlights |
| --- | --- | --- |
| Chrome | `Chrome.tsx`, `MoodToggle.tsx`, `SmoothAnchors.tsx`, `Providers.tsx` | Fixed header (86 → 68 px glass on scroll), scroll progress, day/night toggle, mobile dialog menu with focus handling, delegated smooth anchors |
| Hero | `Hero.tsx`, `HaloStage.tsx`, `HaloScene.tsx`, `SceneBoundary.tsx` | Real-time gold eclipse: physical torus, eclipse disc, thin orbit, 72 instanced bezel ticks, 900 shader dust motes, procedural Lightformer environment, pointer/scroll reaction, mood colour lerp, pause offscreen, CSS fallback, line-mask headline |
| Manifesto | `Manifesto.tsx`, `Ticker.tsx` | Brand statement with serif/sans mix, four facts, day/night ruler, tilted gold marquee |
| Brands | `BrandIndex.tsx` | 7 filter pills with live counts, scrollable index with hover/focus preview, animated stage card with autoplaying brand clips, serif rank, wrapping arrows, official Deep-links, honest OTHERS empty state, mobile chip selector |
| Events | `Events.tsx` | Hover-driven poster swap, uncropped square flyers with captions, mobile snap rail |
| Artists | `Artists.tsx` | Staggered 12-col poster mosaic with colour-on-hover portraits + gold pull-quote card |
| App | `AppPromo.tsx` | Always-dark room, phone with rotating orbit and floating benefit chips, 4 benefit icons, store badges |
| Concierge | `Concierge.tsx` | Gold room at night / ink room by day with inverted card; searchable picker (14 outlets), native date input, summary modal, focus return, official hand-off |
| Dispatch | `Dispatch.tsx` | Two editorial news cards with flyer crops faded into the page |
| Footer | `Footer.tsx` | Giant slogan, four-column directory, disclaimer, gold legal bar, back-to-top |

## 4. Craft-floor audit & fixes

Each item was found in a rendered screenshot, measurement or interaction test and fixed before the final run:

1. **Hero content bled to the viewport edge.** `.hero-inner { width: 100% }` overrode `.shell`, putting the
   headline at x = 0 instead of x = 60. Removed the width override; the headline now starts on the shell
   grid (x 60 at 1440, x 16 at 390).
2. **Halo read olive-green instead of gold.** Teal point light and a teal Lightformer dominated the
   reflections. Replaced with warm champagne key/fill lights and moved the remaining teal hint into the
   sand background only. Ring now reads as brand gold in both moods.
3. **Mobile page was 12,190 px tall and then blew out to 665 px wide.** Five full-width square event cards
   made the page unnecessarily long; converting them to a snap rail with a peeking next card caused a grid
   min-content blow-out (`ev-cards` computed width 665) because the rail sat in an implicit `1fr` column.
   Fixed with `grid-template-columns: minmax(0, 1fr)`, `min-width: 0` and an explicit
   `width: calc(100% + 32px)` bleed. Result: page 10,231 px, `scrollWidth === 390`, next flyer peeks.
4. **News flyers contain their own headline strips.** The thumbnails include baked-in text bands on white.
   Cropped with `object-fit: cover; object-position: top; scale(1.3)` and blended the last 24% into the
   page background with a gradient overlay, so the card's real title is the only title.
5. **Hydration error under reduced motion (React #418).** `useReducedMotion()` was used to choose different
   `initial` props and to skip mounting `<video>` during SSR, so server markup differed from a
   reduced-motion client. Solved by wrapping the app in `<MotionConfig reducedMotion="user">`, keeping
   motion props identical on server and client, and gating only the brand video with a hydration-safe
   `useReducedMotionSafe()` store. Reduced-motion context is now error-free (7/7 checks).
6. **Smooth scrolling fought automated scrolling.** `html { scroll-behavior: smooth }` made Playwright's
   scroll-into-view animate; as rows slid under a stationary pointer, hover/click targets changed (hover on
   W Superclub landed on Ambyar Super Club, the empty-state button restored a different brand, a mobile
   chip click was missed). Moved smooth scrolling into a delegated click handler (`SmoothAnchors`, with
   header offset and reduced-motion fallback) and left CSS scrolling instant. Rows now preview on
   `mousemove` instead of `mouseenter`, so a stationary pointer cannot hijack selection when the list
   re-renders after clearing a filter.
7. **Outlet city field polluted by brand names.** Three outlet records store "HELENS NIGHT MART" in `city`.
   `cleanCity()` in `data.ts` derives the city from the outlet name when the value looks like a brand
   (TEGAL, SOLO, MALANG); asserted in the E2E suite ("no brand names in city field").
8. **Disabled Concierge button looked muddy on gold.** Replaced the 55%-opacity fill with a transparent,
   hairline-bordered state using muted ink; reduced the "table" watermark opacity from 0.85 to 0.6 so the
   numbered steps stay clean.
9. **Contrast shortfalls.** Night `--faint` was 4.01:1 and day `--faint` 2.73:1 on `--bg-2`. Tokens changed
   to `#8f8676` (5.08:1) and `#635745` (~4.7:1). Verified palette:

   | Pair | Ratio |
   | --- | --- |
   | Night text / bg | 17.7 |
   | Night muted / bg | 7.5 |
   | Night faint / bg-2 | 5.1 |
   | Night accent / bg | 13.1 |
   | Day text / bg | 14.7 |
   | Day muted / bg | 5.6 |
   | Day accent / bg | 5.4 |
   | Day accent on gold card/paper | 6.0 |
   | Ink on gold | 12.2 |

10. **Touch & chrome details.** Burger 44 px, mood toggle 42 px with 38×34 buttons on touch widths, chips
    40 px; brand sub-line hides below 380 px so the header never collides; caret colour, scrollbar colours
    and focus rings themed from tokens.

## 5. Verification

### Build
`npm run check` → ESLint clean, `tsc --noEmit` clean, `next build` clean (static prerender of `/`).

### Interaction suite — `103 / 103` (`docs/e2e-results.json`)

- **Desktop 1440×900 (66/66):** title/meta, night default, WebGL canvas mounted, header transparent → glass
  + 68 px + progress bar, hero copy and anchors, ticker animation, day switch (attribute, storage, copy,
  palette, aria, crest inversion), reload persistence, back to night, ruler switch both ways, brand tab
  counts `24/13/4/1/5/1/0`, 24 rows, default Helen's `01 / 24`, autoplaying muted loop video, official
  links + new tab, hover row → stage swap + video swap, next/prev, wrap, card click opens official brand
  page in a new tab, NIGHTCLUB 4 rows, OTHERS empty state + restore, events 5 rows, hover swaps poster,
  official links, popup URL, poster link, 6 artist posters + hrefs + hover states, app 4 benefits + store
  badges, concierge night palette, picker opens with 14 cleaned options + focused search + filtering +
  empty state + selection, date formatting, enabled submit, summary modal contents + demo notice +
  official hand-off + scroll lock, Escape closes and restores focus, panel Escape, Edit details, day mode
  flips concierge while app keeps ink palette, news cards + fade, footer slogan/legal bar/disclaimer/no
  overflow, back-to-top, ≥ 30 outbound links all `_blank` + `noopener`, zero console errors, zero failed
  local requests.
- **Mobile 390×844 (30/30):** burger visible / desktop chrome hidden, canvas mounted, hero geometry
  (16 px inset, 358 px title and stacked buttons), drawer dialog + scroll lock + six chapters + focus into
  menu + mood toggle in drawer + chapter link closes menu, scrolls to Brands, returns focus to burger,
  brand stage and card width, DINING filter chips, chip switch to Maria, arrow wrap, stacked full-width
  buttons, events snap rail with 5 official cards and last-card scroll, no page overflow, artist wall
  2 columns with 22 px stagger and full-width note, app phone/benefits/badges, concierge panel and modal
  within viewport, search + pick + date + summary modal, close, news stack, footer stacking and slogan fit,
  link hygiene, zero console errors, zero failed local requests.
- **Reduced motion 1280×800 (7/7):** ticker animation `none`, hero headline settled without transform,
  app float/orbit animations off, brand videos not mounted, row switching still works, no errors or failed
  requests.

### Layout measurements (final production build)

| Anchor (document y) | Desktop 1440 | Mobile 390 |
| --- | --- | --- |
| Document height | 9,636 | 10,231 |
| `#manifesto` | 977 | 921 |
| `#brands` | 1,900 | 1,952 |
| `#events` | 3,225 | 3,321 |
| `#artists` | 4,456 | 4,131 |
| `#app` | 5,996 | 5,613 |
| `#concierge` | 7,020 | 6,763 |
| `#news` | 7,795 | 7,780 |
| `footer` | 8,928 | 8,980 |
| Horizontal overflow | none (`scrollWidth 1440`) | none (`scrollWidth 390`, `innerWidth 390`) |

### Performance notes

- Static prerender; only the hero scene, header, ticker and interactive chapters hydrate.
- Halo: `dpr [1, 1.75]`, 900 points, 72 instanced ticks, `Environment resolution 128`, `frameloop="never"`
  while the hero is out of view, no post-processing pass, no network HDRs.
- Brand videos: only the active brand's clip is mounted (1 video element), muted, `playsInline`,
  `preload="metadata"`, removed entirely under reduced motion. Total local media is 96 files / 34 MB, with
  photography sized for card resolution.

## 6. Known gaps

- Homepage only; sub-pages, menus and real reservations stay on `holywings.com` (new tab).
- Concierge is a local demo with a 14-outlet static snapshot: no availability, pricing, party size or
  backend. The modal states this and links to the official desk.
- Outlets are listed in snapshot order (no geolocation or distance sort); one "Nearby" concept from the
  live site is intentionally omitted rather than faked.
- All content is frozen at 29 Dec 2026 (events, news, artists, brand clips, version 3.2.0).
- Copy for chapter titles and captions is interpretative; brand facts are quoted from the snapshot.
- Verified in Chrome at 1440×900, 390×844 and 1280×800 (reduced motion). Intermediate widths and other
  browsers rely on the documented breakpoints but were not exhaustively tested.

## 7. Reproduce

```bash
npm install
npm run check
npm run build && npm start -- -p 3610
# with playwright resolvable (NODE_PATH=…) and the server running:
HW_BASE=http://localhost:3610 npm run e2e      # 103 checks → docs/e2e-results.json
HW_BASE=http://localhost:3610 npm run capture  # 35 screenshots → docs/screens/
```
