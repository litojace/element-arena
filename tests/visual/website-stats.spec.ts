import { expect, test, type Page, type Request } from "@playwright/test";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { snap } from "./helpers";

// Website visit counts (apps/site/visit.js) and the admins' stats page
// (apps/site/stats/, src/stats.ts), served from the repo at the live address
// with a stand-in database (migration 20261201090000_site_visits.sql).
const SITE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../apps/site",
);
const LIVE = "https://tussletails.com/";
const DB = "https://stats-test.supabase.co";
/** The live site's Content-Security-Policy (Render, docs/website.md "Hosting"). */
const CSP = `default-src 'self'; img-src 'self' data:; style-src 'self'; style-src-attr 'unsafe-inline'; script-src 'self'; connect-src 'self' ${DB}; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`;
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
};

let errors: string[] = [];

/** Serves the site at its live address, with config.js pointing at DB. */
async function serveSite(page: Page) {
  errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (/Content Security Policy|Refused to/i.test(m.text()))
      errors.push(m.text());
  });
  // Playwright's browser says it's automated, which visit.js skips; a real
  // visitor's doesn't.
  await page.addInitScript(() =>
    Object.defineProperty(Navigator.prototype, "webdriver", {
      get: () => false,
    }),
  );
  await page.route(`${LIVE}**`, async (route) => {
    const url = new URL(route.request().url());
    const headers = (file: string) => ({
      "content-type": TYPES[path.extname(file)] ?? "application/octet-stream",
      "content-security-policy": CSP,
    });
    if (url.pathname === "/config.js")
      return route.fulfill({
        body: `window.EA_CONFIG = ${JSON.stringify({
          supabaseUrl: DB,
          supabaseAnonKey: "sb_publishable_test",
        })};`,
        headers: headers("config.js"),
      });
    let file = path.join(SITE, decodeURIComponent(url.pathname));
    if (file.endsWith("/")) file = path.join(file, "index.html");
    if (!file.startsWith(SITE) || !existsSync(file))
      return route.fulfill({ status: 404, body: "" });
    await route.fulfill({ path: file, headers: headers(file) });
  });
}

/** Every call the pages make to site_visit_record, by body. */
async function countCalls(page: Page) {
  const calls: Record<string, unknown>[] = [];
  const heads: Request[] = [];
  await page.route(`${DB}/rest/v1/rpc/site_visit_record`, async (route) => {
    const req = route.request();
    if (req.method() === "OPTIONS")
      return route.fulfill({
        status: 204,
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-headers": "*",
          "access-control-allow-methods": "POST",
        },
      });
    heads.push(req);
    calls.push(req.postDataJSON());
    await route.fulfill({
      status: 204,
      headers: { "access-control-allow-origin": "*" },
    });
  });
  return { calls, heads };
}

/** A person's first sign on the page (visit.js counts from it). */
async function touch(page: Page) {
  await page.mouse.move(40, 40);
  await page.mouse.move(60, 80);
}

const day = (offset: number) => {
  const d = new Date(Date.UTC(2026, 11, 1) + offset * 86_400_000);
  return d.toISOString().slice(0, 10);
};
const STATS = (days: number) => ({
  today: day(0),
  from: day(1 - days),
  firstDay: day(-12),
  days: Array.from({ length: days }, (_, i) => {
    const offset = i - (days - 1);
    const visitors = offset < -12 ? 0 : Math.round(20 + 14 * Math.sin(i / 2));
    return { day: day(offset), visitors, views: Math.round(visitors * 1.8) };
  }),
  pages: [
    { name: "/", views: 512, visitors: 301 },
    { name: "/iphone/", views: 58, visitors: 9 },
    { name: "/privacy/", views: 44, visitors: 30 },
    { name: "/support/", views: 21, visitors: 17 },
    { name: "/account/", views: 9, visitors: 6 },
  ],
  sources: [
    { name: "direct", views: 180, visitors: 101 },
    { name: "google.com", views: 140, visitors: 96 },
    { name: "internal", views: 60, visitors: 0 },
    { name: "ig", views: 41, visitors: 30 },
    { name: "play.tussletails.com", views: 25, visitors: 18 },
    { name: "instagram", views: 12, visitors: 10 },
    { name: "com.google.android.googlequicksearchbox", views: 9, visitors: 6 },
    { name: "a-long-name.of-some.fan-site.example.org", views: 5, visitors: 4 },
  ],
});

/** Counting began 13 days ago: a bar for each, not for the days before. */
const COUNTED = 13;

