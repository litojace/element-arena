import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { pauseClock } from "./paused-clock";
import {
  createRoom,
  openHub,
  openPlayModes,
  openPlayPanel,
  pickRoomMode,
  pushUntilBattle,
  settle,
  skipTour,
  snap,
} from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";

// The Lobby, PLAY's mode screen, the play drawer, Quick Match's search, the
// pick room and a result in every language (apps/client/src/i18n/areas/hub/ and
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

/** Words with letters on two lines (a name broken inside a word). */
function broken(page: Page, selectors: string) {
  return page.evaluate((selectors) => {
    const out: string[] = [];
    for (const e of document.querySelectorAll<HTMLElement>(selectors)) {
      if (!e.getBoundingClientRect().width) continue;
      const walker = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      for (let t = walker.nextNode(); t; t = walker.nextNode()) {
        const s = t.textContent ?? "";
        const re = /\S+/g;
        for (let m = re.exec(s); m; m = re.exec(s)) {
          const range = document.createRange();
          range.setStart(t, m.index);
          range.setEnd(t, m.index + m[0].length);
          const tops = new Set(
            [...range.getClientRects()]
              .filter((q) => q.width > 0.5)
              .map((q) => Math.round(q.top)),
          );
          if (tops.size > 1) out.push(`${e.className}: "${m[0]}"`);
        }
      }
    }
    return out;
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

/** The room between PLAY's words (their ink, read off the screen) and the
 *  button's 3 px ink edge, over and under them (owner, 6 Dec: "Nút play bị
 *  sát mép trên quá": the word sat 1 px under the edge on a phone). */
async function playRoom(page: Page) {
  const btn = (await page.locator("#lobby-play").boundingBox())!;
  const png = await page.screenshot({ clip: btn });
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = "data:image/png;base64," + b64;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext("2d")!;
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const k =
      c.width /
      document.querySelector("#lobby-play")!.getBoundingClientRect().width;
    const b = document.querySelector("#lobby-play")!.getBoundingClientRect();
    const l = document
      .querySelector("#lobby-play .lobby-play-label")!
      .getBoundingClientRect();
    const x0 = Math.round((l.left - b.left) * k);
    const x1 = Math.round((l.right - b.left) * k);
    const rows: number[] = [];
    // Inside the ink edge (3 px) and a pixel of its antialiasing.
    for (let y = Math.round(4 * k); y < c.height - Math.round(4 * k); y++)
      for (let x = x0; x < x1; x++) {
        const i = (y * c.width + x) * 4;
        if (d[i] + d[i + 1] + d[i + 2] < 200) {
          rows.push(y);
          break;
        }
      }
    return {
      over: rows[0] / k - 3,
      under: b.height - 3 - (rows[rows.length - 1] + 1) / k,
    };
  }, png.toString("base64"));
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
        await expect(
          page.locator("#lobby-play .lobby-play-label > b"),
        ).toHaveText(m["hub.play"]);
        // Its second line says what it does (owner, 5 Dec 2026).
        await expect(page.locator("#lobby-play-sub")).toHaveText(
          m["hub.play.sub"],
        );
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
            ".lobby-rail button > span, #lobby-play .lobby-play-label > *, .lobby-mode-text > b, .lobby-card-kicker, .lobby-card b, .lobby-star-tier, .lobby-name-tags > *",
          ),
          "Lobby words cut",
        ).toEqual([]);
        // PLAY on one line (Korean's 플레이 broke over two), and its second
        // line on one too.
        for (const part of ["b", "small"])
          expect(
            await page.evaluate((part) => {
              const span = document.querySelector(
                `#lobby-play .lobby-play-label > ${part}`,
              )!;
              const range = document.createRange();
              range.selectNodeContents(span);
              return new Set(
                Array.from(range.getClientRects()).map((r) =>
                  Math.round(r.top),
                ),
              ).size;
            }, part),
          ).toBe(1);
        expect(
          await outside(
            page,
            ".lobby-rail, .lobby-play, .lobby-cards > :not([hidden])",
            edges,
          ),
        ).toEqual([]);
        // PLAY's two lines in the middle of the button: room over and under
        // them, about even.
        const room = await playRoom(page);
        expect(room.over, "room over PLAY's word").toBeGreaterThanOrEqual(4);
        expect(
          room.under,
          "room under PLAY's second line",
        ).toBeGreaterThanOrEqual(4);
        expect(
          Math.abs(room.over - room.under),
          "PLAY's words centred",
        ).toBeLessThanOrEqual(4);
        await expectMarksWhole(page, `hub-${lang}-lobby-${label(size)}`);
        await snap(page, info, `hub-${lang}-lobby-${label(size)}`);
        expect(await raw(page), "raw markup").toEqual([]);

        // PLAY's mode screen: every card's and tile's name whole (no "…",
        // no word broken over two lines), all of it on screen, every button
        // a finger big (play-modes.spec.ts holds the rest in English).
        await openPlayModes(page);
        await settle(page);
        await expect(page.locator(".play-modes .pm-name").first()).toHaveText(
          m["hub.modes.quick"],
        );
        const names =
          ".play-modes .pm-name, .play-modes .pm-tile-text b, .play-modes .pm-title, .play-modes .pm-tags i";
        expect(await cut(page, names), "mode names cut").toEqual([]);
        // (Chinese, Japanese and Korean lines break between characters.)
        if (lang === "vi" || lang === "es")
          expect(await broken(page, names), "mode names broken").toEqual([]);
        expect(
          await outside(
            page,
            ".play-modes .pm-sheet, .play-modes .pm-card, .play-modes .pm-tile",
            edges,
          ),
        ).toEqual([]);
        const sizes = await page.evaluate(() =>
          Array.from(
            document.querySelectorAll<HTMLElement>(".play-modes button"),
          ).map((b) => {
            const r = b.getBoundingClientRect();
            return Math.min(r.width, r.height);
          }),
        );
        for (const h of sizes) expect(h).toBeGreaterThanOrEqual(43.5);
        await expectMarksWhole(page, `hub-${lang}-modes-${label(size)}`);
        await snap(page, info, `hub-${lang}-modes-${label(size)}`);

        // The play drawer (Join or watch): PLAY's Private room.
        await page.keyboard.press("Escape");
        await expect(page.locator(".play-modes")).toHaveCount(0);
        await openPlayPanel(page);
        await settle(page);
        expect(
          await cut(page, "#join, #watch, .home-play-options label"),
          "drawer words cut",
        ).toEqual([]);
        await expectMarksWhole(page, `hub-${lang}-drawer-${label(size)}`);
        await snap(page, info, `hub-${lang}-drawer-${label(size)}`);

        // A 2v2 pick room: the sides, seats, states, the fighter on show,
        // Lock in, the clock's words and the menu.
        await page.evaluate(() => {
          const w = window as any;
          w.__room("pvp", { mode: "teams", phase: "lobby" });
        });
        await pickRoomMode(page, "teams");
        await createRoom(page);
        await expect
          .poll(async () => {
            await page.evaluate(() => (window as any).__push());
            return page.locator(".room-screen.is-pick > .pick-room").count();
          })
          .toBe(1);
        await expect(
          page.locator(".pick-room .pr-side-title").first(),
        ).toHaveText(m["hub.room.team.blue"]);
        await settle(page);
        expect(
          await layoutProblems(page, { inset, phone: size.phone }),
        ).toEqual([]);
        expect(
          await cut(
            page,
            ".pr-mode-name, .pr-kicker, .pr-clock-text > b, .pr-side-title, .pr-seat-text > b, .pr-seat-text > small, .pr-state, .pr-splash-name, .pr-splash-role, .pick-room .ui-tag, .pr-cta span, .pick-room .room-seat.is-open b",
          ),
          "room words cut",
        ).toEqual([]);
        expect(
          await outside(page, ".pick-room > *, .pick-room .pr-cta", edges),
        ).toEqual([]);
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
      // PLAY, then the Quick Match card.
      await page.locator("#lobby-play").tap();
      const quick = page.locator('.play-modes [data-play="quick"]');
      await expect(quick.locator(".pm-name")).toHaveText(
        MESSAGES[lang]["hub.modes.quick"],
      );
      await quick.tap();
      const sheet = page.locator("#quick-search");
      await expect(sheet).toContainText(MESSAGES[lang]["hub.quick.searching"]);
      for (const state of ["searching", "offer"]) {
        if (state === "offer") {
          await pauseClock(page);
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
