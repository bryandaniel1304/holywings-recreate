# Holywings Recreated — Design Direction

## 1. Concept: "One address, two lives"

The live Holywings homepage is a dark, gold, promo-heavy brand index. The clone reproduces that faithfully.
This recreation keeps what makes the brand recognisable — **warm black, brand gold `#ffc90d`, Noto Sans
ExtraBold in uppercase, the crest, "Never Stop Flying", daylife *and* nightlife under one roof** — and
recasts it as a **magazine issue with a thermostat**.

The central device is the mood: a **Daylife ↔ Nightlife** switch that relights the entire page. At night the
issue is warm obsidian and gold, lit by a polished gold halo around a black eclipse. By day the same page
turns to sun-bleached sand, ink type and deep bronze, with the halo becoming a gold sun disc and the
eclipse disc a dark shadow. Nothing is added to the content; the same 24 brands, 5 events, 6 artists, 2
stories and 14 outlets are simply seen in two lights — which is literally what the brand sells.

The halo is the one loud thing. Everything around it is quiet, typeset and disciplined: a single family of
sans display type, a serif italic counter-voice, hairline rules, oversized headings, generous negative space.

**In one line:** a nightlife brand's homepage as a printed issue you can switch from dusk to daylight.

## 2. Visual system

### Colour tokens

| Token | Night (default) | Day | Role |
| --- | --- | --- | --- |
| `--bg` | `#080706` | `#ede4d1` | Warm obsidian / sun-bleached sand |
| `--bg-2` | `#0e0c09` | `#e4d8c0` | Alternating chapter surface |
| `--surface` | `#15120d` | `#f6efe0` | Poster mats, placeholders |
| `--text` | `#f6f0e4` | `#17120b` | Warm ivory / warm ink |
| `--muted` | `#a79d8a` | `#64563f` | Secondary copy (≥ 5:1 both) |
| `--faint` | `#8f8676` | `#635745` | Disclaimers (≥ 4.5:1 both) |
| `--line` / `--line-strong` | ivory 14% / 30% | ink 16% / 36% | Hairlines and frames |
| `--gold` | `#ffc90d` | `#ffc90d` | Brand fill, always |
| `--on-gold` | `#14110c` | `#14110c` | Ink on gold (12.2:1) |
| `--accent` | `#ffc90d` | `#7d5200` | Accent *text* — stays legible on each surface |
| `--bronze` / `--cognac` | `#bb946a` / `#7a4f24` | `#8a5f2a` / `#6b4318` | Metallic secondary |
| `--glass` | `rgba(10,8,6,.72)` | `rgba(243,235,220,.78)` | Scrolled header |

Rules:
- Gold is a **surface and punctuation** colour; when it is used as text on sand the token switches to
  deep bronze (`--accent`) so contrast stays AA. Gold never becomes a gradient text fill.
- The **App chapter is always an ink room** in both moods; the **Concierge inverts** (gold room + ink card
  by night, ink room + gold card by day). Those two fixed chords give the long scroll a rhythm.
