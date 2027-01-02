import { expect, test, type Page } from "@playwright/test";
import { BRIEFING } from "./briefing-page";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  skipTour,
  snap,
} from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

// A raid's and the Spire's briefing ("I'm ready") and the break between PvP
// rounds take the whole screen past the notch. A briefing (briefing/page.ts)
// has its title at the top left, what wins at the top right and its buttons
// at the bottom right, every button whole and on screen. How a match ends:
// results-fit.spec.ts.
const SIZES = [
  { width: 844, height: 390, phone: true, island: false },
  { width: 667, height: 375, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];

/** A briefing as laid out: what the tests below hold it to. */
async function laidOut(page: Page) {
  return page.evaluate((briefing) => {
    const box = (e: Element) => {
      const b = e.getBoundingClientRect();
      return { x: b.x, y: b.y, right: b.right, bottom: b.bottom };
    };
    const part = (at: string) => document.querySelector(`${briefing} ${at}`)!;
    return {
      page: box(document.querySelector(briefing)!),
      title: box(part(".bf-title")),
      titleSize: parseFloat(getComputedStyle(part(".bf-title")).fontSize),
      goal: box(part(".bf-goal")),
      buttons: [...part(".bf-foot").querySelectorAll("button")].map(box),
    };
  }, BRIEFING);
}

function holds(
  {
    page,
    title,
    titleSize,
    goal,
    buttons,
  }: Awaited<ReturnType<typeof laidOut>>,
  size: { width: number; height: number },
) {
  expect(page).toEqual({ x: 0, y: 0, right: size.width, bottom: size.height });
  expect(titleSize).toBeGreaterThanOrEqual(24);
  // The title on the left, what wins on the right, clear of each other.
  expect(title.x).toBeGreaterThanOrEqual(0);
  expect(title.right).toBeLessThan(goal.x);
  expect(goal.right).toBeLessThanOrEqual(size.width);
  // The buttons under it, side by side, each whole and a finger tall.
  expect(buttons.length).toBeGreaterThan(0);
  for (const b of buttons) {
    expect(b.y).toBeGreaterThan(goal.bottom);
    expect(b.x).toBeGreaterThanOrEqual(goal.x - 1);
    expect(b.right).toBeLessThanOrEqual(goal.right + 1);
    expect(b.bottom).toBeLessThanOrEqual(size.height);
    expect(b.bottom - b.y).toBeGreaterThanOrEqual(44);
  }
  for (let i = 1; i < buttons.length; i++)
    expect(buttons[i].x).toBeGreaterThanOrEqual(buttons[i - 1].right);
}

async function start(
  page: Page,
  size: (typeof SIZES)[number],
  room: () => void,
) {
  await skipTour(page);
  const errors = await openHub(page);
  await page.evaluate(room);
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  if (size.island) await setInsets(page, ISLAND);
  return errors;
}
const push = (page: Page, change: string) =>
  page.evaluate((change) => {
    const w = window as any;
    new Function("s", change)(w.__snap);
    w.__push();
  }, change);
const label = (size: (typeof SIZES)[number]) =>
  `${size.width}x${size.height}${size.island ? "-island" : ""}`;

for (const size of SIZES) {
  test(`PvP: the round break takes the whole screen at ${label(size)}`, async ({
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
      const errors = await start(page, size, () =>
        (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
      );
      const overlay = page.locator("#arena-overlay");
      // The break: who took the round over the arena, no card; with rites
      // on offer, the cards whole and on screen.
      await push(
        page,
        `s.phase = "intermission"; s.remaining = 8; s.roundWinner = "me";`,
      );
      await expect(overlay).toHaveClass(/\bis-break\b/);
      await expect(overlay.locator(".round-break h2")).toHaveText(
        /takes the round/,
      );
      const look = await page.evaluate(() => {
        const ov = document.getElementById("arena-overlay")!;
        const c = ov.querySelector<HTMLElement>(".round-break")!;
        const b = ov.getBoundingClientRect();
        return {
          overlay: [b.x, b.y, b.width, b.height],
          card: [
            getComputedStyle(c).backgroundImage,
            getComputedStyle(c).borderTopWidth,
          ],
        };
      });
      expect(look.overlay).toEqual([0, 0, size.width, size.height]);
      expect(look.card).toEqual(["none", "0px"]);
      await snap(page, info, `break-${label(size)}`);
      await push(
        page,
        `s.players.find((p) => p.id === "me").riteOffer = ["voltkit-quick-lance", "voltkit-tailwind"]; s.remaining = 12;`,
      );
      const rites = overlay.locator("[data-rite]");
      await expect(rites).toHaveCount(2);
      for (const r of await rites.all())
        await expect(r).toBeInViewport({ ratio: 1 });
      await snap(page, info, `break-rites-${label(size)}`);

      // Back in a fight: nothing over the arena.
      await push(page, `s.phase = "playing";`);
      await expect(overlay).not.toHaveClass(/\bis-sheet\b|\bis-break\b/);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

  for (const mode of ["raid", "spire"] as const)
    test(`${mode}: the briefing takes the whole screen at ${label(size)}`, async ({
      browser,
    }, info) => {
      test.setTimeout(150_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        const errors = await start(
          page,
          size,
          mode === "raid"
            ? () => (window as any).__room("raid", { boss: "grumblecrag" })
            : () =>
                (window as any).__room("spire", {
                  floor: 4,
                  stage: "briefing",
                }),
        );
        const overlay = page.locator("#arena-overlay");
        if (mode === "raid") await push(page, `s.phase = "briefing";`);
        await expect(overlay.locator(".bf")).toBeVisible();
        await expect(overlay).toHaveClass(/\bis-sheet\b/);
        // (Held while this device loads the arena: slow on a CPU renderer.)
        await expect(page.locator("#raid-instructions")).toHaveAttribute(
          "data-ready-state",
          "ready",
          {
            timeout: 45_000,
          },
        );
        await page.waitForTimeout(300);
        holds(await laidOut(page), size);
        await snap(page, info, `${mode}-briefing-${label(size)}`);

        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
}
