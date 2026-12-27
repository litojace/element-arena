import { expect, test, type Page } from "@playwright/test";
import { controlGrowth } from "../../apps/client/src/input/control-growth";
import { PRISM_NAMES, prismNameContrast, prismNameRoom } from "./prism-names";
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
/** From the smallest short side to the largest. */
const SCREENS = [
  { name: "a Pixel Fold", width: 841, height: 701 },
  { name: "a Galaxy Fold", width: 829, height: 690 },
  { name: "an iPad mini", width: 1133, height: 744 },
  { name: "a 10-inch Android tablet", width: 1280, height: 800 },
  { name: "an iPad 11", width: 1210, height: 834 },
  { name: "an iPad 13", width: 1376, height: 1032 },
];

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

/**
 * Once the controls are laid out for `screen`. The page's sides move with the
 * window before that, so a button's place doesn't tell (CI, 26 Dec 2026).
 */
const laidOutFor = (
  page: Page,
  screen: { width: number; height: number },
  raid: boolean,
) => {
  const { lift, inset } = controlGrowth(screen.width, screen.height, raid);
  return expect
    .poll(() =>
      page.evaluate(() => {
        const { style } = document.querySelector(".touch-pad")!.parentElement!;
        return ["--control-lift", "--control-inset"].map((name) =>
          Math.round(Number.parseFloat(style.getPropertyValue(name)) * 1e3),
        );
      }),
    )
    .toEqual([lift, inset].map((px) => Math.round(px * 1e3)));
};
/**
 * Dash's left side as `--dash-reach` tells it: that far from where a phone's
 * pad ends, 16 px in (no safe area here).
 */
const dashEdge = (page: Page) =>
  page.evaluate(
    () =>
      innerWidth -
      16 -
      Number.parseFloat(document.body.style.getPropertyValue("--dash-reach")),
  );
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
const leftOf = (at: Measured, name: string) =>
  at.controls.find((c) => c.name === name)!.x;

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
        await laidOutFor(page, screen, kind !== "duel");
        const now = await settled(page);
        expectClear(now, screen);
        // What a raid's quick chat keeps clear of is where Dash really is.
        expect(await dashEdge(page)).toBeCloseTo(leftOf(now, "dash"), 0);
        expect(width(now, "attack")).toBeGreaterThan(width(phone, "attack"));
        for (const name of ["joystick", "attack", "0", "3", "dash", "jump"])
          expect(width(now, name), name).toBeGreaterThanOrEqual(
            width(last, name),
          );
        expect(now.word.height).toBeGreaterThan(phone.word.height);
        if (kind === "prismatail") {
          const contrast = await prismNameContrast(page);
          expect(contrast).toHaveLength(2);
          expect(Math.min(...contrast)).toBeGreaterThanOrEqual(4.5);
          for (const { language, names } of PRISM_NAMES) {
            const room = await prismNameRoom(page, names);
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
