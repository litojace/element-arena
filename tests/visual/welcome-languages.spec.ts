import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { openHub, settle, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";

// Getting in and learning, in every language (apps/client/src/i18n/areas/
// welcome.ts, docs/localization.md): the sign-in form (log in and sign up),
// the Lobby tour, How to play, Controls and Getting started, on the smallest
// phone held sideways, with the Dynamic Island, and on a desktop. Nothing
// runs sideways or out of the safe area, no button's or tab's words are cut,
// and what layoutProblems knows (equal buttons, a finger's reach) holds.
const LANGS: Locale[] = ["vi", "es", "zh-Hans", "ja", "ko"];
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
type Size = (typeof SIZES)[number];
const label = (s: Size) => `${s.width}x${s.height}${s.island ? "-island" : ""}`;
const NO_INSETS: Insets = { left: 0, right: 0, top: 0, bottom: 0 };

/**
 * Words that don't fit their box: a control or a title whose text runs past
 * its edge (or ends in an ellipsis), inside `root`.
 */
const cutWords = (page: Page, root: string, selectors: string) =>
  page.evaluate(
    ({ root, selectors }) =>
      Array.from(
        document.querySelectorAll<HTMLElement>(
          selectors
            .split(",")
            .map((s) => `${root} ${s.trim()}`)
            .join(","),
        ),
      )
        .filter((e) => e.getClientRects().length > 0)
        .filter(
          (e) =>
            e.scrollWidth >
            e.clientWidth +
              (getComputedStyle(e).textOverflow === "ellipsis" ? 0 : 1),
        )
        .map((e) => (e.textContent ?? "").trim().slice(0, 40)),
    { root, selectors },
  );

/** How far `selector` runs past the screen's (safe) sides, and sideways. */
const outside = (page: Page, selector: string, inset: Insets) =>
  page.evaluate(
    ({ selector, inset }) => {
      const e = document.querySelector<HTMLElement>(selector)!;
      const r = e.getBoundingClientRect();
      return {
        left: inset.left - r.left,
        right: r.right - (innerWidth - inset.right),
        top: -r.top,
        bottom: r.bottom - innerHeight,
        sideways: document.documentElement.scrollWidth - innerWidth,
      };
    },
    { selector, inset },
  );

async function context(
  browser: import("@playwright/test").Browser,
  size: Size,
) {
  return browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.phone,
    hasTouch: size.phone,
  });
}

async function inLanguage(page: Page, lang: Locale) {
  await page.addInitScript((id) => {
    localStorage.setItem("ea-locale", id);
  }, lang);
}

