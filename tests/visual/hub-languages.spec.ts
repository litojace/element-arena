import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pickRoomMode,
  pushUntilBattle,
  settle,
  skipTour,
  snap,
} from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";

// The Lobby, its mode menu, the play drawer, Quick Match's search, a room
// and a result in every language (apps/client/src/i18n/areas/hub/ and
// match.ts, docs/localization.md): what lobby.spec, rooms.spec and
// match-sheet.spec hold in English holds in Vietnamese, Spanish, Chinese,
// Japanese and Korean, on the smallest phone held sideways, with the
// Dynamic Island, and on a desktop. No label cut or spilling out of its
// box, nothing overlapping or outside the safe area.
const LANGS: Locale[] = ["vi", "es", "zh-Hans", "ja", "ko"];
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
type Size = (typeof SIZES)[number];
const label = (s: Size) => `${s.width}x${s.height}${s.island ? "-island" : ""}`;

/** Words that spill out of their box (wider than it, or cut with "…"). */
function cut(page: Page, selectors: string) {
  return page.evaluate((selectors) => {
    const shown = (e: HTMLElement) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && !e.closest("[hidden]");
    };
    return Array.from(document.querySelectorAll<HTMLElement>(selectors))
      .filter(shown)
      .filter(
        (e) =>
          e.scrollWidth >
          e.clientWidth +
            (getComputedStyle(e).textOverflow === "ellipsis" ? 0 : 1),
      )
      .map((e) => `${e.className || e.tagName}: ${e.textContent?.trim()}`);
  }, selectors);
}

