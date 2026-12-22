import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { cupPrize } from "../../packages/shared/src/weekend-cup";
import { openLobby, settle, skipTour, snap } from "./helpers";
import { settled, spills } from "./ui-checks";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// The Weekend Cup (docs/weekend-cup.md): Ranks → Cup shows the weekend's
// state (on in Golden Hour, or the next one), your line, what each place
// pays, the table and the rules. Looked at on the small phones first, box
// by box, then the Dynamic Island and a desktop; the longest languages at
// 667x375. The table comes from GET /api/cup, answered here (the harness's
// fake API doesn't know it).
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true, island: false },
  { name: "844x390", width: 844, height: 390, phone: true, island: false },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    island: true,
  },
  { name: "1440x900", width: 1440, height: 900, phone: false, island: false },
];
type Size = (typeof SIZES)[number];
// Saturday 5 Dec 2026, 7 PM Pacific: Golden Hour, the Cup on.
const SAT_7PM = Date.parse("2026-12-06T03:00:00Z");
// Wednesday 9 Dec, noon Pacific: between weekends.
const WED_NOON = Date.parse("2026-12-09T20:00:00Z");

const LIVE = {
  week: "2026-12-04",
  rows: [
    {
      place: 1,
      name: "Maximiliano",
      avatar: null,
      points: 21,
      wins: 6,
      matches: 9,
    },
    {
      place: 2,
      name: "tester",
      avatar: null,
      points: 13,
      wins: 3,
      matches: 7,
      me: true,
    },
    { place: 3, name: "Kai", avatar: null, points: 9, wins: 2, matches: 5 },
    { place: 4, name: "Mina", avatar: null, points: 5, wins: 1, matches: 3 },
    { place: null, name: "Rae", avatar: null, points: 3, wins: 1, matches: 1 },
  ],
  me: { place: 2, points: 13, wins: 3, matches: 7 },
  last: {
    week: "2026-11-27",
    winner: "Kai",
    mine: { place: 2, coins: 200, shards: 10 },
  },
};
const BETWEEN = {
  week: "2026-12-11",
  rows: [],
  me: null,
  last: { week: "2026-12-04", winner: "Maximiliano", mine: null },
};

async function open(
  page: Page,
  size: Size,
  o: { lang?: Locale; now: number; cup: unknown },
) {
  await skipTour(page);
  await page.addInitScript(
    ({ lang, now, me }) => {
      if (lang) localStorage.setItem("ea-locale", lang);
      const w = window as any;
      w.__serverTime = now;
      try {
        // No "Unlocked" dialog over the Lobby.
        localStorage.setItem(`arena-unlocks:${me}`, "99");
      } catch {
        /* No storage. */
      }
    },
    {
      lang: o.lang ?? null,
      now: o.now,
      me: "11111111-1111-4111-8111-111111111111",
    },
  );
  const errors = await openLobby(page);
  if (size.island) await setInsets(page, ISLAND);
  // GET /api/cup, outside the harness's fake API.
  await page.evaluate((cup) => {
    const before = window.fetch;
    window.fetch = (input, init) => {
      const url = String(input instanceof Request ? input.url : input);
      return /\/api\/cup(\?|$)/.test(new URL(url, location.href).pathname)
        ? Promise.resolve(
            new Response(JSON.stringify(cup), {
              status: 200,
              headers: { "Content-Type": "application/json" },
            }),
          )
        : before(input, init);
    };
  }, o.cup);
  await page.click('.lobby-rail [data-lobby-action="ranks"]');
  const panel = page.locator(".ranks-panel");
  await expect(panel).toBeVisible();
  await panel.locator('[data-ui-scope="cup"]').click();
  await expect(panel.locator("[data-ranks-cup]")).toBeVisible();
  return errors;
}