- Two fonts of colour beyond the neutrals: bronze (from the brand's event-card divider gradient) and a
  restrained teal glow in the sand hero background. No pink, purple or "AI gradient" accents.

### Typography

| Face | Files | Role |
| --- | --- | --- |
| **Noto Sans** 300–800 | local TTF, `@font-face` family "Noto Sans HW" | Display (800, uppercase, tracking −0.035em, line-height 0.84–0.9) and all UI/body copy |
| **Instrument Serif Italic** | local WOFF2, SIL OFL | Editorial counter-voice: hero note, chapter labels, section asides, ranks, brand count, poster dates, pull-quote card |

- The brand's own typeface carries the declarations; the serif italic carries the whisper. Headlines are
  not decorated with random coloured words — only the terminal full stop turns accent, a small signature.
- Fluid scale via `clamp()`: hero `clamp(3.65rem, 12.2vw, 10.6rem)`, chapter titles `clamp(3rem, 7vw, 6.4rem)`,
  brand index rows `clamp(1.12rem, 1.75vw, 1.72rem)`, body 14–16.5 px with 1.5–1.68 line-height.
- Small caps-style micro labels are reserved for functional labels (category, field labels, store
  buttons), kept at ≥ 10.5 px with wide tracking; everything decorative uses the serif instead of another
  tracked eyebrow.

### Layout

- `--shell`: `min(100% - clamp(32px, 6vw, 96px), 1320px)` → 1320 content at 1440, 358 content at 390.
- Chapters are separated by a **chapter rule**: serif "Chapter 0X" + dash + name on the left, a serif
  aside on the right, a hairline underneath. Seven chapters: Address, Lineup, What's On, Residents,
  Backstage Pass, Concierge, Dispatch.
- Each chapter has one asymmetric split rather than a grid of equal cards:
  - Manifesto: 7.2 / 4.2 statement + facts, a two-stop time ruler.
  - Brands: 0.8 / 1.2 index + stage; inside the stage a portrait card (4:5) and an info column; stage
    count "04 / 24" in serif.
  - Events: 1.06 / 0.94 list + sticky square poster with caption underneath.
  - Artists: 12-column mosaic — four 3-col posters with dropped 2nd/4th, then two 4-col band posters and
    a gold serif note card; mobile 2-col staggered wall + full-width note.
  - App: CSS grid areas `chapter/head/info` left, `visual` spanning right; mobile reflows to
    chapter → head → phone → benefits.
  - Concierge: copy + steps left, form card right; giant outlined "table" watermark behind.
  - Dispatch: 1.16 / 0.84 cards, second card offset down.
- Radii: media 18–26 px; pills for actions and filters; hairline 1 px frames elsewhere.
- Grain: one fixed `feTurbulence` soft-light layer at 26% adds print texture to both moods.

### Shape, depth, motion

- Depth comes from large soft shadows (`--shadow 0 34px 90px`), thin warm hairlines and blur only where it
  does a job (glass header, floating app chips, modal backdrop).
- **One authored moment:** the WebGL halo entrance + hero line mask reveal. The halo:
  - gold torus (r 1.62, tube 0.135, physical metal 1 / roughness 0.2, procedural Environment with
    Lightformers only — no network HDR),
  - black eclipse disc, inner bronze lip, whisper-thin outer orbit, 72 instanced bezel ticks (every 6th
    longer) that drift 0.035 rad/s,
  - 900 additive dust particles in a custom shader biased around the ring, twinkling independently,
  - pointer parallax (window pointer for `pointer-events:none` canvas), gentle float, scroll drift,
  - colour lerp between night gold / day sun-gold across ring, dust, ticks, key and fill lights,
  - `frameloop` pauses when the hero leaves the viewport; reduced motion renders a single static frame;
    no-WebGL falls back to a CSS conic-gradient ring.
- Micro-motion answers actions: filter pills fill gold, brand stage crossfades (0.4 s), poster swap
  (0.45 s), arrows fill gold, artist posters lift and regain colour, ticker pauses on hover.
- Anchor navigation is smooth via one delegated handler (`SmoothAnchors`) and respects reduced motion;
  page-level CSS scroll is instant so focus/scroll-into-view stays predictable.
- Easing: `cubic-bezier(0.16, 1, 0.3, 1)` across reveals, cards and menus.

## 3. Chapter-by-chapter decisions

1. **Hero** — headline left (3 masked lines "Never / Stop / Flying."), halo right, serif note, mood-aware
   lede, two CTAs, a vertical rail with "24 brands · 2 lives · one address", Jakarta clock and scroll cue.
   On mobile the halo sits in the top half, copy stacks beneath, buttons go full width.
2. **Ticker** — a tilted gold ribbon of the five categories + stages + the app. Pauses on hover; static
   under reduced motion.
3. **Manifesto** — "Not your average" (serif) + "LIFESTYLE COMPANY." (ExtraBold) with the brand's own
   description and four facts; the day/night **ruler** doubles as a second mood switch.
4. **Brand Index** — replaces the clone's 4-up carousel with an editorial index: rows show serif rank,
   ExtraBold name and category; hovering/focusing previews the brand on the stage, where the real `.webm`
   clip autoplays muted. Arrows wrap, the list follows the active row, tabs carry live counts, OTHERS is an
   honest empty state. Mobile: category pills, stage card, info, full-width actions, chip selector.
5. **Events** — poster art is shown uncropped (1:1) with the copy set underneath so the flyer is not
   covered; hovering a row swaps the poster; mobile becomes a snap-scrolling rail with the next card
   peeking.
6. **Residents** — six portraits as posters, desaturated until hover; the gold note card carries the
   section's editorial voice ("A room is only as good as the names on the wall…").
7. **Backstage Pass** — dark room, "Backstage" ExtraBold + "pass." in serif accent, real app paragraph,
   four real benefit icons in a 2×2 hairline grid, store badges, version; phone floats inside a dashed
   orbit with two glass chips (Membership Benefit / Redeem Point).
8. **Concierge** — the functional demo: searchable 14-outlet picker with keyboard focus, Escape and
   outside-click dismissal; native date input overlaid on the field; disabled submit explains the missing
   step; modal summarises room + night, states the demo honestly and links to the official desk.
9. **Dispatch** — two stories as asymmetric horizontal cards with a bottom fade so the text strips baked
   into the source flyers melt into the background; flyer art is zoomed slightly to remove most of the
   duplicate headline.
10. **Footer** — serif kicker, giant "NEVER STOP FLYING.", back-to-top, brand column with address, socials
    and mail, official directory, "In this issue" chapters, app badges + version, disclaimer, gold legal bar.

## 4. Accessibility & resilience

- All controls are real `<button>`/`<a>` elements with visible `:focus-visible` rings; brand cards keep a
  separate overlay link (`See details`/`Reserve table` remain sibling links) so there are no nested anchors.
- Mobile menu is a modal dialog: scroll lock, Escape closes, focus moves to the close button and returns to
  the burger; brand picker, modal and panel restore focus on close.
- ARIA: `aria-pressed` on toggles/filters/rows, `role="option"`/`listbox` on the outlet list,
  `aria-live="polite"` on the brand info, `aria-modal` on dialogs, decorative layers `aria-hidden`.
- Contrast checked for both moods: body ≥ 5:1, muted ≥ 5:1, faint ≥ 4.5:1, ink-on-gold 12.2:1.
- `MotionConfig reducedMotion="user"` + hydration-safe hook for behaviour + CSS media queries: ticker,
  float loops, orbit spin, ticker/ticker and reveal transforms stop; brand videos are not mounted.
- No-JS fallback: content is server-rendered; WebGL has a CSS fallback inside an error boundary.

## 5. What was deliberately not done

- No clone-style gold-gradient border booking bar, promo iframe or "Reserve/Login" header buttons — the
  same jobs are done in the editorial language (in-page Concierge, one Reserve pill).
- No equal-card grids, no numbered feature lists outside the sequence chapters, no emoji icons, no
  gradient text, no purple/teal AI palette, no stock serif-on-cream magazine look (the day palette is the
  brand's own gold/bronze/sand, not terracotta).
- No infinite auto-rotating hero or carousels that move without input, and no autoplay on mobile videos
  when reduced motion is requested.