/** Boxes that leave the screen (or its safe area). */
function outside(page: Page, selectors: string, inset = { l: 0, r: 0 }) {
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

/** Markup that printed a line's code instead of the line ("${t(…)}" in a
 *  plain string), or an unknown key coming back as itself. */
function raw(page: Page) {
  return page.evaluate(() => {
    const html = document.body.outerHTML;
    return [
      ...(html.match(/.{0,40}\$\{.{0,40}/g) ?? []),
      ...(html.match(/[>"](hub|match)\.[a-z][\w.]*[<"]/g) ?? []),
    ];
  });
}

async function start(page: Page, lang: Locale, size: Size) {
  await skipTour(page);
  await page.addInitScript((id) => {
    localStorage.setItem("ea-locale", id);
  }, lang);
  const errors = await openHub(page);
  if (size.island) await setInsets(page, ISLAND);
  expect(await page.evaluate(() => document.documentElement.lang)).toBe(lang);
  return errors;
}

for (const lang of LANGS)
  for (const size of SIZES)
    test(`the Lobby, its modes, the drawer and a room in ${lang} at ${label(size)}`, async ({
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
        const errors = await start(page, lang, size);
        const m = MESSAGES[lang];
        const inset = size.island ? ISLAND : undefined;
        const edges = size.island
          ? { l: ISLAND.left, r: ISLAND.right }
          : { l: 0, r: 0 };

        // The Lobby: the rail's words, PLAY, the mode and the cards.
        await expect(page.locator("#lobby-play")).toHaveText(m["hub.play"]);
        await expect(
          page.locator('.lobby-rail [data-lobby-action="fighters"] span'),
        ).toHaveText(m["hub.rail.fighters"]);
        await settle(page);
        expect(
          await layoutProblems(page, { inset, phone: size.phone }),
        ).toEqual([]);
        expect(
          await cut(
            page,
            ".lobby-rail button > span, #lobby-play > span, .lobby-mode-text > b, .lobby-card-kicker, .lobby-card b, .lobby-name-tags > *",
          ),
          "Lobby words cut",
        ).toEqual([]);
        // PLAY on one line (Korean's 플레이 broke over two and covered the
        // mode box), the mode's hint whole in its lines.
        expect(
          await page.evaluate(() => {
            const span = document.querySelector("#lobby-play > span")!;
            const range = document.createRange();
            range.selectNodeContents(span);
            const tops = new Set(
              Array.from(range.getClientRects()).map((r) => Math.round(r.top)),
            );
            const hint = document.querySelector<HTMLElement>(
              "#lobby-mode .lobby-mode-text small",
            )!;
            return {
              playLines: tops.size,
              hintCut: hint.scrollHeight > hint.clientHeight + 1,
            };
          }),
        ).toEqual({ playLines: 1, hintCut: false });
        expect(
          await outside(
            page,
            ".lobby-rail, .lobby-play, .lobby-cards > .lobby-card",
            edges,
          ),
        ).toEqual([]);
        await expectMarksWhole(page, `hub-${lang}-lobby-${label(size)}`);
        await snap(page, info, `hub-${lang}-lobby-${label(size)}`);
        expect(await raw(page), "raw markup").toEqual([]);

        // The mode menu: every mode's name whole, the menu on screen (on a
        // phone its list scrolls inside it, as in lobby.spec).
        await page.click("#lobby-mode");
        await expect(page.locator("#lobby-mode-menu")).toBeVisible();
        await settle(page);
        expect(
          await cut(page, "#lobby-mode-menu > button > span > b"),
          "mode names cut",
        ).toEqual([]);
        expect(await outside(page, "#lobby-mode-menu", edges)).toEqual([]);
        const rows = await page.evaluate(() =>
          Array.from(
            document.querySelectorAll<HTMLElement>(
              "#lobby-mode-menu > button:not([hidden])",
            ),
          ).map((b) => b.getBoundingClientRect().height),
        );
        for (const h of rows) expect(h).toBeGreaterThanOrEqual(43.5);
        await expectMarksWhole(page, `hub-${lang}-modes-${label(size)}`);
        await snap(page, info, `hub-${lang}-modes-${label(size)}`);

        // The play drawer (Join or watch).
        await page.keyboard.press("Escape");
        await openPlayPanel(page);
        await settle(page);
        expect(
          await cut(page, "#join, #watch, .home-play-options label"),
          "drawer words cut",
        ).toEqual([]);
        await expectMarksWhole(page, `hub-${lang}-drawer-${label(size)}`);
        await snap(page, info, `hub-${lang}-drawer-${label(size)}`);

        // A 2v2 room in the lobby phase: seats, states, notes and the menu.
        await page.evaluate(() => {
          const w = window as any;
          w.__room("pvp", { mode: "teams", phase: "lobby" });
        });
        await pickRoomMode(page, "teams");
        await createRoom(page);
        await expect
          .poll(async () => {
            await page.evaluate(() => (window as any).__push());
            return page.locator(".room-screen .roster-room").count();
          })
          .toBe(1);
        await expect(
          page.locator(".room-seats .room-head h3").first(),
        ).toHaveText(m["hub.room.team.blue"]);
        await settle(page);
        expect(
          await layoutProblems(page, { inset, phone: size.phone }),
        ).toEqual([]);
        expect(
          await cut(
            page,
            ".room-seats .room-head > *, .room-banner-name, .room-seats .ui-kicker, .room-seat-text > b, .room-seat-text > small, .room-state, .room-seats .ui-tag, .room-notes > span",
          ),
          "room words cut",
        ).toEqual([]);
        expect(await outside(page, ".room-seats", edges)).toEqual([]);
        await expectMarksWhole(page, `hub-${lang}-room-${label(size)}`);
        await snap(page, info, `hub-${lang}-room-${label(size)}`);
        expect(await raw(page), "raw markup").toEqual([]);
        // Its ⋯ menu.
        await page.click("[data-room-more]");
        await expect(page.locator(".room-menu")).toBeVisible();
        expect(
          await cut(page, ".room-menu-item > span"),
          "room menu cut",
        ).toEqual([]);
        expect(await outside(page, ".room-menu", edges)).toEqual([]);
        await expectMarksWhole(page, `hub-${lang}-room-menu-${label(size)}`);
        await snap(page, info, `hub-${lang}-room-menu-${label(size)}`);
        expect(await raw(page), "raw markup").toEqual([]);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

// Quick Match's search sheet and its offer of a bot, at the smallest phone.
for (const lang of LANGS)
  test(`Quick Match's search in ${lang} at 667x375`, async ({
    browser,
  }, info) => {
    test.setTimeout(90_000);
    const size = SIZES[0];
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await start(page, lang, size);
      await page.clock.install();
      await page.evaluate(() => {
        const w = window as any;
        const base = w.__reply;
        w.__reply = (ev: string, data: unknown) =>
          ev === "quick-join"
            ? { ok: true, queued: true, online: 2 }
            : ev === "quick-leave"
              ? { ok: true }
              : base?.(ev, data);
      });
      await expect(page.locator("#lobby-mode")).toContainText(
        MESSAGES[lang]["hub.mode.quick"],
      );
      await page.locator("#lobby-play").tap();
      const sheet = page.locator("#quick-search");
      await expect(sheet).toContainText(MESSAGES[lang]["hub.quick.searching"]);
      for (const state of ["searching", "offer"]) {
        if (state === "offer") {
          await page.clock.fastForward(21_000);
          await expect(sheet).toHaveAttribute("data-state", "offer");
        }
        expect(
          await cut(page, "#quick-search button, #quick-search .quick-title"),
          `${state}: words cut`,
        ).toEqual([]);
        expect(await outside(page, "#quick-search")).toEqual([]);
        for (const b of await sheet.locator("button").all())
          expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expectMarksWhole(page, `hub-${lang}-quick-${state}`);
        await snap(page, info, `hub-${lang}-quick-${state}`);
        expect(await raw(page), "raw markup").toEqual([]);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// A duel's results in the two longest languages, at the smallest phone:
// the sheet's buttons whole and on screen.
for (const lang of ["es", "vi"] as const)
  test(`a duel's results in ${lang} at 667x375`, async ({ browser }, info) => {
    test.setTimeout(150_000);
    const size = SIZES[0];
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await start(page, lang, size);
      await page.evaluate(() =>
        (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      const overlay = page.locator("#arena-overlay");
      await page.evaluate(() => {
        const w = window as any;
        Object.assign(w.__snap, {
          phase: "finished",
          winner: "me",
          matchId: "m1",
          scores: { me: 3, p2: 1 },
        });
        w.__push();
      });
      await expect(overlay.locator(".match-sheet h2")).toHaveText(
        MESSAGES[lang]["match.result.win"],
      );
      await page.waitForTimeout(300);
      await settle(page);
      expect(
        await cut(
          page,
          "#arena-overlay .panel-actions button, #arena-overlay .eyebrow, #arena-overlay h2",
        ),
        "result words cut",
      ).toEqual([]);
      const buttons = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll("#arena-overlay .panel-actions button"),
        ).map((b) => {
          const r = b.getBoundingClientRect();
          return { l: r.left, r: r.right, b: r.bottom, h: r.height };
        }),
      );
      expect(buttons.length).toBeGreaterThan(0);
      for (const b of buttons) {
        expect(b.l).toBeGreaterThanOrEqual(0);
        expect(b.r).toBeLessThanOrEqual(size.width);
        expect(b.b).toBeLessThanOrEqual(size.height);
        expect(b.h).toBeGreaterThanOrEqual(44);
      }
      await expectMarksWhole(page, `hub-${lang}-result-win`);
      await snap(page, info, `hub-${lang}-result-win`);
      expect(await raw(page), "raw markup").toEqual([]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
