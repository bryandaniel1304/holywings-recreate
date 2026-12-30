/**
 * Holywings — Never Stop Flying (recreated) · final screenshot capture.
 *
 *   HW_BASE=http://localhost:3610 node scripts/capture.cjs
 *
 * Writes the desktop (1440×900) and mobile (390×844, 2x) captures of both
 * moods and the key interactive states into docs/screens/.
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
const OUT = path.join(__dirname, "..", "docs", "screens");
fs.mkdirSync(OUT, { recursive: true });

async function jump(page, selector, offset = 70) {
  await page.evaluate(
    ({ selector, offset }) => {
      const el = document.querySelector(selector);
      if (!el) return;
      window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset), behavior: "instant" });
    },
    { selector, offset },
  );
  await page.waitForTimeout(750);
}

async function hoverAt(page, selector, dx = 0.5, dy = 0.5) {
  const box = await page.locator(selector).first().boundingBox();
  if (!box) return;
  await page.mouse.move(box.x + box.width * dx, box.y + box.height * dy);
  await page.waitForTimeout(650);
}

async function scrollThrough(page) {
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = await page.evaluate(() => window.innerHeight * 0.6);
  for (let y = 0; y < total; y += step) {
    await page.evaluate((v) => window.scrollTo({ top: v, behavior: "instant" }), y);
    await page.waitForTimeout(90);
  }
  await page.waitForTimeout(400);
}

(async () => {
  const browser = await chromium.launch({ headless: true, ...(CHROME ? { executablePath: CHROME } : {}) });

  /* ----------------------------- DESKTOP ----------------------------- */
  const deskCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "en-US" });
  const desk = await deskCtx.newPage();
  await desk.goto(BASE, { waitUntil: "load", timeout: 60000 });
  await desk.waitForTimeout(2400);

  await desk.screenshot({ path: path.join(OUT, "desktop-01-hero-night.png") });
  await scrollThrough(desk);

  await jump(desk, "#manifesto");
  await desk.mouse.move(4, 4);
  await desk.waitForTimeout(300);
  await desk.screenshot({ path: path.join(OUT, "desktop-02-manifesto.png") });

  await jump(desk, "#brands");
  await desk.mouse.move(4, 4);
  await desk.waitForTimeout(900);
  await desk.screenshot({ path: path.join(OUT, "desktop-03-brands.png") });
  await hoverAt(desk, '[data-testid="brand-row-w-superclub"]', 0.4, 0.5);
  await desk.waitForTimeout(1500);
  await desk.screenshot({ path: path.join(OUT, "desktop-04-brands-hover-w-superclub.png") });

  await jump(desk, "#events");
  await desk.mouse.move(4, 4);
  await desk.waitForTimeout(500);
  await hoverAt(desk, '[data-testid="event-row-2"]', 0.4, 0.5);
  await desk.waitForTimeout(800);
  await desk.screenshot({ path: path.join(OUT, "desktop-05-events.png") });

  await jump(desk, "#artists");
  await desk.mouse.move(4, 4);
  await desk.waitForTimeout(500);
  await hoverAt(desk, ".artist-card", 0.5, 0.4);
  await desk.waitForTimeout(900);
  await desk.screenshot({ path: path.join(OUT, "desktop-06-artists.png") });

  await jump(desk, "#app");
  await desk.mouse.move(4, 4);
  await desk.waitForTimeout(600);
  await desk.screenshot({ path: path.join(OUT, "desktop-07-app.png") });

  await jump(desk, "#concierge");
  await desk.mouse.move(4, 4);
  await desk.waitForTimeout(500);
  await desk.screenshot({ path: path.join(OUT, "desktop-08-concierge.png") });
  await desk.locator('[data-testid="concierge-outlet"]').click();
  await desk.waitForTimeout(500);
  await desk.locator('[data-testid="concierge-search"]').fill("jakarta");
  await desk.waitForTimeout(450);
  await desk.screenshot({ path: path.join(OUT, "desktop-09-concierge-picker.png") });
  await desk.locator(".cf-option").first().click();
  await desk.waitForTimeout(450);
  await desk.locator('[data-testid="concierge-date"]').fill("2026-12-31");
  await desk.waitForTimeout(500);
  await desk.locator('[data-testid="concierge-submit"]').click();
  await desk.waitForTimeout(700);
  await desk.screenshot({ path: path.join(OUT, "desktop-10-concierge-modal.png") });
  await desk.keyboard.press("Escape");
  await desk.waitForTimeout(500);

  await jump(desk, "#news");
  await desk.mouse.move(4, 4);
  await desk.waitForTimeout(500);
  await desk.screenshot({ path: path.join(OUT, "desktop-11-news.png") });

  await desk.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await desk.waitForTimeout(800);
  await desk.screenshot({ path: path.join(OUT, "desktop-12-footer.png") });

  // Day mood
  await desk.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await desk.waitForTimeout(500);
  await desk.locator(".site-header .mood-btn").first().click();
  await desk.waitForTimeout(1900);
  await desk.screenshot({ path: path.join(OUT, "desktop-13-hero-day.png") });
  await jump(desk, "#manifesto");
  await desk.waitForTimeout(500);
  await desk.screenshot({ path: path.join(OUT, "desktop-14-manifesto-day.png") });
  await jump(desk, "#brands");
  await desk.mouse.move(4, 4);
  await desk.waitForTimeout(900);
  await desk.screenshot({ path: path.join(OUT, "desktop-15-brands-day.png") });
  await jump(desk, "#events");
  await desk.mouse.move(4, 4);
  await desk.waitForTimeout(600);
  await desk.screenshot({ path: path.join(OUT, "desktop-16-events-day.png") });
  await jump(desk, "#artists");
  await desk.mouse.move(4, 4);
  await desk.waitForTimeout(600);
  await desk.screenshot({ path: path.join(OUT, "desktop-17-artists-day.png") });
  await jump(desk, "#concierge");
  await desk.mouse.move(4, 4);
  await desk.waitForTimeout(900);
  await desk.screenshot({ path: path.join(OUT, "desktop-18-concierge-day.png") });
  await desk.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await desk.waitForTimeout(800);
  await desk.screenshot({ path: path.join(OUT, "desktop-19-footer-day.png") });
  await deskCtx.close();

  /* ----------------------------- MOBILE ------------------------------ */
  const mobCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    locale: "en-US",
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  });
  const mob = await mobCtx.newPage();
  await mob.goto(BASE, { waitUntil: "load", timeout: 60000 });
  await mob.waitForTimeout(2400);
  await mob.screenshot({ path: path.join(OUT, "mobile-01-hero-night.png") });

  await mob.locator('[data-testid="mobile-menu-toggle"]').click();
  await mob.waitForTimeout(800);
  await mob.screenshot({ path: path.join(OUT, "mobile-02-menu.png") });
  await mob.locator('[data-testid="mobile-menu-close"]').click();
  await mob.waitForTimeout(600);

  await scrollThrough(mob);

  await jump(mob, "#brands", 60);
  await mob.waitForTimeout(900);
  await mob.screenshot({ path: path.join(OUT, "mobile-03-brands.png") });
  await mob.locator('[data-testid="brand-tab-DINING"]').click();
  await mob.waitForTimeout(700);
  await mob.locator(".bi-chip", { hasText: "Maria" }).click();
  await mob.waitForTimeout(1300);
  await mob.evaluate(() => {
    const el = document.querySelector("#brands");
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 60, behavior: "instant" });
  });
  await mob.waitForTimeout(600);
  await mob.screenshot({ path: path.join(OUT, "mobile-04-brands-dining.png") });

  await jump(mob, "#events", 60);
  await mob.waitForTimeout(600);
  await mob.screenshot({ path: path.join(OUT, "mobile-05-events.png") });

  await jump(mob, "#artists", 60);
  await mob.waitForTimeout(600);
  await mob.screenshot({ path: path.join(OUT, "mobile-06-artists.png") });

  await jump(mob, "#app", 60);
  await mob.waitForTimeout(700);
  await mob.screenshot({ path: path.join(OUT, "mobile-07-app.png") });
  await mob.evaluate(() => window.scrollBy({ top: 620, behavior: "instant" }));
  await mob.waitForTimeout(600);
  await mob.screenshot({ path: path.join(OUT, "mobile-08-app-benefits.png") });

  await jump(mob, "#concierge", 60);
  await mob.waitForTimeout(500);
  await mob.screenshot({ path: path.join(OUT, "mobile-09-concierge.png") });
  await mob.locator('[data-testid="concierge-outlet"]').click();
  await mob.waitForTimeout(500);
  await mob.locator('[data-testid="concierge-search"]').fill("bandung");
  await mob.waitForTimeout(450);
  await mob.screenshot({ path: path.join(OUT, "mobile-10-concierge-picker.png") });
  await mob.locator(".cf-option").first().click();
  await mob.waitForTimeout(450);
  await mob.locator('[data-testid="concierge-date"]').fill("2027-01-09");
  await mob.waitForTimeout(450);
  await mob.locator('[data-testid="concierge-submit"]').click();
  await mob.waitForTimeout(700);
  await mob.screenshot({ path: path.join(OUT, "mobile-11-concierge-modal.png") });
  await mob.locator('[data-testid="concierge-modal-close"]').click();
  await mob.waitForTimeout(450);

  await jump(mob, "#news", 60);
  await mob.waitForTimeout(500);
  await mob.screenshot({ path: path.join(OUT, "mobile-12-news.png") });

  await mob.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await mob.waitForTimeout(700);
  await mob.screenshot({ path: path.join(OUT, "mobile-13-footer.png") });

  // Mobile day
  await mob.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await mob.waitForTimeout(400);
  await mob.locator(".site-header .mood-btn").first().click();
  await mob.waitForTimeout(1800);
  await mob.screenshot({ path: path.join(OUT, "mobile-14-hero-day.png") });
  await jump(mob, "#brands", 60);
  await mob.waitForTimeout(900);
  await mob.screenshot({ path: path.join(OUT, "mobile-15-brands-day.png") });
  await jump(mob, "#concierge", 60);
  await mob.waitForTimeout(700);
  await mob.screenshot({ path: path.join(OUT, "mobile-16-concierge-day.png") });
  await mobCtx.close();

  await browser.close();
  console.log("captured", fs.readdirSync(OUT).length, "screenshots in docs/screens");
})();
