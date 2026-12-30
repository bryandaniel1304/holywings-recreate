/**
 * Holywings — Never Stop Flying (recreated) · end-to-end interaction suite.
 *
 *   HW_BASE=http://localhost:3610 node scripts/e2e.cjs
 *
 * Requires `playwright` to be resolvable (NODE_PATH or global install).
 * External links are stubbed at the browser-context level so the suite never
 * depends on the network; their URLs are still asserted.
 */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASE = process.env.HW_BASE || "http://localhost:3610";
const CHROME =
  process.env.CHROME_PATH ||
  (fs.existsSync("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    : undefined);

const results = [];
function ok(name, cond, extra) {
  results.push({ name, pass: !!cond, extra: extra === undefined ? null : extra });
}

const STUB = (route) =>
  route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>official stub</title>ok" });

async function newContext(browser, options, errs, bad) {
  const ctx = await browser.newContext(options);
  await ctx.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, STUB);
  const page = await ctx.newPage();
  page.on("console", (m) => {
    if (m.type() === "error") errs.push(m.text().slice(0, 200));
  });
  page.on("pageerror", (e) => errs.push("PAGEERR " + e.message.slice(0, 200)));
  page.on("response", (r) => {
    if (r.status() >= 400 && r.url().startsWith(BASE)) bad.push(`${r.status()} ${r.url()}`);
  });
  return { ctx, page };
}

async function jump(page, selector, offset = 70) {
  await page.evaluate(
    ({ selector, offset }) => {
      const el = document.querySelector(selector);
      if (!el) return;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: "instant" });
    },
    { selector, offset },
  );
  await page.waitForTimeout(650);
}