for (const lang of LANGS)
  for (const size of SIZES)
    test(`the sign-in form in ${lang} fits at ${label(size)}`, async ({
      browser,
    }, info) => {
      test.setTimeout(90_000);
      const ctx = await context(browser, size);
      try {
        const page = await ctx.newPage();
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(String(e)));
        await inLanguage(page, lang);
        // Signed out: the real front door and its forms (welcome.spec.ts).
        await page.route("**/stubs.ts*", async (route) => {
          const response = await route.fetch();
          await route.fulfill({
            response,
            body: (await response.text()).replace(
              "getSession: async () => ({ data: { session } })",
              "getSession: async () => ({ data: { session: null } })",
            ),
          });
        });
        await page.goto("/");
        await expect(page.locator(".auth-panel")).toBeVisible();
        await expect(page.locator("#server-startup")).toHaveCount(0);
        if (size.island) await setInsets(page, ISLAND);
        const m = MESSAGES[lang];
        const inset = size.island ? ISLAND : NO_INSETS;
        for (const mode of ["login", "signup"] as const) {
          await page
            .locator(`[data-auth-tab="${mode}"]`)
            .dispatchEvent("click");
          await expect(page.locator(".auth-panel")).toHaveAttribute(
            "data-mode",
            mode,
          );
          await expect(page.locator(".auth-submit")).toHaveText(
            m[mode === "login" ? "welcome.auth.login" : "welcome.auth.signup"],
          );
          await settle(page);
          const cut = await cutWords(
            page,
            ".auth-panel",
            "[data-auth-tab], .auth-submit, .auth-secondary, .auth-link, .auth-title, .auth-field > span, .auth-check span",
          );
          expect(cut, `${mode}: words cut`).toEqual([]);
          // Every box's hint whole (the guest's nickname box beside its button too).
          const fields = await page.evaluate(() => {
            const ctx = document.createElement("canvas").getContext("2d")!;
            return Array.from(
              document.querySelectorAll<HTMLInputElement>(".auth-panel input"),
            )
              .filter((i) => i.getClientRects().length > 0 && i.placeholder)
              .map((i) => {
                const s = getComputedStyle(i);
                ctx.font = s.font;
                // (An input's clientWidth leaves out more than its border.)
                const room =
                  i.getBoundingClientRect().width -
                  [
                    "borderLeftWidth",
                    "borderRightWidth",
                    "paddingLeft",
                    "paddingRight",
                  ]
                    .map((k) => parseFloat(s[k as "paddingLeft"]))
                    .reduce((x, y) => x + y, 0);
                return {
                  name: i.name,
                  fits: ctx.measureText(i.placeholder).width <= room + 3,
                };
              });
          });
          for (const f of fields) {
            expect(f.fits, `${mode}: ${f.name}'s hint whole`).toBe(true);
          }
          const o = await outside(page, ".auth-panel", inset);
          expect(o.left, `${mode} left`).toBeLessThanOrEqual(0.5);
          expect(o.right, `${mode} right`).toBeLessThanOrEqual(0.5);
          expect(o.sideways, `${mode} runs sideways`).toBeLessThanOrEqual(1);
          expect(
            await layoutProblems(page, { inset, phone: size.phone }),
          ).toEqual([]);
          await expectMarksWhole(
            page,
            `welcome-${lang}-${mode}-${label(size)}`,
          );
          await snap(page, info, `welcome-${lang}-${mode}-${label(size)}`);
        }
        expect(errors).toEqual([]);
      } finally {
        await ctx.close();
      }
    });

/** A new player at level 2: the tour comes up, Getting started has Go. */
async function newPlayer(page: Page) {
  await page.addInitScript(() => {
    const w = window as any;
    w.__economyPatch = {
      journey: {
        xp: 100,
        recent: [],
        season: {
          id: "2026-10",
          xp: 0,
          week: "2026-W43",
          goals: {},
          completed: [],
        },
        unlocked: [],
      },
    };
    w.__accountPatch = { title: null, titleColor: null };
  });
}

async function tour(page: Page, info: TestInfo, lang: Locale, size: Size) {
  const inset = size.island ? ISLAND : NO_INSETS;
  const bubble = page.locator(".tour-bubble");
  await expect(bubble).toBeVisible({ timeout: 20_000 });
  if (size.island) await setInsets(page, ISLAND);
  const m = MESSAGES[lang];
  await expect(page.locator(".tour-skip")).toHaveText(m["welcome.tour.skip"]);
  for (let step = 0; step < 6; step++) {
    await settle(page);
    await page.waitForTimeout(100);
    const cut = await cutWords(page, ".tour-bubble", "button, .tour-title");
    expect(cut, `tour step ${step + 1}: words cut`).toEqual([]);
    const o = await outside(page, ".tour-bubble", inset);
    for (const side of ["left", "right", "top", "bottom"] as const)
      expect(o[side], `tour step ${step + 1} ${side}`).toBeLessThanOrEqual(0.5);
    if (step === 0 || step === 5) {
      await expectMarksWhole(
        page,
        `welcome-${lang}-tour${step + 1}-${label(size)}`,
      );
      await snap(page, info, `welcome-${lang}-tour${step + 1}-${label(size)}`);
    }
    const next = page.locator(".tour-next");
    if ((await next.textContent()) === m["welcome.tour.done"]) break;
    await next.click();
  }
  // Got it (or Skip, if a step was passed over) ends it.
  if (await page.locator(".hub-tour").count())
    await page.locator(".tour-next").click();
  await expect(page.locator(".hub-tour")).toHaveCount(0);
}

const DIALOG_WORDS =
  "h2, [role=tab], .htp-go, .htp-foot-btn, .htp-devices button, .htp-card h3, #controls-back, #controls-reset, .choice b, .controls-more summary, .binding-row > span, .binding";

