import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import {
  openHub,
  openPlayPanel,
  pushUntilBattle,
  settle,
  skipTour,
  snap,
  startPractice,
} from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";

// The front door and the Lobby's smaller pieces in every language
// (apps/client/src/i18n/areas/front/ and lobby/, docs/localization.md):
// the title screen, the Lobby/Plaza switch with the Plaza's padlock, the
// "Unlocked" sheet, the Party sheet and Solo test's panel, on the smallest
// phone held sideways, with the Dynamic Island, and on a desktop. What
// title-screen.spec, feature-unlocks.spec, lobby.spec and battle-settings
// .spec hold in English: no word cut or spilling out of its box, nothing
// outside the screen or its safe area. English runs too, as the baseline
// the others are held to (the title's words on its ink slab).
const LANGS: Locale[] = ["en", "vi", "es", "zh-Hans", "ja", "ko"];
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
type Size = (typeof SIZES)[number];
const label = (s: Size) => `${s.width}x${s.height}${s.island ? "-island" : ""}`;
const ACCOUNT = "11111111-1111-4111-8111-111111111111";

/**
 * Words that spill out of their box: wider than it, or taller than a box
 * that clips (a Vietnamese mark cut off at the top).
 */
function cut(page: Page, selectors: string) {
  // Measured in the game's own fonts, not the narrower fallback.
  return page.evaluate(async (selectors) => {
    await document.fonts.ready;
    const shown = (e: HTMLElement) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && !e.closest("[hidden]");
    };
    return Array.from(document.querySelectorAll<HTMLElement>(selectors))
      .filter(shown)
      .map((e) => {
        // A box with an ellipsis cuts its last word at even 1 px too wide.
        const ellipsis = getComputedStyle(e).textOverflow === "ellipsis";
        const wide = e.scrollWidth - e.clientWidth + (ellipsis ? 1 : 0);
        // A one-line box with an ellipsis reads a few px taller than its
        // line in any language ("tester" too); a cut mark is more.
        // English, the baseline, has no marks above its capitals to cut.
        const clips =
          document.documentElement.lang !== "en" &&
          getComputedStyle(e).overflowY !== "visible";
        const tall = clips ? e.scrollHeight - e.clientHeight - 3 : 0;
        return { e, wide, tall };
      })
      .filter(({ wide, tall }) => wide > 1 || tall > 1)
      .map(
        ({ e, wide, tall }) =>
          `${e.className || e.tagName}: ${e.textContent?.trim()} (+${wide}w +${tall}h)`,
      );
  }, selectors);
}

/** Boxes that leave the screen (or its safe area). */
function outside(page: Page, selectors: string, size: Size) {
  const inset = size.island
    ? { l: ISLAND.left, r: ISLAND.right }
    : { l: 0, r: 0 };
  return page.evaluate(
    ({ selectors, inset }) =>
      Array.from(document.querySelectorAll<HTMLElement>(selectors))
        .filter((e) => {
          const r = e.getBoundingClientRect();
          if (!r.width || !r.height || e.closest("[hidden]")) return false;
          return (
            r.left < inset.l - 0.5 ||
            r.right > innerWidth - inset.r + 0.5 ||
            r.top < -0.5 ||
            r.bottom > innerHeight + 0.5
          );
        })
        .map((e) => `${e.className || e.id}: ${e.textContent?.trim()}`),
    { selectors, inset },
  );
}

/** A line's code printed instead of the line, or a key shown as itself. */
const raw = (page: Page) =>
  page.evaluate(() => {
    const html = document.body.outerHTML;
    return [
      ...(html.match(/.{0,40}\$\{.{0,40}/g) ?? []),
      ...(html.match(/[>"](front|lobby)\.[a-z][\w.]*[<"]/g) ?? []),
    ];
  });

function context(browser: import("@playwright/test").Browser, size: Size) {
  return browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.phone,
    hasTouch: size.phone,
  });
}
const keep = (page: Page, lang: Locale) =>
  page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);