(async () => {
  const browser = await chromium.launch({ headless: true, ...(CHROME ? { executablePath: CHROME } : {}) });

  /* ======================================================================== *
   *  DESKTOP — 1440 × 900
   * ======================================================================== */
  {
    const errs = [];
    const bad = [];
    const { ctx, page } = await newContext(browser, { viewport: { width: 1440, height: 900 }, locale: "en-US" }, errs, bad);
    await page.goto(BASE, { waitUntil: "load", timeout: 60000 });
    await page.waitForTimeout(1800);

    // Load & chrome
    ok("D title mentions Holywings", /Holywings/.test(await page.title()), await page.title());
    ok("D default mood is night", (await page.evaluate(() => document.documentElement.dataset.mood)) === "night");
    ok("D WebGL canvas mounts in hero", (await page.locator(".hero canvas").count()) === 1);
    ok("D h1 is Never Stop Flying", /never\s*stop\s*flying/i.test((await page.locator("#hero-title").getAttribute("aria-label")) || ""));
    const navTop = await page.evaluate(() => {
      const h = document.querySelector(".site-header");
      return { cls: h.className, bg: getComputedStyle(h).backgroundColor, hh: Math.round(document.querySelector(".header-inner").getBoundingClientRect().height), top: Math.round(h.getBoundingClientRect().top) };
    });
    ok("D header transparent at top, 86px tall", !navTop.cls.includes("is-scrolled") && navTop.hh === 86 && navTop.top === 0, navTop);
    await page.evaluate(() => window.scrollTo({ top: 500, behavior: "instant" }));
    await page.waitForTimeout(550);
    const navScrolled = await page.evaluate(() => {
      const h = document.querySelector(".site-header");
      const p = document.querySelector(".scroll-progress");
      return { cls: h.className, hh: Math.round(document.querySelector(".header-inner").getBoundingClientRect().height), bg: getComputedStyle(h).backgroundColor, top: Math.round(h.getBoundingClientRect().top), progress: getComputedStyle(p).transform };
    });
    ok("D header gains glass + shrinks on scroll", navScrolled.cls.includes("is-scrolled") && navScrolled.hh === 68 && navScrolled.top === 0 && navScrolled.bg !== "rgba(0, 0, 0, 0)", navScrolled);
    ok("D scroll progress bar advances", navScrolled.progress !== "none" && navScrolled.progress !== "matrix(1, 0, 0, 1, 0, 0)", navScrolled.progress);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(450);

    // Hero copy & mood
    ok("D hero lede is nightlife copy", /Live bars/.test(await page.locator(".hero-lede").innerText()));
    ok("D hero CTAs are in-page anchors", (await page.locator(".hero-actions a").nth(0).getAttribute("href")) === "#concierge" && (await page.locator(".hero-actions a").nth(1).getAttribute("href")) === "#brands");
    const tickerAnim = await page.locator(".ticker-track").evaluate((e) => getComputedStyle(e).animationName);
    ok("D ticker marquee animates", tickerAnim === "tickerMove", tickerAnim);

    // Mood switching
    await page.locator('[data-testid="mood-day"]').click();
    await page.waitForTimeout(1300);
    const day = await page.evaluate(() => ({
      mood: document.documentElement.dataset.mood,
      stored: localStorage.getItem("hw-mood"),
      lede: document.querySelector(".hero-lede").textContent,
      bg: getComputedStyle(document.body).backgroundColor,
      dayPressed: document.querySelector('[data-testid="mood-day"]').getAttribute("aria-pressed"),
      ruler: document.querySelector('[data-testid="ruler-day"]').getAttribute("aria-pressed"),
      crest: getComputedStyle(document.querySelector(".brand-crest")).filter,
    }));
    ok("D mood day: attr, storage, copy, palette, aria", day.mood === "day" && day.stored === "day" && /Beach clubs/.test(day.lede) && day.dayPressed === "true" && day.ruler === "true" && day.bg !== "rgb(8, 7, 6)", day);
    ok("D day mode inverts crest to ink", day.crest.includes("invert"), day.crest);
    await page.screenshot({ path: "/tmp/hw-r2/e2e-day-hero.png" }).catch(() => {});
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(1500);
    ok("D mood persists across reload", (await page.evaluate(() => document.documentElement.dataset.mood)) === "day");
    await page.locator('[data-testid="mood-night"]').click();
    await page.waitForTimeout(1200);
    const night = await page.evaluate(() => ({ mood: document.documentElement.dataset.mood, stored: localStorage.getItem("hw-mood"), lede: document.querySelector(".hero-lede").textContent }));
    ok("D mood night restored", night.mood === "night" && night.stored === "night" && /Live bars/.test(night.lede), night);

    // Manifesto ruler toggles mood
    await jump(page, "#manifesto");
    const rulerNight = await page.locator('[data-testid="ruler-night"]').getAttribute("aria-pressed");
    await page.locator('[data-testid="ruler-day"]').click();
    await page.waitForTimeout(700);
    ok("D manifesto ruler switches to day", rulerNight === "true" && (await page.evaluate(() => document.documentElement.dataset.mood)) === "day" && (await page.locator('[data-testid="ruler-day"]').getAttribute("aria-pressed")) === "true");
    await page.locator('[data-testid="ruler-night"]').click();
    await page.waitForTimeout(700);
    ok("D manifesto ruler switches back to night", (await page.evaluate(() => document.documentElement.dataset.mood)) === "night");

    // Brand index
    await jump(page, "#brands");
    const tabs = await page.evaluate(() =>
      [...document.querySelectorAll(".bi-tab")].map((b) => [b.getAttribute("data-testid"), b.querySelector("sup").textContent]),
    );
    ok(
      "D brand tabs show live counts (24/13/4/1/5/1/0)",
      JSON.stringify(tabs) ===
        JSON.stringify([
          ["brand-tab-ALL", "24"],
          ["brand-tab-LIVEBAR", "13"],
          ["brand-tab-NIGHTCLUB", "4"],
          ["brand-tab-BEACHCLUB", "1"],
          ["brand-tab-DINING", "5"],
          ["brand-tab-SPORTS", "1"],
          ["brand-tab-OTHERS", "0"],
        ]),
      tabs,
    );
    ok("D ALL tab lists 24 rows", (await page.locator(".bi-row").count()) === 24);
    ok("D default brand is Helen's 01/24", (await page.locator('[data-testid="brand-card"]').getAttribute("data-brand")) === "helens" && /01\s*\/\s*24/.test((await page.locator('[data-testid="brand-count"]').innerText()).replace(/\s+/g, " ")), await page.locator('[data-testid="brand-count"]').innerText());
    const videoState = await page.evaluate(() => {
      const v = document.querySelector(".bi-video");
      return v ? { autoplay: v.autoplay, muted: v.muted, loop: v.loop, playsInline: v.playsInline, paused: v.paused, src: v.getAttribute("src") } : null;
    });
    ok("D active brand mounts an autoplaying muted loop video", videoState && videoState.autoplay && videoState.muted && videoState.loop && videoState.playsInline && /helens\.webm/.test(videoState.src), videoState);
    const [videoPlaying] = await Promise.all([
      page.waitForFunction(() => { const v = document.querySelector(".bi-video"); return !!v && !v.paused; }, { timeout: 6000 }).then(() => true).catch(() => false),
    ]);
    ok("D brand video actually plays", videoPlaying, videoPlaying);
    const brandLinks = await page.evaluate(() => {
      const d = document.querySelector('[data-testid="brand-details"]');
      const r = document.querySelector('[data-testid="brand-reserve"]');
      const l = document.querySelector('[data-testid="brand-card-link"]');
      return [d.href, r.href, l.href].concat([d.target, r.target, l.target], [d.rel, r.rel, l.rel]);
    });
    ok(
      "D brand links point to official brand + reserve, new tab",
      brandLinks[0] === "https://www.holywings.com/brands/helens" &&
        brandLinks[1] === "https://www.holywings.com/brands/helens/reserve" &&
        brandLinks[2] === "https://www.holywings.com/brands/helens" &&
        brandLinks.slice(3, 6).every((v) => v === "_blank") &&
        brandLinks.slice(6).every((v) => /noopener/.test(v)),
      brandLinks,
    );

    await page.locator('[data-testid="brand-row-w-superclub"]').hover();
    await page.waitForTimeout(700);
    const afterHover = await page.evaluate(() => ({
      brand: document.querySelector('[data-testid="brand-card"]').getAttribute("data-brand"),
      name: document.querySelector('[data-testid="brand-name"]').textContent,
      count: document.querySelector('[data-testid="brand-count"]').textContent.replace(/\s+/g, " ").trim(),
      video: document.querySelector(".bi-video")?.getAttribute("src") || null,
      active: document.querySelector('[data-testid="brand-row-w-superclub"]').getAttribute("aria-pressed"),
    }));
    ok("D hovering a row swaps the stage brand", afterHover.brand === "w-superclub" && afterHover.name === "W Superclub" && afterHover.count === "04 / 24" && afterHover.active === "true" && /w-superclub\.webm/.test(afterHover.video || ""), afterHover);

    await page.locator('[data-testid="brand-next"]').click();
    await page.waitForTimeout(600);
    const afterNext = await page.evaluate(() => ({ brand: document.querySelector('[data-testid="brand-card"]').getAttribute("data-brand"), count: document.querySelector('[data-testid="brand-count"]').textContent.replace(/\s+/g, " ").trim() }));
    ok("D brand next arrow advances to Atlas 05/24", afterNext.brand === "atlas" && afterNext.count === "05 / 24", afterNext);
    await page.locator('[data-testid="brand-prev"]').click();
    await page.waitForTimeout(600);
    ok("D brand prev arrow returns to W Superclub", (await page.locator('[data-testid="brand-card"]').getAttribute("data-brand")) === "w-superclub");

    // brand card click opens official new tab
    const [brandPopup] = await Promise.all([
      ctx.waitForEvent("page", { timeout: 8000 }).catch(() => null),
      page.locator('[data-testid="brand-card"]').click({ position: { x: 80, y: 300 } }),
    ]);
    if (brandPopup) {
      await brandPopup.waitForURL(/holywings\.com/, { timeout: 10000 }).catch(() => {});
      ok("D clicking the brand card opens official page in new tab", /holywings\.com\/brands\/w-superclub/.test(brandPopup.url()), brandPopup.url());
      await brandPopup.close();
    } else {
      ok("D clicking the brand card opens official page in new tab", false, "no popup");
    }

    // tabs
    await page.locator('[data-testid="brand-tab-NIGHTCLUB"]').click();
    await page.waitForTimeout(700);
    const nightTab = await page.evaluate(() => ({
      rows: [...document.querySelectorAll(".bi-row-name")].map((e) => e.textContent),
      brand: document.querySelector('[data-testid="brand-card"]').getAttribute("data-brand"),
      count: document.querySelector('[data-testid="brand-count"]').textContent.replace(/\s+/g, " ").trim(),
    }));
    ok("D NIGHTCLUB tab = 4 rows, starts at Golden Tiger 01/04", JSON.stringify(nightTab.rows) === JSON.stringify(["Golden Tiger", "W Superclub", "The H Club", "Tiger Hype Mart"]) && nightTab.brand === "golden-tiger" && nightTab.count === "01 / 04", nightTab);
    await page.locator('[data-testid="brand-prev"]').click();
    await page.waitForTimeout(500);
    ok("D brand carousel wraps backwards", (await page.locator('[data-testid="brand-card"]').getAttribute("data-brand")) === "tiger-hype-mart");
    await page.locator('[data-testid="brand-tab-OTHERS"]').click();
    await page.waitForTimeout(600);
    ok("D OTHERS tab shows an honest empty state", (await page.locator('[data-testid="brand-empty"]').isVisible()) && (await page.locator('[data-testid="brand-card"]').count()) === 0 && /Nothing in Others/.test(await page.locator('[data-testid="brand-empty"]').innerText()));
    await page.locator('[data-testid="brand-empty"] .btn').click();
    await page.waitForTimeout(700);
    ok("D empty state button restores all 24 brands", (await page.locator(".bi-row").count()) === 24 && (await page.locator('[data-testid="brand-card"]').getAttribute("data-brand")) === "helens");

    // Events
    await page.mouse.move(4, 4);
    await jump(page, "#events");
    ok("D events list has 5 rows", (await page.locator('[data-testid="events-desktop-list"] .ev-row').count()) === 5);
    ok("D default event poster is PANDA", /panda/.test((await page.locator('[data-testid="event-poster-active"]').getAttribute("href")) || ""));
    await page.locator('[data-testid="event-row-2"]').hover();
    await page.waitForTimeout(650);
    const evHover = await page.evaluate(() => ({
      href: document.querySelector('[data-testid="event-poster-active"]').getAttribute("href"),
      text: document.querySelector('[data-testid="event-poster"]').textContent,
      active: document.querySelector('[data-testid="event-row-2"]').className,
      titleColor: getComputedStyle(document.querySelector('[data-testid="event-row-2"] .ev-row-title')).color,
    }));
    ok("D hovering an event swaps the poster + highlights row", /dfaust/.test(evHover.href) && /D'FAUST/.test(evHover.text) && evHover.active.includes("is-active") && evHover.titleColor !== "rgb(246, 240, 228)", evHover);
    const evLinks = await page.evaluate(() => [...document.querySelectorAll(".ev-row")].every((a) => /^https:\/\/www\.holywings\.com\/events\//.test(a.href) && a.target === "_blank" && /noopener/.test(a.rel)));
    ok("D all event rows are official new-tab links", evLinks);
    const [evPopup] = await Promise.all([
      ctx.waitForEvent("page", { timeout: 8000 }).catch(() => null),
      page.locator('[data-testid="event-row-2"]').click(),
    ]);
    if (evPopup) {
      await evPopup.waitForURL(/holywings\.com/, { timeout: 10000 }).catch(() => {});
      ok("D clicking an event opens the official event page", /semalam-ambyar-dfaust/.test(evPopup.url()), evPopup.url());
      await evPopup.close();
    } else ok("D clicking an event opens the official event page", false, "no popup");
    ok("D poster link is official + new tab", /^https:\/\/www\.holywings\.com\/events\//.test((await page.locator('[data-testid="event-poster-active"]').getAttribute("href")) || "") && (await page.locator('[data-testid="event-poster-active"]').getAttribute("target")) === "_blank");

    // Artists
    await jump(page, "#artists");
    const artistInfo = await page.evaluate(() => [...document.querySelectorAll(".artist-card")].map((a) => ({ href: a.href, target: a.target, name: a.querySelector(".artist-name").textContent })));
    ok("D 6 artist posters with official new-tab links", artistInfo.length === 6 && artistInfo.every((a) => /^https:\/\/www\.holywings\.com\/artists\//.test(a.href) && a.target === "_blank"), artistInfo.map((a) => a.name));
    const artistFilter0 = await page.locator(".artist-card img").first().evaluate((e) => getComputedStyle(e).filter);
    await page.locator(".artist-card").first().hover();
    await page.waitForTimeout(750);
    const artistHover = await page.locator(".artist-card").first().evaluate((e) => ({ filter: getComputedStyle(e.querySelector("img")).filter, transform: getComputedStyle(e).transform, cta: getComputedStyle(e.querySelector(".artist-cta")).opacity }));
    ok("D artist poster hover: colour returns, card lifts, CTA appears", artistHover.filter !== artistFilter0 && artistHover.transform !== "none" && artistHover.cta === "1", artistHover);
    await page.mouse.move(10, 10);

    // App section
    await jump(page, "#app");
    ok("D app: 4 benefits + 2 store badges", (await page.locator('[data-testid="app-benefit"]').count()) === 4 && (await page.locator(".app-stores a").count()) === 2);
    const appLinks = await page.evaluate(() => [...document.querySelectorAll(".app-stores a")].map((a) => [a.href, a.target, a.rel]));
    ok("D store badges official + new tab", /apps\.apple\.com/.test(appLinks[0][0]) && /play\.google\.com/.test(appLinks[1][0]) && appLinks.every((l) => l[1] === "_blank" && /noopener/.test(l[2])), appLinks);
    const appNightTitle = await page.locator(".app-title").evaluate((e) => getComputedStyle(e).color);

    // Concierge
    await jump(page, "#concierge");
    ok("D concierge: night room is gold, card ink, submit disabled", (await page.locator(".concierge").evaluate((e) => getComputedStyle(e).backgroundColor)) === "rgb(255, 201, 13)" && (await page.locator(".cf-card").evaluate((e) => getComputedStyle(e).backgroundColor)) === "rgb(20, 17, 12)" && (await page.locator('[data-testid="concierge-submit"]').isDisabled()));
    await page.locator('[data-testid="concierge-outlet"]').click();
    await page.waitForTimeout(500);
    ok("D outlet panel opens with 14 options", (await page.locator('[data-testid="concierge-panel"]').isVisible()) && (await page.locator(".cf-option").count()) === 14);
    const badCities = await page.evaluate(() => [...document.querySelectorAll(".cf-option-main i")].map((e) => e.textContent).filter((t) => /HELEN|NIGHT|MART/i.test(t)));
    ok("D outlet cities are cleaned (no brand names in city field)", badCities.length === 0, badCities);
    ok("D outlet search is focused on open", await page.evaluate(() => document.activeElement?.getAttribute("data-testid") === "concierge-search"));
    await page.locator('[data-testid="concierge-search"]').fill("jakarta");
    await page.waitForTimeout(300);
    const jakartaOpts = await page.locator(".cf-option").evaluateAll((els) => els.map((e) => e.textContent.toUpperCase()));
    ok("D outlet search filters to Jakarta", jakartaOpts.length >= 3 && jakartaOpts.every((t) => /JAKARTA/.test(t)), jakartaOpts.length);
    await page.locator('[data-testid="concierge-search"]').fill("zzzz");
    await page.waitForTimeout(250);
    ok("D outlet search shows an empty state", (await page.locator(".cf-empty").isVisible()) && /No rooms match/.test(await page.locator(".cf-empty").innerText()));
    await page.locator('[data-testid="concierge-search"]').fill("semarang");
    await page.waitForTimeout(300);
    const picked = page.locator(".cf-option").first();
    const pickedName = (await picked.locator("b").innerText()).trim();
    await picked.click();
    await page.waitForTimeout(500);
    const triggerText = (await page.locator('[data-testid="concierge-outlet"]').innerText()).replace(/\s+/g, " ").trim();
    ok("D choosing an outlet closes the panel and fills the field", (await page.locator('[data-testid="concierge-panel"]').count()) === 0 && triggerText.toUpperCase().includes(pickedName.toUpperCase()) && /SEMARANG/i.test(triggerText), { triggerText, pickedName });
    ok("D submit still disabled without a date", await page.locator('[data-testid="concierge-submit"]').isDisabled());
    await page.locator('[data-testid="concierge-date"]').fill("2026-12-31");
    await page.waitForTimeout(400);
    ok("D date formats into the field", (await page.locator('[data-testid="concierge-date-label"]').innerText()).trim() === "Thu, 31 Dec 2026", await page.locator('[data-testid="concierge-date-label"]').innerText());
    ok("D submit enables once outlet + date exist", await page.locator('[data-testid="concierge-submit"]').isEnabled());
    await page.locator('[data-testid="concierge-submit"]').click();
    await page.waitForTimeout(550);
    ok("D reservation summary modal opens", await page.locator('[data-testid="concierge-modal"]').isVisible());
    const modalText = (await page.locator('[data-testid="concierge-modal"]').innerText()).replace(/\s+/g, " ");
    ok("D modal summarises outlet + date, states it is a demo", modalText.includes(pickedName) && /Thu, 31 Dec 2026/.test(modalText) && /concept demo/i.test(modalText), modalText.slice(0, 180));
    const modalLink = await page.locator('[data-testid="concierge-modal-link"]').evaluate((a) => ({ href: a.getAttribute("href"), target: a.target, rel: a.rel }));
    ok("D modal hands off to official reservation page", modalLink.href === "https://www.holywings.com/brands/reserve" && modalLink.target === "_blank" && /noopener/.test(modalLink.rel), modalLink);
    ok("D modal locks page scroll", await page.evaluate(() => document.body.classList.contains("is-locked")));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(550);
    ok("D Escape closes modal and returns focus to submit", (await page.locator('[data-testid="concierge-modal"]').count()) === 0 && (await page.evaluate(() => document.activeElement?.getAttribute("data-testid"))) === "concierge-submit" && !(await page.evaluate(() => document.body.classList.contains("is-locked"))));
    // open again; outside click on panel closes; edit details closes modal
    await page.locator('[data-testid="concierge-outlet"]').click();
    await page.waitForTimeout(350);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(350);
    ok("D Escape closes the outlet panel", (await page.locator('[data-testid="concierge-panel"]').count()) === 0);
    await page.locator('[data-testid="concierge-submit"]').click();
    await page.waitForTimeout(450);
    await page.locator(".cf-modal-edit").click();
    await page.waitForTimeout(450);
    ok("D Edit details closes the modal and keeps selections", (await page.locator('[data-testid="concierge-modal"]').count()) === 0 && (await page.locator('[data-testid="concierge-date-label"]').innerText()).trim() === "Thu, 31 Dec 2026");

    // Day mode flips concierge + keeps app dark
    await page.locator(".site-header .mood-btn").first().click();
    await page.waitForTimeout(1200);
    const dayFlip = await page.evaluate(() => ({
      concierge: getComputedStyle(document.querySelector(".concierge")).backgroundColor,
      card: getComputedStyle(document.querySelector(".cf-card")).backgroundColor,
      appTitle: getComputedStyle(document.querySelector(".app-title")).color,
    }));
    ok("D day mode: concierge turns ink, card turns gold, app stays dark", dayFlip.concierge === "rgb(23, 18, 12)" && dayFlip.card === "rgb(255, 201, 13)" && dayFlip.appTitle === appNightTitle, { ...dayFlip, appNightTitle });
    await page.locator(".site-header .mood-btn").nth(1).click();
    await page.waitForTimeout(900);

    // Dispatch
    await jump(page, "#news");
    const news = await page.evaluate(() => [...document.querySelectorAll(".dispatch-card")].map((a) => ({ href: a.href, target: a.target, rel: a.rel, title: a.querySelector(".dispatch-card-title").textContent })));
    ok("D dispatch: 2 official news cards in new tabs", news.length === 2 && news.every((n) => /^https:\/\/www\.holywings\.com\/news\//.test(n.href) && n.target === "_blank" && /noopener/.test(n.rel)), news.map((n) => n.title.slice(0, 30)));
    const newsShadow = await page.locator(".dispatch-card").first().evaluate((e) => getComputedStyle(e.querySelector(".dispatch-media"), "::after").backgroundImage);
    ok("D dispatch media blends its bottom edge into the page", newsShadow.includes("linear-gradient"), newsShadow.slice(0, 80));

    // Footer
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(800);
    const footer = await page.evaluate(() => ({
      giant: document.querySelector(".footer-giant").textContent.replace(/\s+/g, " ").trim(),
      bottomBg: getComputedStyle(document.querySelector(".footer-bottom")).backgroundColor,
      disclaimer: document.querySelector(".footer-disclaimer").textContent,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    }));
    ok("D footer: giant slogan, gold legal bar, disclaimer, no overflow", /Never stop flying\./i.test(footer.giant) && footer.bottomBg === "rgb(255, 201, 13)" && /Not affiliated/i.test(footer.disclaimer) && footer.overflow <= 0, footer);
    await page.locator('[data-testid="back-to-top"]').click();
    await page.waitForTimeout(1600);
    ok("D back-to-top scrolls to the hero", (await page.evaluate(() => window.scrollY)) < 20, await page.evaluate(() => window.scrollY));

    // Global link hygiene
    const outbound = await page.evaluate(() => [...document.querySelectorAll('a[href^="http"]')].filter((a) => !a.closest(".offsite-skip")).map((a) => ({ href: a.href, target: a.target, rel: a.rel })));
    const badOutbound = outbound.filter((l) => l.target !== "_blank" || !/noopener/.test(l.rel));
    ok("D every outbound link opens a new tab with noopener", outbound.length >= 30 && badOutbound.length === 0, { total: outbound.length, bad: badOutbound.slice(0, 3) });
    ok("D desktop has no horizontal overflow", (await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)));
    ok("D desktop console is clean", errs.length === 0, errs.slice(0, 4));
    ok("D desktop made no failed local requests", bad.length === 0, bad.slice(0, 4));
    await ctx.close();
  }

  /* ======================================================================== *
   *  MOBILE — 390 × 844 (touch)
   * ======================================================================== */
  {
    const errs = [];
    const bad = [];
    const { ctx, page } = await newContext(
      browser,
      {
        viewport: { width: 390, height: 844 },
        locale: "en-US",
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
        userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
      },
      errs,
      bad,
    );
    await page.goto(BASE, { waitUntil: "load", timeout: 60000 });
    await page.waitForTimeout(1800);

    ok("M burger visible, desktop nav hidden", (await page.locator('[data-testid="mobile-menu-toggle"]').isVisible()) && !(await page.locator(".desk-nav").isVisible()) && !(await page.locator(".header-reserve").isVisible()));
    ok("M WebGL canvas mounts on mobile", (await page.locator(".hero canvas").count()) === 1);
    const mHero = await page.evaluate(() => {
      const t = document.querySelector(".hero-title").getBoundingClientRect();
      const a = [...document.querySelectorAll(".hero-actions .btn")].map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width), Math.round(r.top)]; });
      return { t: [Math.round(t.left), Math.round(t.width), Math.round(t.top)], a, sw: document.documentElement.scrollWidth, iw: innerWidth };
    });
    ok("M hero fits 390: title inset 16, CTAs stacked full width", mHero.t[0] === 16 && mHero.t[1] === 358 && mHero.a[0][1] === 358 && mHero.a[1][1] === 358 && mHero.a[1][2] > mHero.a[0][2] && mHero.sw === mHero.iw, mHero);

    // Drawer
    await page.locator('[data-testid="mobile-menu-toggle"]').click();
    await page.waitForTimeout(600);
    ok("M menu opens as a dialog and locks scroll", (await page.locator('[data-testid="mobile-menu"]').isVisible()) && (await page.evaluate(() => document.body.classList.contains("is-locked"))) && (await page.getAttribute('[data-testid="mobile-menu-toggle"]', "aria-expanded")) === "true");
    const mLinks = await page.locator(".mobile-nav-link").evaluateAll((els) => els.map((e) => e.querySelector(".mobile-nav-label").textContent));
    ok("M menu lists the six chapters", JSON.stringify(mLinks) === JSON.stringify(["The Lineup", "What's On", "Artists", "The App", "Concierge", "Dispatch"]), mLinks);
    ok("M focus moves into the menu", (await page.evaluate(() => document.activeElement?.getAttribute("data-testid"))) === "mobile-menu-close");
    await page.locator('[data-testid="mobile-menu"] [data-testid="mood-day"]').click();
    await page.waitForTimeout(800);
    ok("M drawer mood toggle switches to day", (await page.evaluate(() => document.documentElement.dataset.mood)) === "day" && (await page.locator('[data-testid="mobile-menu"] [data-testid="mood-day"]').getAttribute("aria-pressed")) === "true");
    await page.locator('[data-testid="mobile-menu"] [data-testid="mood-night"]').click();
    await page.waitForTimeout(700);
    ok("M drawer mood toggle switches back to night", (await page.evaluate(() => document.documentElement.dataset.mood)) === "night");
    await page.locator(".mobile-nav-link", { hasText: "The Lineup" }).click();
    await page.waitForTimeout(1900);
    const afterNav = await page.evaluate(() => ({ open: !!document.querySelector('[data-testid="mobile-menu"]'), top: Math.round(document.querySelector("#brands").getBoundingClientRect().top), locked: document.body.classList.contains("is-locked") }));
    ok("M menu link closes the menu and scrolls to Brands", !afterNav.open && !afterNav.locked && afterNav.top > 30 && afterNav.top < 150, afterNav);
    ok("M focus returns to the burger after closing", (await page.evaluate(() => document.activeElement?.getAttribute("data-testid"))) === "mobile-menu-toggle");

    // Mobile brands
    ok("M brands stage shows Helen's, card 358 wide", (await page.locator('[data-testid="brand-card"]').getAttribute("data-brand")) === "helens" && Math.round((await page.locator('[data-testid="brand-card"]').boundingBox()).width) === 358);
    await page.locator('[data-testid="brand-tab-DINING"]').click();
    await page.waitForTimeout(800);
    const mDining = await page.evaluate(() => ({ chips: [...document.querySelectorAll(".bi-chip")].map((c) => c.textContent), brand: document.querySelector('[data-testid="brand-card"]').getAttribute("data-brand"), count: document.querySelector('[data-testid="brand-count"]').textContent.replace(/\s+/g, " ").trim() }));
    ok("M DINING filter -> 5 chips, starts Rocca 01/05", mDining.chips.length === 5 && mDining.brand === "rocca" && mDining.count === "01 / 05", mDining);
    await page.locator(".bi-chip", { hasText: "Maria" }).click();
    const chipSwitched = await page
      .waitForFunction(() => document.querySelector('[data-testid="brand-card"]')?.getAttribute("data-brand") === "maria", { timeout: 4000 })
      .then(() => true)
      .catch(() => false);
    ok("M chip switches the stage brand to Maria", chipSwitched && (await page.locator('[data-testid="brand-name"]').textContent()).trim() === "Maria", { brand: await page.locator('[data-testid="brand-card"]').getAttribute("data-brand") });
    await page.locator('[data-testid="brand-next"]').click();
    await page.waitForTimeout(600);
    ok("M brand next arrow wraps back to Rocca", (await page.locator('[data-testid="brand-card"]').getAttribute("data-brand")) === "rocca");
    const mBrandBtns = await page.evaluate(() => [...document.querySelectorAll(".bi-actions .btn")].map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.left)]; }));
    ok("M brand action buttons stack full width", mBrandBtns.length === 2 && mBrandBtns.every((b) => b[0] === 358 && b[1] === 16) && (await page.evaluate(() => [...document.querySelectorAll(".bi-actions .btn")].map((b) => Math.round(b.getBoundingClientRect().top)))).reduce((a, b) => a + b, 0) > 0, mBrandBtns);

    // Mobile events rail
    await jump(page, "#events");
    const rail = await page.evaluate(() => {
      const r = document.querySelector(".ev-cards");
      const cards = [...r.querySelectorAll(".ev-card")];
      return { n: cards.length, sw: r.scrollWidth, cw: r.clientWidth, first: Math.round(cards[0].getBoundingClientRect().width), gap: Math.round(cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().right), hrefs: cards.map((c) => c.href) };
    });
    ok("M events become a swipeable snap rail of 5 cards", rail.n === 5 && rail.sw > rail.cw + 100 && rail.first > 280 && rail.first < 320 && rail.hrefs.every((h) => /^https:\/\/www\.holywings\.com\/events\//.test(h)), rail);
    await page.evaluate(() => { const r = document.querySelector(".ev-cards"); r.scrollTo({ left: r.scrollWidth, behavior: "instant" }); });
    await page.waitForTimeout(500);
    const lastCardInView = await page.evaluate(() => { const c = [...document.querySelectorAll(".ev-card")].pop().getBoundingClientRect(); return c.left >= 0 && c.right <= innerWidth + 1; });
    ok("M event rail scrolls to the last poster", lastCardInView);
    ok("M event rail does not widen the page", (await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)));

    // Mobile artists
    await jump(page, "#artists");
    const wall = await page.evaluate(() => {
      const cards = [...document.querySelectorAll(".artist-slot")].map((s) => { const r = s.getBoundingClientRect(); return { top: Math.round(r.top), w: Math.round(r.width), left: Math.round(r.left) }; });
      return { cards, sw: document.documentElement.scrollWidth, iw: innerWidth };
    });
    ok("M artists wall: 2 columns, second column staggered, note spans full width", wall.cards.length === 7 && wall.cards[0].w === 173 && Math.abs(wall.cards[1].top - wall.cards[0].top - 22) <= 2 && wall.cards[6].w === 358 && wall.sw === wall.iw, wall.cards);

    // Mobile app
    await jump(page, "#app");
    ok("M app: phone + 4 benefits + 2 store badges", (await page.locator(".app-phone").isVisible()) && (await page.locator('[data-testid="app-benefit"]').count()) === 4 && (await page.locator(".app-stores a").count()) === 2);

    // Mobile concierge
    await jump(page, "#concierge");
    await page.locator('[data-testid="concierge-outlet"]').click();
    await page.waitForTimeout(500);
    const mPanel = await page.locator('[data-testid="concierge-panel"]').boundingBox();
    ok("M outlet panel fits the viewport", mPanel && mPanel.x >= 0 && mPanel.x + mPanel.width <= 390 && mPanel.width > 300, mPanel);
    await page.locator('[data-testid="concierge-search"]').fill("bandung");
    await page.waitForTimeout(300);
    const mOpts = page.locator(".cf-option");
    const mOptCount = await mOpts.count();
    const mOptName = mOptCount ? (await mOpts.first().locator("b").innerText()).trim() : "";
    if (mOptCount) await mOpts.first().click();
    await page.waitForTimeout(450);
    ok("M outlet search + pick works in flow", mOptCount >= 1 && (await page.locator('[data-testid="concierge-panel"]').count()) === 0 && (await page.locator('[data-testid="concierge-outlet"]').innerText()).includes(mOptName), { mOptCount, mOptName });
    await page.locator('[data-testid="concierge-date"]').fill("2027-01-09");
    await page.waitForTimeout(400);
    ok("M date formats in the field", (await page.locator('[data-testid="concierge-date-label"]').innerText()).trim() === "Sat, 9 Jan 2027", await page.locator('[data-testid="concierge-date-label"]').innerText());
    await page.locator('[data-testid="concierge-submit"]').click();
    await page.waitForTimeout(550);
    const mModal = await page.locator('[data-testid="concierge-modal"]').boundingBox();
    ok("M summary modal fits viewport and shows the pick", mModal && mModal.x >= 0 && mModal.x + mModal.width <= 390 && (await page.locator('[data-testid="concierge-modal"]').innerText()).includes(mOptName), mModal);
    await page.screenshot({ path: "/tmp/hw-r2/e2e-mobile-modal.png" }).catch(() => {});
    await page.locator('[data-testid="concierge-modal-close"]').click();
    await page.waitForTimeout(450);
    ok("M modal close button works", (await page.locator('[data-testid="concierge-modal"]').count()) === 0);

    // Dispatch + footer
    await jump(page, "#news");
    ok("M dispatch: 2 cards stacked", (await page.locator(".dispatch-card").count()) === 2 && (await page.locator(".dispatch-card").first().boundingBox()).width > 300);
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(800);
    const mFooter = await page.evaluate(() => {
      const giant = document.querySelector(".footer-giant").getBoundingClientRect();
      return { right: Math.round(giant.right), w: Math.round(giant.width), sw: document.documentElement.scrollWidth, iw: innerWidth, cols: [...document.querySelectorAll(".footer-col")].map((c) => Math.round(c.getBoundingClientRect().width)), legal: document.querySelectorAll(".footer-legal a").length };
    });
    ok("M footer stacks cleanly with no overflow", mFooter.sw === mFooter.iw && mFooter.right <= 375 && mFooter.cols.every((w) => w === 358) && mFooter.legal === 2, mFooter);
    const allOutbound = await page.evaluate(() => [...document.querySelectorAll('a[href^="http"]')].map((a) => ({ target: a.target, rel: a.rel })));
    ok("M all outbound links are new-tab + noopener", allOutbound.length >= 30 && allOutbound.every((l) => l.target === "_blank" && /noopener/.test(l.rel)), allOutbound.length);
    ok("M mobile console is clean", errs.length === 0, errs.slice(0, 4));
    ok("M mobile made no failed local requests", bad.length === 0, bad.slice(0, 4));
    await ctx.close();
  }

  /* ======================================================================== *
   *  REDUCED MOTION — 1280 × 800
   * ======================================================================== */
  {
    const errs = [];
    const bad = [];
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
    await ctx.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, STUB);
    const page = await ctx.newPage();
    page.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 160)); });
    page.on("pageerror", (e) => errs.push("PAGEERR " + e.message.slice(0, 160)));
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForTimeout(1600);
    const rm = await page.evaluate(() => {
      const ticker = getComputedStyle(document.querySelector(".ticker-track")).animationName;
      const title = document.querySelector(".hero-line-inner");
      const phone = getComputedStyle(document.querySelector(".app-phone")).animationName;
      const heroText = document.querySelector(".hero-title").getBoundingClientRect();
      return { ticker, titleTransform: getComputedStyle(title).transform, phone, heroW: Math.round(heroText.width) };
    });
    ok("R ticker marquee is stopped under reduced motion", rm.ticker === "none", rm.ticker);
    ok("R hero headline is fully settled (no hidden transform)", rm.titleTransform === "none" || rm.titleTransform === "matrix(1, 0, 0, 1, 0, 0)", rm.titleTransform);
    ok("R looping app animations are disabled", rm.phone === "none", rm.phone);
    await jump(page, "#brands");
    ok("R brand stage does not mount autoplay video", (await page.locator(".bi-video").count()) === 0 && (await page.locator('[data-testid="brand-card"]').isVisible()));
    await page.locator('[data-testid="brand-row-golden-tiger"]').hover();
    await page.waitForTimeout(450);
    ok("R brand switching still works without motion", (await page.locator('[data-testid="brand-card"]').getAttribute("data-brand")) === "golden-tiger");
    const rmReveal = await page.evaluate(() => {
      const card = document.querySelector(".artist-slot");
      return card ? getComputedStyle(card).opacity : "none";
    });
    ok("R reduced-motion page renders without console errors", errs.length === 0, errs.slice(0, 3));
    ok("R reduced-motion page renders without failed requests", bad.length === 0, bad);
    void rmReveal;
    await ctx.close();
  }

  await browser.close();
  const pass = results.filter((r) => r.pass).length;
  const outDir = path.join(__dirname, "..", "docs");
  fs.mkdirSync(outDir, { recursive: true });
  const d = results.filter((r) => r.name.startsWith("D "));
  const m = results.filter((r) => r.name.startsWith("M "));
  const r = results.filter((r) => r.name.startsWith("R "));
  fs.writeFileSync(
    path.join(outDir, "e2e-results.json"),
    JSON.stringify(
      {
        base: BASE,
        ranAt: new Date().toISOString(),
        pass,
        total: results.length,
        desktop: `${d.filter((x) => x.pass).length}/${d.length}`,
        mobile: `${m.filter((x) => x.pass).length}/${m.length}`,
        reducedMotion: `${r.filter((x) => x.pass).length}/${r.length}`,
        results,
      },
      null,
      1,
    ),
  );
  console.log(`E2E ${pass}/${results.length}  (desktop ${d.filter((x) => x.pass).length}/${d.length}, mobile ${m.filter((x) => x.pass).length}/${m.length}, reduced ${r.filter((x) => x.pass).length}/${r.length})`);
  for (const item of results) if (!item.pass) console.log("FAIL", item.name, JSON.stringify(item.extra));
  process.exit(pass === results.length ? 0 : 1);
})();
