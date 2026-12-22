import { expect, test, type Page } from "@playwright/test";
import { battle as en } from "../../apps/client/src/i18n/areas/battle/en";
import es from "../../apps/client/src/i18n/areas/battle/es";
import ja from "../../apps/client/src/i18n/areas/battle/ja";
import ko from "../../apps/client/src/i18n/areas/battle/ko";
import vi from "../../apps/client/src/i18n/areas/battle/vi";
import zh from "../../apps/client/src/i18n/areas/battle/zh-Hans";
import { prismNameContrast } from "./prism-names";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pickRoomMode,
  pushUntilBattle,
  snap,
} from "./helpers";

/**
 * The touch controls on screens bigger than a phone's (owner, 22 Dec 2026;
 * input/control-growth.ts): bigger, spread, and clear of everything else in a real
 * fight, and laid out again when the screen changes in the middle of one.
 * The geometry itself, and that phones stay as they were:
 * tests/unit/control-growth.test.ts.
 */
const PHONE = { width: 844, height: 390 };
/** The smallest that gets bigger controls: a short window, not a device. */
const SMALLEST = { width: 1024, height: 500 };
const SCREENS = [
  { name: "a Pixel Fold", width: 841, height: 701 },
  { name: "a Galaxy Fold", width: 829, height: 690 },
  { name: "an iPad mini", width: 1133, height: 744 },
  { name: "an iPad 11", width: 1210, height: 834 },
  { name: "an iPad 13", width: 1376, height: 1032 },
];

const LANGUAGES = { en, vi, es, zh, ja, ko };
/**
 * The boss's two buttons with each language's names on: how close each name
 * comes to any other button's circle, and to the other name (CSS px).
 */
const nameRoom = (page: Page, names: { turn: string; away: string }) =>
  page.evaluate((names) => {
    const pen = document.createElement("canvas").getContext("2d")!;
    const circle = (e: Element) => {
      const r = e.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2 };
    };
    const buttons = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".touch-buttons > button, #raid-prism-controls button",
      ),
    );
    const labels = (["turn", "away"] as const).map((key) => {
      const button = document.querySelector<HTMLElement>(
          `[data-prism-${key}]`,
        )!,
        style = getComputedStyle(button, "::after"),
        at = circle(button);
      pen.font = style.font;
      const width = pen.measureText(names[key]).width,
        height = parseFloat(style.height),
        top =
          button.getBoundingClientRect().top +
          button.clientTop +
          parseFloat(style.top);
      return {
        button,
        left: at.x - width / 2,
        right: at.x + width / 2,
        top,
        bottom: top + height,
      };
    });
    const clamp = (v: number, a: number, b: number) =>
      Math.max(a, Math.min(b, v));
    const toCircles = labels.flatMap((l) =>
      buttons
        .filter((b) => b !== l.button)
        .map((b) => {
          const c = circle(b);
          return (
            Math.hypot(
              c.x - clamp(c.x, l.left, l.right),
              c.y - clamp(c.y, l.top, l.bottom),
            ) - c.r
          );
        }),
    );
    const [a, b] = labels;
    return {
      buttons: Math.min(...toCircles),
      names: Math.max(
        a.left - b.right,
        b.left - a.right,
        a.top - b.bottom,
        b.top - a.bottom,
      ),
    };
  }, names);

/** Everything measured in one go: the controls, and what they must clear. */
const measure = (page: Page) =>
  page.evaluate(() => {
    const box = (e: Element) => {
      const r = e.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    };
    const all = (selector: string) =>
      Array.from(document.querySelectorAll<HTMLElement>(selector))
        .filter((e) => e.offsetWidth > 0)
        .map((e) => ({
          name:
            e.id || e.dataset.skill || e.dataset.action || String(e.className),
          ...box(e),
        }));
    return {
      controls: all(
        ".joystick, .touch-buttons > button, #raid-prism-controls button",
      ),
      others: all(
        "#battle-menu, #battle-chat, #hud > *, .raid-boss-heading, .raid-boss-health, .raid-callout, .raid-elapsed, #raid-party",
      ),
      // How far a mark drawn in a round button is off its middle.
      marks: Array.from(
        document.querySelectorAll<HTMLElement>(
          ".touch-buttons > button:is(.touch-skill, .touch-attack) .skill-icon, .touch-target-icon",
        ),
      ).map((e) => {
        const m = e.getBoundingClientRect(),
          b = e.closest("button")!.getBoundingClientRect();
        return Math.max(
          Math.abs(m.x + m.width / 2 - b.x - b.width / 2),
          Math.abs(m.y + m.height / 2 - b.y - b.height / 2),
        );
      }),
      // Jump's word keeps inside its button.
      word: (() => {
        const w = document
            .querySelector('[data-action="jump"] .touch-key')!
            .getBoundingClientRect(),
          b = document
            .querySelector('[data-action="jump"]')!
            .getBoundingClientRect();
        return { share: w.width / b.width, height: w.height };
      })(),
    };
  });