for (const lang of LANGS)
  for (const size of SIZES) {
    const m = MESSAGES[lang];
    const inset = size.island ? ISLAND : undefined;

    test(`the title screen in ${lang} at ${label(size)}`, async ({
      browser,
    }, info) => {
      test.setTimeout(120_000);
      const ctx = await context(browser, size);
      try {
        const page = await ctx.newPage();
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(String(e)));
        await keep(page, lang);
        await page.addInitScript((account) => {
          (window as any).__showTitle = true;
          localStorage.setItem("ea-graphics", "high");
          localStorage.setItem("ea-hub-scene", "lobby");
          localStorage.setItem(`arena-tour:${account}`, "done");
        }, ACCOUNT);
        await page.goto("/");
        await expect(page.locator("[data-title-card]")).toBeVisible({
          timeout: 30_000,
        });
        await expect(page.locator("#server-startup")).toHaveCount(0, {
          timeout: 60_000,
        });
        if (size.island) await setInsets(page, ISLAND);
        await expect(page.locator("#title-start")).toContainText(
          m["front.connecting"],
        );
        await expect
          .poll(
            async () => {
              await page.evaluate(() => (window as any).__sock.fire("connect"));
              return page.locator("#title-start").isEnabled();
            },
            { timeout: 20_000, intervals: [300, 800] },
          )
          .toBe(true);
        await expect(page.locator("#title-status")).toContainText(
          m["front.online"],
        );
        await expect(
          page.locator(`.title-prompt .for-${size.phone ? "touch" : "mouse"}`),
        ).toHaveText(m[size.phone ? "front.tap" : "front.click"]);
        await expect(page.locator(".title-brand .gate-kicker")).toHaveText(
          m["front.kicker"],
        );
        await expect(page.locator(".title-who small")).toContainText(
          m["front.switch"],
        );
        await settle(page);
        const words =
          ".title-prompt > span, .title-hint > span, .title-brand .gate-kicker, .title-who small, .title-name, .title-status, .title-build, .title-quick-btn > span:last-child";
        expect(await cut(page, words), "title words cut").toEqual([]);
        // The words on the ink slab stay on it: the slab ends in a diagonal
        // (onboarding.css, the cover's clip-path), and a longer kicker ran
        // under the picture ("DUELOS DE CRIATURAS EN TIEM").
        expect(
          await page.evaluate(() => {
            const gate = document.querySelector(".welcome-gate.is-title")!;
            const g = gate.getBoundingClientRect();
            const clip = getComputedStyle(gate, "::before").clipPath;
            const pct = [...clip.matchAll(/([\d.]+)% ([\d.]+)(%|px)/g)].map(
              (m) => Number(m[1]) / 100,
            );
            // polygon(0 0, top% 0, bottom% 100%, 0 100%)
            const [top, bottom] = pct;
            const edge = (y: number) =>
              g.left +
              g.width * (top + ((bottom - top) * (y - g.top)) / g.height);
            return Array.from(
              document.querySelectorAll<HTMLElement>(
                ".title-brand .gate-kicker, .title-brand h1, .title-hint > span",
              ),
            )
              .filter((e) => e.getBoundingClientRect().width > 0)
              .filter((e) => {
                const r = e.getBoundingClientRect();
                const range = document.createRange();
                range.selectNodeContents(e);
                const words = range.getBoundingClientRect();
                return Math.min(r.right, words.right) > edge(r.bottom) - 2;
              })
              .map((e) => e.textContent);
          }),
          "title words past the slab",
        ).toEqual([]);
        expect(
          await outside(
            page,
            ".title-prompt, .title-hint, .title-brand, .title-who, .title-status, .title-build, .title-quick-btn",
            size,
          ),
          "title outside the screen",
        ).toEqual([]);
        expect(await raw(page)).toEqual([]);
        await expectMarksWhole(page, `front-title-${lang}-${label(size)}`);
        await snap(page, info, `front-title-${lang}-${label(size)}`);
        expect(errors).toEqual([]);
      } finally {
        await ctx.close();
      }
    });

    test(`the Unlocked sheet, the Plaza's padlock and the Party sheet in ${lang} at ${label(size)}`, async ({
      browser,
    }, info) => {
      test.setTimeout(120_000);
      const ctx = await context(browser, size);
      try {
        const page = await ctx.newPage();
        await skipTour(page);
        await keep(page, lang);
        // Lv 2 now, last seen at Lv 1: the sheet for Boss Raids shows
        // (feature-unlocks.spec's set-up).
        await page.addInitScript((account) => {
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
          w.__progress = {
            matches: 1,
            wins: 0,
            fighters: {},
            achievements: [],
            season: { id: "2026-10", matches: 0, wins: 0 },
          };
          if (localStorage.getItem(`arena-unlocks:${account}`) === null)
            localStorage.setItem(`arena-unlocks:${account}`, "1");
        }, ACCOUNT);
        const errors = await openHub(page);
        if (size.island) await setInsets(page, ISLAND);
        const sheet = page.locator("[data-ui-confirm] .ui-modal");
        await expect(sheet).toBeVisible();
        await expect(sheet.locator(".ui-title")).toHaveText(
          m["lobby.unlock.titleOne"].replace(
            "{name}",
            m["lobby.unlock.raids.name"],
          ),
        );
        await expect(sheet.locator(".unlock-sub")).toHaveText(
          m["lobby.unlock.raids.text"],
        );
        await settle(page);
        expect(
          await cut(
            page,
            "[data-ui-confirm] :is(.ui-kicker, .ui-title, .ui-ledger dt, .ui-ledger dd, .ui-btn > span)",
          ),
          "Unlocked sheet words cut",
        ).toEqual([]);
        expect(
          await outside(page, "[data-ui-confirm] .ui-modal", size),
        ).toEqual([]);
        expect(
          await layoutProblems(page, { inset, phone: size.phone }),
        ).toEqual([]);
        await expectMarksWhole(page, `front-unlocked-${lang}-${label(size)}`);
        await snap(page, info, `front-unlocked-${lang}-${label(size)}`);
        await page.locator("[data-ui-cancel]").click();
        await expect(sheet).toBeHidden();

        // The scene switch: both words whole, the Plaza's padlock (Lv 4).
        const tabs = page.locator("button[data-hub-scene]");
        await expect(tabs).toHaveText([
          m["lobby.scene.lobby"],
          `${m["lobby.scene.plaza"]}${m["lobby.unlock.badge"].replace("{level}", "4")}`,
        ]);
        await expect(
          page.locator('button[data-hub-scene="plaza"]'),
        ).toHaveAttribute(
          "aria-label",
          m["lobby.unlock.label"]
            .replace("{label}", m["lobby.scene.plaza"])
            .replace("{level}", "4"),
        );
        // The words inside their tab (the padlock rides its corner on purpose,
        // feature-unlocks.css).
        expect(
          await page.evaluate(() =>
            Array.from(
              document.querySelectorAll<HTMLElement>("button[data-hub-scene]"),
            )
              .filter((b) => {
                const range = document.createRange();
                range.selectNodeContents(b.firstChild!);
                const w = range.getBoundingClientRect();
                const r = b.getBoundingClientRect();
                return w.left < r.left - 0.5 || w.right > r.right + 0.5;
              })
              .map((b) => b.textContent),
          ),
          "scene words cut",
        ).toEqual([]);

        // The Party sheet, leading a party of three.
        await page.evaluate(
          (me) =>
            (window as any).__sock.fire("party", {
              code: "PARTY8",
              leader: me,
              members: [
                { id: me, name: "tester", character: "voltkit" },
                {
                  id: "33333333-3333-4333-8333-333333333333",
                  name: "Kai",
                  character: "tidefin",
                },
                {
                  id: "44444444-4444-4444-8444-444444444444",
                  name: "Bo",
                  character: "lumoth",
                  away: true,
                },
              ],
              room: null,
              invites: [],
            }),
          ACCOUNT,
        );
        await page.locator("#lobby-party-chip").click();
        await page.locator(".lobby-party-open").click();
        const party = page.locator("#party-sheet");
        await expect(party).toBeVisible();
        // The sheet's heading moves to the dialog's toolbar (dialog.ts).
        await expect(page.locator("#dialog .dialog-toolbar > h2")).toHaveText(
          m["lobby.party.title"].replace("{n}", "3"),
        );
        await expect(party.locator(".party-privacy-hint")).toHaveText(
          m["lobby.party.ask.hint"],
        );
        await settle(page);
        expect(
          await cut(
            page,
            "#dialog .dialog-toolbar > h2, #party-sheet :is(h3, .ui-row-main b, .ui-row-main small, .ui-seg button, .ui-btn > span)",
          ),
          "Party sheet words cut",
        ).toEqual([]);
        expect(await outside(page, "#dialog", size)).toEqual([]);
        expect(
          await layoutProblems(page, { inset, phone: size.phone }),
        ).toEqual([]);
        expect(await raw(page)).toEqual([]);
        await expectMarksWhole(page, `front-party-${lang}-${label(size)}`);
        await snap(page, info, `front-party-${lang}-${label(size)}`);
        expect(errors).toEqual([]);
      } finally {
        await ctx.close();
      }
    });

    test(`Solo test's panel in ${lang} at ${label(size)}`, async ({
      browser,
    }, info) => {
      test.setTimeout(180_000);
      const ctx = await context(browser, size);
      try {
        const page = await ctx.newPage();
        await skipTour(page);
        await keep(page, lang);
        const errors = await openHub(page);
        if (size.island) await setInsets(page, ISLAND);
        await page.evaluate(() => (window as any).__room("practice"));
        await openPlayPanel(page);
        await startPractice(page);
        await pushUntilBattle(page);
        // A phone reaches it from the match menu, a computer from its own
        // tab (battle-settings.spec, roster.spec).
        if (size.phone) {
          await page.click("#battle-menu");
          await page.click("#settings-practice");
        } else await page.click("#practice-settings > summary");
        const panel = page.locator(".practice-panel");
        await expect(panel).toBeVisible();
        await expect(page.locator("#pp-title")).toHaveText(
          m["hub.mode.practice"],
        );
        await expect(page.locator("#practice-exit")).toContainText(
          m["lobby.practice.exit"],
        );
        await settle(page);
        expect(
          await cut(
            page,
            ".practice-panel :is(.pp-title b, .pp-title small, .pp-stat small, .pp-item-text b, .pp-item-text small, .pp-actions button > span)",
          ),
          "Practice words cut",
        ).toEqual([]);
        // Fits a phone held sideways without scrolling (practice-panel.css).
        expect(
          await panel.evaluate((e) => e.scrollHeight - e.clientHeight),
          "the panel scrolls",
        ).toBeLessThanOrEqual(1);
        expect(await outside(page, ".practice-panel", size)).toEqual([]);
        expect(await raw(page)).toEqual([]);
        await expectMarksWhole(page, `front-practice-${lang}-${label(size)}`);
        await snap(page, info, `front-practice-${lang}-${label(size)}`);
        expect(errors).toEqual([]);
      } finally {
        await ctx.close();
      }
    });
  }
