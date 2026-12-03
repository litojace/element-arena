import { expect, test, type Page } from "@playwright/test";
import { LOCALES, MESSAGES, type Locale } from "../../apps/client/src/i18n";
import { openHub, settle, skipTour, snap } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

// Settings in every language (apps/client/src/i18n, docs/localization.md):
// what settings-tabs.spec holds in English holds in Vietnamese, Spanish,
// Chinese, Japanese and Korean too, on the smallest phone held sideways,
// with the Dynamic Island, and on a desktop. Each tab's word whole on the
// masthead; nothing scrolls or runs sideways; every row's control (with
// the Language button the picker adds) one size, a finger tall, its
// label whole, against its column's edge; no line cut off.
const LANGS: Locale[] = ["vi", "es", "zh-Hans", "ja", "ko"];
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
const label = (s: (typeof SIZES)[number]) =>
  `${s.width}x${s.height}${s.island ? "-island" : ""}`;
const TABS = ["game", "help", "account", "about"] as const;
const LANGUAGE_NAMES = Object.fromEntries(LOCALES.map((l) => [l.id, l.name]));

async function measure(page: Page) {
  await settle(page);
  return page.evaluate(() => {
    const content = document.querySelector("#dialog .dialog-content")!;
    const dialog = document.querySelector("#dialog")!.getBoundingClientRect();
    const close = document
      .querySelector("#dialog #close-dialog")!
      .getBoundingClientRect();
    const tabs = Array.from(
      document.querySelectorAll<HTMLElement>(
        "#dialog .dialog-toolbar [data-settings-tab]",
      ),
    ).map((t) => ({
      name: t.textContent,
      r: t.getBoundingClientRect().right,
      h: t.offsetHeight,
      whole: t.scrollWidth <= t.clientWidth,
    }));
    // Every row's control, on every tab (a tab out of sight keeps its
    // layout: data-pane-off).
    const controls = Array.from(
      document.querySelectorAll<HTMLElement>(
        "#dialog .settings-pane .st-row > :is(button, .prefs-choice):last-child",
      ),
    ).map((c) => {
      const r = c.getBoundingClientRect();
      const row = c.parentElement!.getBoundingClientRect();
      const words = c.querySelector("span") ?? c;
      return {
        id: c.id || c.className,
        kind: c.classList.contains("prefs-switch")
          ? "switch"
          : c.classList.contains("prefs-choice")
            ? "strip"
            : "button",
        w: c.offsetWidth,
        h: c.offsetHeight,
        edge: row.right - r.right,
        whole:
          c.scrollWidth <= c.clientWidth + 1 &&
          words.scrollWidth <= words.clientWidth + 1,
      };
    });
    // A title or a line that ends in an ellipsis or overflows its row.
    const cut = Array.from(
      document.querySelectorAll<HTMLElement>(
        "#dialog .settings-pane .st-row-text > :is(b, small), #dialog .prefs-card > h3",
      ),
    )
      .filter((e) => e.scrollWidth > e.clientWidth + 1)
      .map((e) => e.textContent);
    return {
      dialog: {
        l: dialog.left,
        r: dialog.right,
        t: dialog.top,
        b: dialog.bottom,
      },
      close: close.left,
      tabs,
      controls,
      cut,
      scroll: content.scrollHeight - content.clientHeight,
      sideways: content.scrollWidth - content.clientWidth,
    };
  });
}