async function fits(page: Page, info: TestInfo, size: Size, shot: string) {
  const root = ".ranks-panel";
  await settled(page, root);
  await snap(page, info, shot);
  expect(
    await layoutProblems(page, {
      inset: size.island ? ISLAND : undefined,
      phone: size.phone,
    }),
  ).toEqual([]);
  expect(await spills(page, root)).toEqual([]);
  // No word cut with "…" (names may be, as on every board).
  const cut = await page.evaluate((root) => {
    const out: string[] = [];
    for (const el of Array.from(
      document.querySelectorAll<HTMLElement>(`${root} *`),
    )) {
      if (!el.offsetParent || el.matches(".rk-name b, .sr-only")) continue;
      const own = Array.from(el.childNodes).some(
        (n) => n.nodeType === 3 && n.textContent!.trim(),
      );
      if (!own) continue;
      const cs = getComputedStyle(el);
      if (cs.textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth)
        out.push(el.textContent!.trim().slice(0, 40));
    }
    return out;
  }, root);
  expect(cut, "words cut with …").toEqual([]);
  // The tabs: five, each label whole inside its button, one height. (The
  // pressed tab's slanted block overflows on purpose: measure the words.)
  const tabs = await page
    .locator(`${root} .ui-seg > button`)
    .evaluateAll((els) =>
      els.map((e) => {
        const range = document.createRange();
        range.selectNodeContents(e);
        const text = range.getBoundingClientRect();
        const box = e.getBoundingClientRect();
        return {
          h: Math.round(box.height),
          cut: text.left < box.left - 0.5 || text.right > box.right + 0.5,
        };
      }),
    );
  expect(tabs).toHaveLength(5);
  expect(tabs.every((t) => !t.cut)).toBe(true);
  expect(new Set(tabs.map((t) => t.h)).size).toBe(1);
}

/** The Cup frame's preview: in the safe area, words whole, a 44 px close. */
async function framePreview(page: Page, size: Size, lang: Locale = "en") {
  const preview = page.locator("[data-item-preview] .item-preview");
  await expect(preview).toBeVisible();
  await expect(preview.locator(".ip-name")).toHaveText(
    MESSAGES[lang]["shop.reward.weekend-cup-frame"],
  );
  await expect(
    preview.locator(
      '.ip-art .raid-cosmetic-preview[data-cosmetic="weekend-cup-frame"]',
    ),
  ).toBeVisible();
  await expect(preview.locator(".ip-body")).toContainText(
    `${cupPrize(1).coins}`,
  );
  await settle(page);
  const b = (await preview.boundingBox())!;
  const inset = size.island ? ISLAND : { left: 0, right: 0, top: 0, bottom: 0 };
  expect(b.x).toBeGreaterThanOrEqual(inset.left - 0.5);
  expect(b.x + b.width).toBeLessThanOrEqual(size.width - inset.right + 0.5);
  expect(b.y).toBeGreaterThanOrEqual(inset.top - 0.5);
  expect(b.y + b.height).toBeLessThanOrEqual(size.height - inset.bottom + 0.5);
  const close = (await page.locator("[data-ip-close]").boundingBox())!;
  expect(close.width).toBeGreaterThanOrEqual(44);
  expect(close.height).toBeGreaterThanOrEqual(44);
  const cut = await preview.evaluate((m) =>
    [...m.querySelectorAll(".ip-body *")]
      .filter((t) => !t.closest(".ui-bar, svg, .sr-only"))
      .filter((t) => {
        const s = getComputedStyle(t);
        return (
          t.scrollWidth > t.clientWidth + 1 ||
          (s.overflowY !== "visible" && t.scrollHeight > t.clientHeight + 1)
        );
      })
      .map((t) => t.textContent),
  );
  expect(cut, "words cut in the preview").toEqual([]);
}