async function dialogFits(page: Page, size: Size, what: string) {
  const inset = size.island ? ISLAND : NO_INSETS;
  await settle(page);
  expect(
    await cutWords(page, "#dialog", DIALOG_WORDS),
    `${what}: words cut`,
  ).toEqual([]);
  const o = await outside(page, "#dialog", inset);
  for (const side of ["left", "right", "top", "bottom"] as const)
    expect(o[side], `${what} ${side}`).toBeLessThanOrEqual(0.5);
  expect(o.sideways, `${what} runs sideways`).toBeLessThanOrEqual(1);
  const content = await page.evaluate(() => {
    const c = document.querySelector("#dialog .dialog-content");
    return c ? c.scrollWidth - c.clientWidth : 0;
  });
  expect(content, `${what}: the dialog runs sideways`).toBeLessThanOrEqual(1);
  expect(
    await layoutProblems(page, { inset, phone: size.phone }),
    what,
  ).toEqual([]);
}

for (const lang of LANGS)
  for (const size of SIZES)
    test(`the tour, How to play, Controls and Getting started in ${lang} fit at ${label(size)}`, async ({
      browser,
    }, info) => {
      test.setTimeout(150_000);
      const ctx = await context(browser, size);
      try {
        const page = await ctx.newPage();
        await newPlayer(page);
        await inLanguage(page, lang);
        const errors = await openHub(page);
        const m = MESSAGES[lang];
        await tour(page, info, lang, size);
        const name = label(size);

        // How to play: its first tab, the longest cards, and Controls.
        await page.locator("#home-settings").click();
        await page.locator('[data-settings-tab="help"]').click();
        await page.locator("#settings-howto").click();
        await expect(page.locator("#dialog .dialog-toolbar > h2")).toHaveText(
          m["welcome.help.title"],
        );
        for (const topic of ["basics", "social", "controls"]) {
          await page.locator(`[data-htp-topic="${topic}"]`).click();
          await expect(
            page.locator(`[data-htp-topic="${topic}"]`),
          ).toHaveAttribute("aria-selected", "true");
          await dialogFits(page, size, `How to play: ${topic}`);
          await expectMarksWhole(page, `welcome-${lang}-htp-${topic}-${name}`);
          await snap(page, info, `welcome-${lang}-htp-${topic}-${name}`);
        }
        await page.keyboard.press("Escape");
        await expect(page.locator("#dialog")).not.toHaveAttribute("open");

        // Settings → Help → Controls (a phone: touch first, the rest folded).
        await page.locator("#home-settings").click();
        await page.locator('[data-settings-tab="help"]').click();
        await page.locator("#open-controls").click();
        await expect(page.locator("#controls-back")).toBeVisible();
        const more = page.locator("#dialog .controls-more");
        if (await more.count()) {
          await dialogFits(page, size, "Controls");
          await expectMarksWhole(page, `welcome-${lang}-controls-${name}`);
          await snap(page, info, `welcome-${lang}-controls-${name}`);
          await more.evaluate((d) => ((d as HTMLDetailsElement).open = true));
        }
        await dialogFits(page, size, "Controls, keys");
        await expectMarksWhole(page, `welcome-${lang}-controls-keys-${name}`);
        await snap(page, info, `welcome-${lang}-controls-keys-${name}`);
        await page.locator("#controls-back").click();
        await page.keyboard.press("Escape");
        await expect(page.locator("#dialog")).not.toHaveAttribute("open");

        // Getting started (Settings → Help).
        await page.locator("#home-settings").click();
        await page.locator('[data-settings-tab="help"]').click();
        await page.locator("#settings-guide").click();
        const guide = page.locator("[data-guide]");
        await expect(guide).toBeVisible();
        await expect(guide.locator(".ui-title, h2").first()).toHaveText(
          m["welcome.guide.title"],
        );
        await settle(page);
        expect(
          await cutWords(
            page,
            "[data-guide]",
            ".ui-btn, .ui-tag, .guide-step-text b, .ui-title",
          ),
          "Getting started: words cut",
        ).toEqual([]);
        expect(
          await layoutProblems(page, {
            inset: size.island ? ISLAND : NO_INSETS,
            phone: size.phone,
          }),
        ).toEqual([]);
        await expectMarksWhole(page, `welcome-${lang}-guide-${name}`);
        await snap(page, info, `welcome-${lang}-guide-${name}`);
        expect(errors).toEqual([]);
      } finally {
        await ctx.close();
      }
    });