for (const lang of LANGS)
  for (const size of SIZES)
    test(`Settings in ${lang} fits at ${label(size)}`, async ({
      browser,
    }, info) => {
      test.setTimeout(120_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        await skipTour(page);
        // As `?lang=` leaves it (i18n/index.ts): the language kept, the
        // picker offered.
        await page.addInitScript((id) => {
          localStorage.setItem("ea-locale", id);
        }, lang);
        const errors = await openHub(page);
        if (size.island) await setInsets(page, ISLAND);
        expect(await page.evaluate(() => document.documentElement.lang)).toBe(
          lang,
        );
        await page.locator("#home-settings").click();
        await expect(page.locator("#dialog .settings-screen")).toBeVisible();
        const m = MESSAGES[lang];
        await expect(page.locator("#dialog .dialog-toolbar > h2")).toHaveText(
          m["settings.title"],
        );
        await expect(page.locator("#settings-language")).toHaveText(
          LANGUAGE_NAMES[lang],
        );
        for (const tab of TABS) {
          await page.locator(`[data-settings-tab="${tab}"]`).click();
          await page.waitForTimeout(150);
          const r = await measure(page);
          expect(r.tabs.map((t) => t.name)).toEqual(
            TABS.map((t) => m[`settings.tab.${t}`]),
          );
          for (const t of r.tabs) {
            expect(t.h, `${t.name} tab height`).toBeGreaterThanOrEqual(44);
            expect(t.whole, `${t.name} tab's word whole`).toBe(true);
          }
          expect(r.tabs.at(-1)!.r).toBeLessThanOrEqual(r.close + 1);
          expect(r.dialog.l).toBeGreaterThanOrEqual(
            size.island ? ISLAND.left : 0,
          );
          expect(r.dialog.r).toBeLessThanOrEqual(
            size.width - (size.island ? ISLAND.right : 0),
          );
          expect(r.dialog.t).toBeGreaterThanOrEqual(0);
          expect(r.dialog.b).toBeLessThanOrEqual(size.height);
          expect(r.scroll, `${tab} scrolls`).toBeLessThanOrEqual(1);
          expect(r.sideways, `${tab} runs sideways`).toBeLessThanOrEqual(1);
          expect(r.cut, `${tab}: lines cut off`).toEqual([]);
          await snap(page, info, `settings-${lang}-${tab}-${label(size)}`);
        }
        const r = await measure(page);
        const buttons = r.controls.filter((c) => c.kind === "button");
        const switches = r.controls.filter((c) => c.kind === "switch");
        const spread = (xs: number[]) => Math.max(...xs) - Math.min(...xs);
        expect(
          spread(buttons.map((b) => b.w)),
          `button widths: ${buttons.map((b) => `${b.id} ${b.w}`).join(", ")}`,
        ).toBeLessThanOrEqual(1);
        expect(
          spread(switches.map((b) => b.w)),
          "switch widths",
        ).toBeLessThanOrEqual(1);
        expect(
          spread(r.controls.map((c) => c.h)),
          `heights: ${r.controls.map((c) => `${c.id} ${c.h}`).join(", ")}`,
        ).toBeLessThanOrEqual(1);
        for (const c of r.controls) {
          expect(c.h, `${c.id} a finger tall`).toBeGreaterThanOrEqual(43.5);
          expect(c.edge, `${c.id} at its column's edge`).toBeLessThanOrEqual(1);
          expect(c.whole, `${c.id}'s label whole`).toBe(true);
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

test("Language lists every language in its own words; picking one redraws Settings in it", async ({
  browser,
}, info) => {
  test.setTimeout(120_000);
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await skipTour(page);
    await page.addInitScript(() => {
      if (!localStorage.getItem("ea-locale"))
        localStorage.setItem("ea-locale", "en");
    });
    const errors = await openHub(page);
    await page.locator("#home-settings").click();
    await expect(page.locator("#dialog .dialog-toolbar > h2")).toHaveText(
      "Settings",
    );
    await page.locator("#settings-language").click();
    const choices = page.locator("#dialog [data-locale]");
    await expect(choices).toHaveText(LOCALES.map((l) => l.name));
    await expect(page.locator('[data-locale="en"]')).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await settle(page);
    const list = await page.evaluate(() => {
      const content = document.querySelector("#dialog .dialog-content")!;
      return {
        scroll: content.scrollHeight - content.clientHeight,
        buttons: Array.from(
          document.querySelectorAll<HTMLElement>("#dialog [data-locale]"),
        ).map((b) => ({
          id: b.dataset.locale,
          h: b.offsetHeight,
          w: b.offsetWidth,
          whole: b.scrollWidth <= b.clientWidth + 1,
        })),
      };
    });
    expect(list.scroll, "the list scrolls").toBeLessThanOrEqual(1);
    for (const b of list.buttons) {
      expect(b.h, `${b.id} a finger tall`).toBeGreaterThanOrEqual(44);
      expect(b.whole, `${b.id} whole`).toBe(true);
    }
    const widths = list.buttons.map((b) => b.w);
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
    await snap(page, info, "settings-language-list-667x375");
    await page.locator('[data-locale="vi"]').click();
    await expect(page.locator("#dialog .dialog-toolbar > h2")).toHaveText(
      "Cài đặt",
    );
    await expect(page.locator("#settings-language")).toHaveText("Tiếng Việt");
    expect(await page.evaluate(() => document.documentElement.lang)).toBe("vi");
    expect(await page.evaluate(() => localStorage.getItem("ea-locale"))).toBe(
      "vi",
    );
    await snap(page, info, "settings-language-picked-vi-667x375");
    // Kept for the next visit: tests/unit/i18n.test.ts.
    // And back to English, the back button in the language's words.
    await page.locator("#settings-language").click();
    await expect(page.locator("#language-back")).toHaveText("Cài đặt");
    await page.locator('[data-locale="en"]').click();
    await expect(page.locator("#dialog .dialog-toolbar > h2")).toHaveText(
      "Settings",
    );
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