/** A signed-in session in the storage the website shares with the game. */
async function signIn(page: Page) {
  const b64 = (o: object) =>
    Buffer.from(JSON.stringify(o)).toString("base64url");
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const user = {
    id: "00000000-0000-4000-8000-000000000a11",
    aud: "authenticated",
    role: "authenticated",
    email: "admin@example.com",
    app_metadata: {},
    user_metadata: {},
    created_at: "2026-10-01T00:00:00Z",
  };
  const token = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({
    sub: user.id,
    role: "authenticated",
    exp,
  })}.sig`;
  const session = {
    access_token: token,
    refresh_token: "refresh",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: exp,
    user,
  };
  // The account page's sign-in leaves it here; the stats page moves it into
  // the cookie the website shares with the game (session-cookie.ts adopt()).
  await page.addInitScript(
    (value) => localStorage.setItem("parena-auth", value),
    JSON.stringify(session),
  );
}

async function fakeStats(page: Page, reply: "admin" | "denied") {
  const asked: number[] = [];
  await page.route(`${DB}/rest/v1/rpc/site_visit_stats`, async (route) => {
    const req = route.request();
    const cors = {
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "*",
      "access-control-allow-methods": "POST",
    };
    if (req.method() === "OPTIONS")
      return route.fulfill({ status: 204, headers: cors });
    const days = req.postDataJSON().p_days as number;
    asked.push(days);
    if (reply === "denied")
      return route.fulfill({
        status: 403,
        headers: { ...cors, "content-type": "application/json" },
        body: JSON.stringify({
          code: "42501",
          message: "Admin access required",
        }),
      });
    await route.fulfill({
      headers: { ...cors, "content-type": "application/json" },
      body: JSON.stringify(STATS(days)),
    });
  });
  return asked;
}

test.describe("website visits", () => {
  test.afterEach(() => expect(errors).toEqual([]));

  test("each page counts one view, and a visitor once a day", async ({
    page,
  }) => {
    await serveSite(page);
    const { calls, heads } = await countCalls(page);
    await page.goto(LIVE, { referer: "https://www.google.com/search?q=x" });
    // Nothing until someone is there: a robot that only renders the page
    // never moves, taps or types.
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(300);
    expect(calls).toEqual([]);
    await touch(page);
    await expect.poll(() => calls.length).toBe(1);
    // Once a page, however much they move.
    await touch(page);
    await page.keyboard.press("Shift");
    expect(calls[0]).toEqual({
      p_path: "/",
      p_source: "google.com",
      p_new_today: true,
    });
    // Only the public key, and nothing about the visitor.
    const sent = heads[0].headers();
    expect(sent.apikey).toBe("sb_publishable_test");
    expect(sent.authorization).toBeUndefined();
    expect(sent.cookie).toBeUndefined();

    // A second page the same day: a view, not a new visitor.
    await page.goto(`${LIVE}privacy/`, { referer: LIVE });
    await page.keyboard.press("Tab");
    await expect.poll(() => calls.length).toBe(2);
    expect(calls[1]).toEqual({
      p_path: "/privacy/",
      p_source: "internal",
      p_new_today: false,
    });
    // A campaign tag names its source; Support and Account count too.
    await page.goto(`${LIVE}support/?utm_source=Instagram`);
    await touch(page);
    await expect.poll(() => calls.length).toBe(3);
    await page.goto(`${LIVE}account/`);
    await touch(page);
    await expect.poll(() => calls.length).toBe(4);
    expect(calls[2]).toMatchObject({
      p_path: "/support/",
      p_source: "instagram",
    });
    expect(calls[3]).toMatchObject({ p_path: "/account/", p_source: "" });
    // A new Pacific day counts the visitor again.
    await page.evaluate(() =>
      localStorage.setItem("ea-visit-day", "2020-01-01"),
    );
    await page.goto(LIVE);
    await touch(page);
    await expect.poll(() => calls.length).toBe(5);
    expect(calls[4]).toMatchObject({ p_new_today: true, p_source: "" });
  });

  test("an automated browser counts nothing", async ({ page }) => {
    await serveSite(page);
    await page.addInitScript(() =>
      Object.defineProperty(Navigator.prototype, "webdriver", {
        get: () => true,
      }),
    );
    const { calls } = await countCalls(page);
    await page.goto(LIVE);
    await page.waitForLoadState("networkidle");
    await touch(page);
    await page.waitForTimeout(300);
    expect(calls).toEqual([]);
  });

  for (const [name, ua] of [
    [
      "Googlebot",
      "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.8127.88 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    ],
    [
      "GoogleOther",
      "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.8127.88 Mobile Safari/537.36 (compatible; GoogleOther)",
    ],
    [
      "Claude",
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-User/1.0; +Claude-User@anthropic.com)",
    ],
    [
      "a headless browser",
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36",
    ],
  ])
    test(`${name} counts nothing, even when it moves`, async ({ browser }) => {
      const context = await browser.newContext({ userAgent: ua });
      const page = await context.newPage();
      try {
        await serveSite(page);
        const { calls } = await countCalls(page);
        await page.goto(LIVE);
        await page.waitForLoadState("networkidle");
        await touch(page);
        await page.goto(`${LIVE}iphone/`);
        await page.waitForTimeout(300);
        expect(calls).toEqual([]);
      } finally {
        await context.close();
      }
    });

  test("the iPhone short link counts at once, before it moves on", async ({
    page,
  }) => {
    await serveSite(page);
    // The App Store isn't reached from the harness.
    await page.route("https://apps.apple.com/**", (r) =>
      r.fulfill({ contentType: "text/html", body: "App Store" }),
    );
    const { calls } = await countCalls(page);
    await page.goto(`${LIVE}iphone/?utm_source=ig`);
    await expect.poll(() => calls.length).toBe(1);
    expect(calls[0]).toEqual({
      p_path: "/iphone/",
      p_source: "ig",
      p_new_today: true,
    });
  });

  // The badge and Get the app go straight to the App Store (22 Dec 2026):
  // the tap counts where those visits counted when they went through
  // /iphone/, so the stats page's line carries on.
  test("a tap on an App Store link counts as the short link's visit", async ({
    page,
  }) => {
    await serveSite(page);
    await page.route("https://apps.apple.com/**", (r) =>
      r.fulfill({ contentType: "text/html", body: "App Store" }),
    );
    const { calls } = await countCalls(page);
    await page.goto(LIVE);
    await page.locator(".store-badge").click();
    await page.waitForURL("https://apps.apple.com/**");
    await expect.poll(() => calls.length).toBe(2);
    expect(calls).toEqual([
      { p_path: "/", p_source: "", p_new_today: true },
      { p_path: "/iphone/", p_source: "internal", p_new_today: false },
    ]);
    // A link elsewhere counts nothing more.
    await page.goto(LIVE);
    await page.locator('.nav a[href="#mobile"]').click();
    await expect.poll(() => calls.length).toBe(3);
    await page.waitForTimeout(300);
    expect(calls).toHaveLength(3);
    // The short link's own button isn't counted twice.
    await page.goto(`${LIVE}iphone/`);
    await page.locator(".go-page .btn").click();
    await page.waitForURL("https://apps.apple.com/**");
    await page.waitForTimeout(300);
    expect(calls).toHaveLength(4);
  });

  test("an admin's device stops counting once it opens the stats page", async ({
    page,
  }) => {
    await serveSite(page);
    await signIn(page);
    await fakeStats(page, "admin");
    const { calls } = await countCalls(page);
    await page.goto(LIVE);
    await touch(page);
    await expect.poll(() => calls.length).toBe(1);
    await page.goto(`${LIVE}stats/`);
    await expect(page.locator("#st-on")).toBeVisible();
    expect(calls).toHaveLength(1);
    await page.goto(LIVE);
    await page.waitForLoadState("networkidle");
    await touch(page);
    await page.goto(`${LIVE}privacy/`);
    await touch(page);
    await page.waitForTimeout(300);
    expect(calls).toHaveLength(1);
  });

  test("the stats page sends a signed-out visitor to sign in", async ({
    page,
  }) => {
    await serveSite(page);
    await countCalls(page);
    await page.goto(`${LIVE}stats/`);
    await expect(page.locator("#st-signin")).toBeVisible();
    await expect(page.locator("#st-signin a")).toHaveAttribute(
      "href",
      "/account/",
    );
  });

  test("the stats page refuses an account that isn't an admin", async ({
    page,
  }) => {
    await serveSite(page);
    await signIn(page);
    await fakeStats(page, "denied");
    await page.goto(`${LIVE}stats/`);
    await expect(page.locator("#st-denied")).toBeVisible();
    await expect(page.locator("#st-on")).toBeHidden();
  });

  for (const size of [
    { width: 667, height: 375 },
    { width: 844, height: 390 },
    { width: 390, height: 844 },
    { width: 1280, height: 800 },
  ])
    test(`the stats page shows an admin the counts at ${size.width}×${size.height}`, async ({
      page,
    }, testInfo) => {
      await page.setViewportSize(size);
      await serveSite(page);
      await signIn(page);
      const asked = await fakeStats(page, "admin");
      await page.goto(`${LIVE}stats/`);
      await expect(page.locator("#st-on")).toBeVisible();
      expect(asked).toEqual([30]);
      await expect(page.locator("#st-today")).toHaveText(
        String(STATS(30).days.at(-1)!.visitors),
      );
      await expect(page.locator("#st-chart .bar")).toHaveCount(COUNTED);
      await expect(page.locator("#st-chart .bar.is-today")).toHaveCount(1);
      await expect(page.locator("#st-store")).toHaveText("58");
      await expect(page.locator("#st-pages tbody tr").first()).toContainText(
        "Home",
      );
      // One source's addresses are one line, the most visitors first.
      const sources = page.locator("#st-sources tbody tr");
      await expect(sources.nth(0)).toHaveText("Google102149");
      await expect(sources.nth(2)).toHaveText("Instagram4053");
      await expect(page.locator("#st-split li")).toHaveText([
        "Search38%",
        "Direct38%",
        "Social15%",
        "The game7%",
        "Other sites2%",
      ]);
      // One kind, one color: in the bar, its legend and its lines.
      const fill = (where: string) =>
        page
          .locator(where)
          .first()
          .evaluate((el) => {
            const s = getComputedStyle(el);
            return el instanceof SVGElement ? s.fill : s.backgroundColor;
          });
      const social = await fill('.st-part[data-kind="social"]');
      expect(await fill('.st-legend [data-kind="social"] svg')).toBe(social);
      expect(await fill('#st-sources [data-kind="social"] .st-fill')).toBe(
        social,
      );
      await expect(page.locator('[data-days="30"]')).toHaveAttribute(
        "aria-pressed",
        "true",
      );

      // Nothing wider than the screen; every control a full touch target.
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      for (const b of await page.locator("[data-days]").all()) {
        const box = (await b.boundingBox())!;
        expect(box.height).toBeGreaterThanOrEqual(44);
      }
      // The three range buttons share one size.
      const widths = await page
        .locator("[data-days]")
        .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width));
      expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1);
      // The four numbers stand on one line in each row, and no word in the
      // tiles or lists is cut by its box.
      const numbers = await page
        .locator(".stats-num")
        .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
      const tileRows = numbers.length / (size.width < 600 ? 2 : 4);
      expect(new Set(numbers.map(Math.round)).size).toBe(tileRows);
      const cut = await page
        .locator(".stats-tile, .stats-tile p, .st-name, .st-legend li")
        .evaluateAll((els) =>
          els
            .filter((e) => e.scrollWidth > e.clientWidth + 1)
            .map((e) => e.textContent),
        );
      expect(cut).toEqual([]);
      // Numbers right-aligned in their column.
      const rights = await page
        .locator("#st-pages tbody td:last-child")
        .evaluateAll((els) =>
          els.map((e) => Math.round(e.getBoundingClientRect().right)),
        );
      expect(new Set(rights).size).toBe(1);
      await snap(page, testInfo, `stats-${size.width}x${size.height}`);

      await page.locator("#st-sources").scrollIntoViewIfNeeded();
      await snap(page, testInfo, `stats-${size.width}x${size.height}-tables`);
      // What is and isn't counted, read in full under the tables.
      await page.locator(".stats-note").scrollIntoViewIfNeeded();
      await expect(page.locator(".stats-note")).toContainText("aren't counted");
      await snap(page, testInfo, `stats-${size.width}x${size.height}-note`);

      // A bar's tooltip names its day and counts, inside the chart's card.
      await page.locator("#st-chart .bar").last().hover();
      await expect(page.locator(".stats-tip")).toBeVisible();
      await expect(page.locator(".stats-tip")).toContainText("Dec 1, 2026");
      const tip = (await page.locator(".stats-tip").boundingBox())!;
      const chart = (await page.locator("#st-chart").boundingBox())!;
      expect(tip.x).toBeGreaterThanOrEqual(chart.x - 1);
      expect(tip.x + tip.width).toBeLessThanOrEqual(chart.x + chart.width + 1);
      await snap(page, testInfo, `stats-${size.width}x${size.height}-tip`);

      // Another period asks again, and is kept for next time.
      await page.click('[data-days="7"]');
      await expect(page.locator("#st-chart .bar")).toHaveCount(7);
      expect(asked).toEqual([30, 7]);
      await page.reload();
      await expect(page.locator("#st-chart .bar")).toHaveCount(7);
    });
});