for (const size of SIZES)
  test(`the Cup on in Golden Hour: your place, prizes and the table at ${size.name}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      const errors = await open(page, size, { now: SAT_7PM, cup: LIVE });
      const cup = page.locator("[data-ranks-cup]");
      await expect(cup.locator(".rk-cup-head small.is-live")).toContainText(
        "left",
      );
      await expect(cup.locator(".rk-cup-you")).toContainText("#2");
      await expect(cup.locator(".rk-cup-you")).toContainText(
        `${cupPrize(2).coins} coins`,
      );
      await expect(cup.locator(".rk-cup-prizes li")).toHaveCount(4);
      const rows = cup.locator(".rk-cup-row");
      await expect(rows).toHaveCount(5);
      await expect(rows.nth(1)).toHaveClass(/is-me/);
      await expect(rows.nth(4).locator(".rk-place")).toHaveText("—");
      await expect(cup.locator(".rk-cup-last")).toContainText("Kai");
      // Points line up on the right edge, one column.
      const rights = await cup
        .locator(".rk-cup-points")
        .evaluateAll((els) =>
          els.map((e) => Math.round(e.getBoundingClientRect().right)),
        );
      expect(new Set(rights).size).toBe(1);
      // Rows: one height; touch-sized.
      const heights = await rows.evaluateAll((els) =>
        els.map((e) => Math.round(e.getBoundingClientRect().height)),
      );
      expect(new Set(heights).size).toBe(1);
      expect(heights[0]).toBeGreaterThanOrEqual(44);
      // What only 1st gets: your avatar in the Cup frame, a touch-sized
      // button as wide as the chips, the frame's ornaments inside its box.
      const champ = cup.locator(".rk-cup-champ");
      await expect(champ).toContainText("Weekend Cup frame");
      await expect(
        champ.locator('[data-cosmetic="weekend-cup-frame"]'),
      ).toBeVisible();
      const chips = await cup.locator(".rk-cup-prizes").boundingBox();
      const c = (await champ.boundingBox())!;
      expect(c.height).toBeGreaterThanOrEqual(44);
      expect(Math.abs(c.x - chips!.x)).toBeLessThan(1);
      expect(Math.abs(c.width - chips!.width)).toBeLessThan(1);
      const art = await champ.locator(".rk-cup-champ-art").evaluate((box) => {
        const b = box.getBoundingClientRect();
        const frame = box.querySelector(".portrait-frame")!;
        // The ring (::before) and the Cup (::after) as drawn.
        const ring = getComputedStyle(frame, "::before");
        const cup = getComputedStyle(frame, "::after");
        const f = frame.getBoundingClientRect();
        const inset = parseFloat(ring.top);
        return {
          box: { top: b.top, bottom: b.bottom, left: b.left, right: b.right },
          ring: {
            top: f.top + inset,
            bottom: f.bottom - inset,
            left: f.left + inset,
            right: f.right - inset,
          },
          cupTop: f.top + parseFloat(cup.top),
        };
      });
      expect(art.ring.left).toBeGreaterThanOrEqual(art.box.left - 0.5);
      expect(art.ring.right).toBeLessThanOrEqual(art.box.right + 0.5);
      expect(art.ring.bottom).toBeLessThanOrEqual(art.box.bottom + 0.5);
      expect(art.cupTop).toBeGreaterThanOrEqual(art.box.top - 0.5);
      await fits(page, info, size, `weekend-cup-live-${size.name}`);
      // The bottom of the panel scrolls into view whole: the rules.
      await cup.locator(".rk-cup-rules").scrollIntoViewIfNeeded();
      await snap(page, info, `weekend-cup-live-rules-${size.name}`);
      // It opens the frame's large preview, as the road's rewards do.
      await champ.click();
      await framePreview(page, size);
      await snap(page, info, `weekend-cup-frame-preview-${size.name}`);
      await page.keyboard.press("Escape");
      await expect(page.locator("[data-item-preview]")).toHaveCount(0);
      await expect(page.locator(".ranks-panel")).toBeVisible();
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

for (const size of [SIZES[0], SIZES[3]])
  test(`the Cup between weekends: the next Golden Hour and last weekend's champ at ${size.name}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      const errors = await open(page, size, { now: WED_NOON, cup: BETWEEN });
      const cup = page.locator("[data-ranks-cup]");
      await expect(cup.locator(".rk-cup-head small")).toContainText(
        "Next Golden Hour",
      );
      await expect(cup.locator(".rk-cup-head small.is-live")).toHaveCount(0);
      await expect(cup.locator(".rk-cup-empty")).toBeVisible();
      await expect(cup.locator(".rk-cup-last")).toContainText("Maximiliano");
      await fits(page, info, size, `weekend-cup-between-${size.name}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

for (const lang of ["vi", "es", "zh-Hans", "ja", "ko"] as Locale[])
  test(`the Cup in ${lang} fits at 667x375`, async ({ browser }, info) => {
    const size = SIZES[0];
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await open(page, size, { lang, now: SAT_7PM, cup: LIVE });
      await expect(page.locator(".rk-cup-head b")).toHaveText(
        MESSAGES[lang]["players.cup.title"],
      );
      await fits(page, info, size, `weekend-cup-${lang}-667x375`);
      // The Cup frame's preview reads whole in the language too.
      await page.locator(".rk-cup-champ").click();
      await framePreview(page, size, lang);
      await snap(page, info, `weekend-cup-frame-preview-${lang}-667x375`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
