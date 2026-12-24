import { expect, test, type Page } from "@playwright/test";
import { LOCALES } from "../../apps/client/src/i18n/all";
import { openLobby, settle, snap } from "./helpers";
import { DEAL, itemWords, wordProblems } from "./item-words";

// The Shop on Poster on a tablet held sideways (an iPad: a touch screen
// taller than a phone, so the phone hit areas of ui/phone-fit.css don't
// apply). Two bugs at 1024×768:
// - the four Anton tabs didn't fit beside Shop | Wardrobe, and Collections
//   sat hidden under the close button;
// - the stage's buttons (Entrance / Victory / Ultimate, Hold to compare, the
//   Awakening stages I / II / III) and Shop | Wardrobe were 32-34 px tall.
// Every control is probed through elementFromPoint, so a hit area counts.
const SIZES = [
  { width: 1024, height: 768 },
  { width: 1180, height: 820 },
];

async function openShop(page: Page) {
  const errors = await openLobby(page);
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  await expect(page.locator(".fit-room[data-fit-mode='shop']")).toBeVisible();
  await page.waitForTimeout(600);
  // The Shop opens from scale(0.985), and on CI its open animation can
  // still stand at its first frame 600 ms on: a 48 px tab then measures
  // 47.28 px (main's full run 50140776778 and the issue #1419, 17 Dec 2026).
  await settle(page);
  return errors;
}