type Measured = Awaited<ReturnType<typeof measure>>;

/** Once two reads agree (the cluster settles after a fight starts). */
async function settled(page: Page): Promise<Measured> {
  let last = "";
  await expect
    .poll(async () => {
      const now = JSON.stringify(await measure(page)),
        same = now === last;
      last = now;
      return same;
    })
    .toBe(true);
  return JSON.parse(last);
}

function expectClear(at: Measured, screen: { width: number; height: number }) {
  // Round, and clear of each other.
  at.controls.forEach((a, i) => {
    for (const b of at.controls.slice(i + 1))
      expect(
        Math.hypot(
          a.x + a.width / 2 - b.x - b.width / 2,
          a.y + a.height / 2 - b.y - b.height / 2,
        ) -
          (a.width + b.width) / 2,
        `${a.name} by ${b.name}`,
      ).toBeGreaterThan(8);
  });
  for (const c of at.controls) {
    expect(Math.min(c.width, c.height), c.name).toBeGreaterThanOrEqual(44);
    expect(c.x, c.name).toBeGreaterThanOrEqual(0);
    expect(c.x + c.width, c.name).toBeLessThanOrEqual(screen.width);
    expect(c.y + c.height, c.name).toBeLessThanOrEqual(screen.height);
    // The fight's middle stays free.
    const middle =
      c.x < screen.width * 0.6 && c.x + c.width > screen.width * 0.4;
    expect(middle, `${c.name} over the middle`).toBe(false);
    for (const o of at.others)
      expect(
        c.x < o.x + o.width &&
          o.x < c.x + c.width &&
          c.y < o.y + o.height &&
          o.y < c.y + c.height,
        `${c.name} over ${o.name}`,
      ).toBe(false);
  }
  for (const off of at.marks) expect(off).toBeLessThanOrEqual(1);
  expect(at.word.share).toBeLessThan(0.7);
}
const width = (at: Measured, name: string) =>
  at.controls.find((c) => c.name === name)!.width;

for (const kind of ["duel", "prismatail"] as const)
  test(`bigger screens get bigger, spread controls in a fight, laid out again as the screen changes (${kind})`, async ({
    browser,
  }, info) => {
    test.setTimeout(240_000);
    const context = await browser.newContext({
      viewport: PHONE,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await openHub(page);
      await page.evaluate(
        (kind) =>
          kind === "duel"
            ? (window as any).__room("pvp", { mode: "duel", phase: "playing" })
            : (window as any).__room("raid", { boss: kind }),
        kind,
      );
      await openPlayPanel(page);
      if (kind === "duel") await pickRoomMode(page, "duel");
      await createRoom(page);
      await pushUntilBattle(page);
      const phone = await settled(page);
      let last = phone;
      // The same fight goes on as the screen changes under it: a fold
      // opened, then each larger screen, then the phone again.
      for (const screen of [SCREENS[1], SCREENS[0], ...SCREENS.slice(2)]) {
        await page.setViewportSize(screen);
        await expect
          .poll(async () => width(await measure(page), "attack"))
          .toBeGreaterThan(width(last, "attack"));
        const now = await settled(page);
        expectClear(now, screen);
        for (const name of ["joystick", "0", "3", "dash", "jump"])
          expect(width(now, name), name).toBeGreaterThanOrEqual(
            width(last, name),
          );
        expect(now.word.height).toBeGreaterThan(phone.word.height);
        if (kind === "prismatail") {
          const contrast = await prismNameContrast(page);
          expect(contrast).toHaveLength(2);
          expect(Math.min(...contrast)).toBeGreaterThanOrEqual(4.5);
          for (const [language, words] of Object.entries(LANGUAGES)) {
            const room = await nameRoom(page, {
              turn: words["battle.prism.turn"],
              away: words["battle.prism.away"],
            });
            expect(
              room.buttons,
              `${language} name over a button`,
            ).toBeGreaterThan(0);
            expect(room.names, `${language} names`).toBeGreaterThan(4);
          }
        }
        await snap(page, info, `adaptive-${kind}-${screen.width}`);
        last = now;
      }
      await page.setViewportSize(SMALLEST);
      await expect
        .poll(async () => width(await measure(page), "attack"))
        .toBeLessThan(width(last, "attack"));
      expectClear(await settled(page), SMALLEST);
      await snap(page, info, `adaptive-${kind}-${SMALLEST.width}`);
      await page.setViewportSize(PHONE);
      await expect
        .poll(async () => width(await measure(page), "attack"))
        .toBeCloseTo(width(phone, "attack"), 3);
      expect((await settled(page)).controls).toEqual(phone.controls);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
