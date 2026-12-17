import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
} from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

/*
 * A raid on a phone keeps one zoom on your raider (owner, 16 Dec 2026), so a
 * court-wide attack's answer can lie off the screen: High Tide's islands
 * here. An arrow at the screen's edge, the ally arrow's shape in the "ok"
 * green, points at the nearest (battle/answer-bearing.ts); it fades out once
 * an island is in sight. A computer shows the whole court: no arrow.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];

/** Push the fake server's snapshot `n` times, a beat apart. */
async function beats(page: Page, n: number) {
  for (let i = 0; i < n; i++) {
    await page.evaluate(() => {
      const w = window as any;
      w.__snap.time += 0.2;
      w.__push();
    });
    await page.waitForTimeout(200);
  }
}

/** The arrow and where it should point, in CSS px of the page. */
function bearing(page: Page) {
  return page.evaluate(() => {
    const mark = document.querySelector<HTMLElement>(
      ".answer-bearing:not(.is-leaving)",
    );
    if (!mark || mark.hidden) return null;
    const r = mark.querySelector("span")!.getBoundingClientRect();
    const scene = (window as any).__answerGame.scene.getScene("arena"),
      cam = scene.cameras.main,
      game = document.getElementById("game")!.getBoundingClientRect(),
      s = (window as any).__snap,
      island = s.raid.islands[0];
    const toPage = (x: number, y: number) => ({
      x: game.left + ((x - cam.worldView.x) / cam.worldView.width) * game.width,
      y:
        game.top + ((y - cam.worldView.y) / cam.worldView.height) * game.height,
    });
    const controls = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".touch-pad .joystick, .touch-buttons > button",
      ),
    )
      .map((e) => e.getBoundingClientRect())
      .filter((b) => b.width > 0);
    const color = getComputedStyle(
      mark.querySelector("span")!,
      "::before",
    ).borderLeftColor;
    return {
      centre: { x: r.left + r.width / 2, y: r.top + r.height / 2 },
      box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
      target: toPage(island.x, island.y),
      game: {
        left: game.left,
        top: game.top,
        right: game.right,
        bottom: game.bottom,
      },
      underControls: controls.some(
        (b) =>
          r.left < b.right &&
          b.left < r.right &&
          r.top < b.bottom &&
          b.top < r.bottom,
      ),
      color,
    };
  });
}

for (const size of SIZES)
  test(`a High Tide island off the screen gets an arrow at ${size.name}`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await exposeBattleGame(page, "__answerGame");
      const errors = await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("raid", { boss: "tidewyrm" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      if (size.island) await setInsets(page, ISLAND);
      // Your raider in the court's left half, one island far to the right,
      // and High Tide on its way.
      await page.evaluate(() => {
        const w = window as any,
          s = w.__snap;
        s.phase = "playing";
        const me = s.players.find((p: any) => p.id === "me");
        Object.assign(me, { x: 420, y: 470, vx: 0, vy: 0 });
        s.raid.islands = [
          { x: 1420, y: 330, radius: 70, cracks: 0, sunk: false },
        ];
        s.raid.warnings = [
          {
            id: 4242,
            kind: "hightide",
            x: 800,
            y: 450,
            tx: 800,
            ty: 450,
            radius: 950,
            at: s.time + 30,
            startedAt: s.time,
          },
        ];
        w.__push();
      });
      await beats(page, 6);
      if (!size.phone) {
        // The whole court is on a computer's screen: nothing to point at.
        await expect(page.locator(".answer-bearing")).toHaveCount(0);
        await snap(page, info, `raid-answer-bearing-${size.name}`);
        expect(errors).toEqual([]);
        return;
      }
      await expect.poll(() => bearing(page)).not.toBeNull();
      const b = (await bearing(page))!;
      // Whole on the screen, clear of the touch controls.
      expect(b.box.left).toBeGreaterThanOrEqual(b.game.left);
      expect(b.box.right).toBeLessThanOrEqual(b.game.right);
      expect(b.box.top).toBeGreaterThanOrEqual(b.game.top);
      expect(b.box.bottom).toBeLessThanOrEqual(b.game.bottom);
      expect(b.underControls).toBe(false);
      // On the line from the screen's middle toward the island: the arrow
      // sits between the middle and the island, on its side of the screen.
      const mid = {
        x: (b.game.left + b.game.right) / 2,
        y: (b.game.top + b.game.bottom) / 2,
      };
      const toIsland = Math.atan2(b.target.y - mid.y, b.target.x - mid.x),
        toArrow = Math.atan2(b.centre.y - mid.y, b.centre.x - mid.x);
      expect(Math.abs(toIsland - toArrow)).toBeLessThan(0.35);
      // The "ok" green (--tx-ok), not the allies' blue.
      expect(b.color).toBe("rgb(62, 224, 122)");
      await snap(page, info, `raid-answer-bearing-${size.name}`);
      // Your raider walks onto the island (the camera keeps it clear of the
      // controls): it is in sight, and the arrow goes.
      await page.evaluate(() => {
        const w = window as any,
          me = w.__snap.players.find((p: any) => p.id === "me");
        Object.assign(me, { x: 1420, y: 330 });
        w.__push();
      });
      await beats(page, 6);
      await expect(page.locator(".answer-bearing")).toHaveCount(0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