for (const size of SIZES)
  test(`the tablet Shop: all four tabs show and every control takes a finger at ${size.width}x${size.height}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: size,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await openShop(page);
      await expect(page.locator(".fit-awaken .ui-btn")).toHaveCount(3);
      const report = await page.evaluate(() => {
        const close = document
          .querySelector(".fit-head .ui-close")!
          .getBoundingClientRect();
        const tabs = [
          ...document.querySelectorAll<HTMLElement>(
            ".fit-head .ui-tabs > button[role='tab']",
          ),
        ].map((t) => {
          const r = t.getBoundingClientRect();
          const e = document.elementFromPoint(
            r.left + r.width / 2,
            r.top + r.height / 2,
          );
          return {
            name: t.textContent!.trim(),
            reachable: e === t || t.contains(e),
            clearOfClose: r.right <= close.left || r.top >= close.bottom,
          };
        });
        const reach = [
          ...document.querySelectorAll<HTMLElement>(
            ".fit-head .ui-seg > button, .fit-head .ui-tabs > button, .fit-plays .ui-btn, .fit-stage-tools .ui-btn",
          ),
        ].map((b) => {
          const r = b.getBoundingClientRect(),
            cx = r.left + r.width / 2,
            cy = r.top + r.height / 2;
          const hits = (x: number, y: number) => {
            const e = document.elementFromPoint(x, y);
            return e === b || b.contains(e);
          };
          let down = 0,
            across = 0;
          for (let y = r.top - 20; y < r.bottom + 20; y++)
            if (hits(cx, y)) down++;
          for (let x = r.left - 20; x < r.right + 20; x++)
            if (hits(x, cy)) across++;
          return { name: b.textContent!.trim(), down, across };
        });
        return { tabs, reach };
      });
      expect(report.tabs.map((t) => t.name)).toEqual([
        expect.stringContaining("Today"),
        "Skins",
        "Mythic Hall",
        "Collections",
        "Pets",
      ]);
      for (const t of report.tabs) {
        expect(t.reachable, `${t.name} takes a tap`).toBe(true);
        expect(t.clearOfClose, `${t.name} clear of the close button`).toBe(
          true,
        );
      }
      expect(report.reach.length).toBeGreaterThanOrEqual(10);
      for (const r of report.reach) {
        expect(r.down, `${r.name} hit area down`).toBeGreaterThanOrEqual(44);
        expect(r.across, `${r.name} hit area across`).toBeGreaterThanOrEqual(
          44,
        );
      }
      await snap(page, info, `poster-shop-tablet-${size.width}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// Every Shop tab keeps a finger's room on a tablet, past the 44 px floor:
// at least 48 px across (the Pets tab sat at 43-44 px and failed above on
// CI, 17 Dec), and all five fit beside Close without the row scrolling
// (Vietnamese's "Điện Thần thoại" pushed it 20 px past Close at 1024 px).
// Mythic Hall says its short word on a tablet, as on a phone, and each
// word sits in the middle of its tab, so the gaps between them are even.
// Japanese pushed Pets 29 px past the row at 1024 px, and Korean's one-letter
// Pets was 41 px on the largest iPad, where Mythic Hall has room for its long
// words (24 Dec).
for (const size of [...SIZES, { width: 1366, height: 1024 }])
  for (const { id: lang } of LOCALES)
    test(`the tablet Shop's tabs each keep 48 px and fit beside Close (${lang}, ${size.width}x${size.height})`, async ({
      browser,
    }, info) => {
      const context = await browser.newContext({
        viewport: size,
        isMobile: true,
        hasTouch: true,
      });
      try {
        const page = await context.newPage();
        if (lang !== "en")
          await page.addInitScript(
            (id) => localStorage.setItem("ea-locale", id),
            lang,
          );
        const errors = await openShop(page);
        const row = await page.evaluate(() => {
          const tabs =
            document.querySelector<HTMLElement>(".fit-head .ui-tabs")!;
          const close = document
            .querySelector(".fit-head .ui-close")!
            .getBoundingClientRect();
          const buttons = [
            ...tabs.querySelectorAll<HTMLElement>("button[role='tab']"),
          ];
          return {
            narrow: buttons
              .map((b) => ({
                name: b.innerText.trim(),
                width: b.getBoundingClientRect().width,
              }))
              .filter((b) => b.width < 48 - 0.5),
            heights: [
              ...new Set(
                buttons.map((b) =>
                  Math.round(b.getBoundingClientRect().height),
                ),
              ),
            ],
            scrolls: tabs.scrollWidth - tabs.clientWidth,
            pastClose: Math.max(
              0,
              ...buttons.map(
                (b) => b.getBoundingClientRect().right - close.left,
              ),
            ),
            // Each word's middle against its tab's (the words' own boxes,
            // read through a range over the button's text).
            offCentre: buttons
              .map((b) => {
                const range = document.createRange();
                range.selectNodeContents(b);
                const words = [...range.getClientRects()].filter(
                  (r) => r.width > 0,
                );
                const left = Math.min(...words.map((r) => r.left)),
                  right = Math.max(...words.map((r) => r.right)),
                  box = b.getBoundingClientRect();
                return {
                  name: b.innerText.trim(),
                  off:
                    Math.round(
                      ((left + right) / 2 - (box.left + box.right) / 2) * 10,
                    ) / 10,
                };
              })
              .filter((b) => Math.abs(b.off) > 1),
            // Mythic Hall is two parts (one hides on a tablet): where both
            // show, the tab's own gap must not part a name with no space.
            parted: buttons
              .filter(
                (b) =>
                  b.querySelector(".fit-tab-more")?.getClientRects().length,
              )
              .map((b) => {
                const range = document.createRange();
                range.selectNodeContents(b);
                const shown = range.getBoundingClientRect().width,
                  plain = document.createElement("span");
                plain.style.whiteSpace = "nowrap";
                plain.textContent = b.textContent;
                b.append(plain);
                const whole = plain.getBoundingClientRect().width;
                plain.remove();
                return shown - whole;
              }),
            more: [...tabs.querySelectorAll<HTMLElement>(".fit-tab-more")].some(
              (m) => m.getBoundingClientRect().width > 0,
            ),
          };
        });
        expect(row.narrow, "tabs under 48 px").toEqual([]);
        expect(row.offCentre, "words off their tab's middle").toEqual([]);
        // Neighbouring tabs: one height.
        expect(row.heights).toHaveLength(1);
        expect(row.scrolls, "the tab row scrolls").toBeLessThanOrEqual(0);
        expect(
          row.pastClose,
          "a tab reaches past Close's left",
        ).toBeLessThanOrEqual(0.5);
        for (const extra of row.parted)
          expect(extra, "a gap inside Mythic Hall's name").toBeLessThan(1);
        expect(row.more, "Mythic Hall's long words shown").toBe(
          size.width > 1200,
        );
        await snap(page, info, `poster-shop-tablet-tabs-${lang}-${size.width}`);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

// The deal of the day reads in full whatever the deal is: at 1024x768 the
// card cut the line of 439 of the 554 things the Shop sells and the name of
// 327 (English, 23 Dec 2026), and at 1440x900 still 91 lines. A phone's card
// shows no line; at 667x375 it cut 43 names in Vietnamese and 73 in Japanese.
for (const { id: lang } of LOCALES)
  test(`the deal's name and line read in full on a phone, a tablet and a desktop (${lang})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: SIZES[0],
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await page.addInitScript(
        (id) => localStorage.setItem("ea-locale", id),
        lang,
      );
      const errors = await openShop(page);
      const words = itemWords(lang);
      for (const size of [
        { width: 667, height: 375 },
        { width: 844, height: 390 },
        { width: 852, height: 393 },
        ...SIZES,
        { width: 1366, height: 1024 },
        { width: 1440, height: 900 },
      ]) {
        await page.setViewportSize(size);
        await settle(page);
        expect
          .soft(
            await wordProblems(page, DEAL, words),
            `${size.width}x${size.height}`,
          )
          .toEqual([]);
        await snap(page, info, `poster-shop-deal-${lang}-${size.width}`);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// The Wardrobe, on a tablet and a phone: the bar's fighter name ends before
// Revert (VOLTKIT ran under it at 1024x768), and the slot and fighter labels
// read in full ("Storm …", "Wombol…", ENTRANCE touching VICTORY).
for (const size of [
  { width: 1024, height: 768, phone: false },
  { width: 1180, height: 820, phone: false },
  { width: 844, height: 390, phone: true },
])
  test(`the Wardrobe's labels read in full and its bar's name clears Revert at ${size.width}x${size.height}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await openShop(page);
      await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
      await expect(
        page.locator(".fit-room[data-fit-mode='wardrobe']"),
      ).toBeVisible();
      await page.waitForTimeout(600);
      await settle(page);
      const report = await page.evaluate(() => {
        const name = document
          .querySelector(".fit-foot-text .ui-h")!
          .getBoundingClientRect();
        const revert = document
          .querySelector("[data-fit-revert]")!
          .getBoundingClientRect();
        const cut = [
          ...document.querySelectorAll<HTMLElement>(
            ".fit-fighter > span:last-child, .fit-slot small, .fit-slot b, .fit-foot-text .ui-h",
          ),
        ]
          .filter(
            (e) =>
              e.scrollWidth > e.clientWidth + 0.5 ||
              e.scrollHeight > e.clientHeight + 1,
          )
          .map((e) => e.textContent!.trim());
        const slots = [
          ...document.querySelectorAll<HTMLElement>(".fit-slot small"),
        ].map((e) => e.getBoundingClientRect());
        let overlaps = 0;
        for (let i = 1; i < slots.length; i++) {
          const a = slots[i - 1],
            b = slots[i];
          if (Math.abs(a.top - b.top) < 2 && a.right > b.left) overlaps++;
        }
        return { gap: revert.left - name.right, cut, overlaps };
      });
      expect(report.gap, "the name ends before Revert").toBeGreaterThan(0);
      expect(report.cut, "labels cut short").toEqual([]);
      expect(report.overlaps, "slot labels touching").toBe(0);
      await snap(page, info, `poster-wardrobe-${size.width}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
