import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
} from "./helpers";
import { onPlayersLook } from "./players-look";
import { ISLAND, setInsets } from "./ui-measure";

onPlayersLook();

// Your own fighter low on health (low-health.ts): a square "!" before its
// health bar, which keeps its colour, and a red ring on the canvas. On
// below 25% of full health, off again at 30% or more. Only your own
// fighter. Checked in a duel, teams, a raid and the Spire, at the phone
// sizes and on a desktop.
const ME = '.battle-nameplate[data-fighter="me"]';

/** Your health as a share of full, as the server would send it. */
const setShare = (page: Page, share: number) =>
  page.evaluate(
    ([me, share]) => {
      const w = window as any;
      const bar = document.querySelector(`${me} .fighter-health`)!;
      const full = Number(bar.getAttribute("aria-valuemax"));
      const p = w.__snap.players.find((p: any) => p.id === "me");
      p.hp = full * (share as number);
      w.__push();
    },
    [ME, share] as const,
  );
const markShown = (page: Page) =>
  page.evaluate((me) => {
    const m = document.querySelector<HTMLElement>(`${me} .fighter-low`);
    return !!m && !m.hidden && m.getBoundingClientRect().width > 0;
  }, ME);

const read = (page: Page) =>
  page.evaluate((me) => {
    const box = (e: Element | null) => {
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return { l: r.left, r: r.right, t: r.top, b: r.bottom };
    };
    const plate = document.querySelector<HTMLElement>(me)!;
    const mark = plate.querySelector<HTMLElement>(".fighter-low");
    const fill = plate.querySelector<HTMLElement>(".fighter-health > i")!;
    return {
      mark: box(mark),
      bar: box(plate.querySelector(".fighter-health")),
      fill: getComputedStyle(fill).backgroundColor,
      markFill: mark && getComputedStyle(mark).backgroundColor,
      markInk: mark && getComputedStyle(mark).color,
      // Nobody else's plate carries one.
      others: Array.from(
        document.querySelectorAll<HTMLElement>(
          `.battle-nameplate:not(${me}) .fighter-low`,
        ),
      ).filter((m) => !m.hidden).length,
    };
  }, ME);

for (const view of [
  { name: "667x375", width: 667, height: 375, island: false },
  { name: "844x390", width: 844, height: 390, island: false },
  { name: "852x393-island", width: 852, height: 393, island: true },
  { name: "1440x900", width: 1440, height: 900, island: false },
])
  for (const mode of ["duel", "teams", "raid", "spire"] as const)
    test(`low health: the "!" and its threshold, ${mode} at ${view.name}`, async ({
      browser,
    }, info) => {
      test.setTimeout(90_000);
      const phone = view.height <= 500;
      const context = await browser.newContext({
        viewport: { width: view.width, height: view.height },
        isMobile: phone,
        hasTouch: phone,
      });
      try {
        const page = await context.newPage();
        const errors = await openHub(page);
        await page.evaluate((mode) => {
          const w = window as any;
          if (mode === "raid" || mode === "spire")
            w.__room("raid", { boss: "grumblecrag" });
          else w.__room("pvp", { mode, phase: "playing" });
        }, mode);
        await openPlayPanel(page);
        await createRoom(page);
        await pushUntilBattle(page);
        if (mode === "spire")
          await page.evaluate(() => {
            const w = window as any;
            w.__room("spire", { stage: "playing", floor: 2, seats: 2 });
            w.__push();
          });
        if (view.island) await setInsets(page, ISLAND);
        await expect(page.locator(`${ME} .fighter-health`)).toBeVisible();
        await setShare(page, 1);
        await expect.poll(() => markShown(page)).toBe(false);
        const healthy = await read(page);

        // Under a quarter: the "!" shows; the bar keeps its colour.
        await setShare(page, 0.2);
        await expect.poll(() => markShown(page)).toBe(true);
        const s = await read(page);
        const where = `${mode} at ${view.name}`;
        expect(s.fill, where).toBe(healthy.fill);
        expect(s.others, where).toBe(0);
        const m = s.mark!,
          bar = s.bar!;
        // Before the bar, clear of it, level with it, on screen.
        expect(m.r, where).toBeLessThanOrEqual(bar.l - 2);
        expect(bar.l - m.r, where).toBeLessThanOrEqual(10);
        expect(
          Math.abs((m.t + m.b) / 2 - (bar.t + bar.b) / 2),
          where,
        ).toBeLessThanOrEqual(2);
        expect(m.l, where).toBeGreaterThanOrEqual(0);
        expect(m.r - m.l, where).toBeGreaterThanOrEqual(12);
        // The look's red with an ink mark.
        expect(s.markInk, where).toBe("rgb(13, 13, 15)");
        expect(s.markFill, where).not.toBe(s.fill);
        await snap(page, info, `low-health-${mode}-${view.name}`);

        // Back over 25% but under 30%: it stays (no flicker round 25%) ...
        await setShare(page, 0.27);
        await page.waitForTimeout(300);
        expect(await markShown(page), where).toBe(true);
        // ... and goes at 30% or more, and comes back under 25%.
        await setShare(page, 0.31);
        await expect.poll(() => markShown(page)).toBe(false);
        await setShare(page, 0.27);
        await page.waitForTimeout(300);
        expect(await markShown(page), where).toBe(false);
        await setShare(page, 0.24);
        await expect.poll(() => markShown(page)).toBe(true);
        // Down: no "!" over a fighter with no health.
        await setShare(page, 0);
        await expect.poll(() => markShown(page)).toBe(false);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
