import { expect, test, type Page } from "@playwright/test";
import {
  box,
  inside,
  openLobby,
  pushUntilBattle,
  skipTour,
  snap,
} from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

// Settings → Reduce motion, on from the Lobby, all the way through a
// Practice match and back (owner, 12 Dec 2026: "with Reduce motion on, the
// UI broke badly" in Practice on an iPhone). The battle camera held a fixed
// overview with the switch on: on a phone it showed the court at the
// phone's width, its top and bottom cut, and never followed, so your
// fighter walked off the screen or under the touch controls, a fraction of
// its usual size. Now it follows as with full motion, with no look-ahead
// and no eased zoom (follow-camera.ts).

/** Your fighter's corner of the court, and the target's far corner. */
const ME = { x: 120, y: 870 };
const TARGET = { x: 1500, y: 40 };

/** The arena camera: its zoom and how much of the world it shows. */
const camera = (page: Page) =>
  page.evaluate(() => {
    const c = (window as any).__rmGame.scene.getScene("arena").cameras.main;
    const v = c.worldView;
    return {
      zoom: c.zoomX,
      left: v.left,
      right: v.right,
      top: v.top,
      bottom: v.bottom,
    };
  });

/** Flip the switch from the Settings dialog, as a player does. */
async function flipMotion(page: Page, opener: string, on: boolean) {
  await page.click(opener);
  const toggle = page.locator("#dialog #settings-motion");
  await expect(toggle).toBeVisible();
  if ((await toggle.getAttribute("aria-checked")) !== String(on))
    await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", String(on));
  await page.keyboard.press("Escape");
  await expect(toggle).toBeHidden();
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.dataset.motion ?? ""),
    )
    .toBe(on ? "reduced" : "");
}

for (const s of [
  { name: "phone-small", viewport: { width: 667, height: 375 } },
  { name: "phone", viewport: { width: 844, height: 390 } },
  { name: "phone-island", viewport: { width: 852, height: 393 }, island: true },
])
  test(`Practice with Reduce motion on: Lobby, fight, results and back (${s.name})`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: s.viewport,
      hasTouch: true,
      isMobile: true,
    });
    try {
      const page = await context.newPage();
      // The player's switch, never the device's (reduced-motion.ts).
      await page.addInitScript(() => {
        (window as { __deviceMotion?: boolean }).__deviceMotion = false;
      });
      // The Phaser game, to read its camera (as court-apron.spec.ts does).
      await page.route(
        (url) => url.pathname.endsWith("/main.ts"),
        async (route) => {
          const response = await route.fetch();
          await route.fulfill({
            response,
            body: (await response.text()).replace(
              "gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
              "window.__rmGame=gameInstance;gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
            ),
          });
        },
      );
      await skipTour(page);
      const errors = await openLobby(page);
      if ("island" in s) await setInsets(page, ISLAND);
      await flipMotion(page, "#home-settings", true);
      await snap(page, info, `rm-match-lobby-${s.name}`);

      // PLAY → Practice, as a player picks it.
      await page.evaluate(
        ([me, target]) =>
          (window as any).__room("practice", {
            pos: [me.x, me.y, target.x, target.y],
          }),
        [ME, TARGET],
      );
      await page.click("#lobby-play");
      await expect(page.locator(".play-modes")).toBeVisible();
      await snap(page, info, `rm-match-modes-${s.name}`);
      await page.click('.play-modes [data-play="practice"]');
      // The mode screen goes at once with the switch on (play-modes.ts).
      await expect(page.locator(".play-modes")).toHaveCount(0);
      await pushUntilBattle(page);
      await expect(page.locator("body")).toHaveClass(/practice-active/);
      await expect(page.locator("#battle-menu")).toBeVisible();
      await expect(page.locator(".touch-pad .joystick")).toBeVisible();
      // Read the camera with full motion for this match, from the pause menu…
      await flipMotion(page, "#battle-menu", false);
      await expect
        .poll(async () => (await camera(page)).zoom)
        .toBeGreaterThan(0);
      await page.waitForTimeout(1500);
      const full = await camera(page);
      // …and on again, mid-match.
      await flipMotion(page, "#battle-menu", true);
      await page.waitForTimeout(600);
      const reduced = await camera(page);
      await snap(page, info, `rm-match-fight-${s.name}`);
      // Your fighter at its usual size: the zoom full motion settles on.
      expect(reduced.zoom).toBeCloseTo(full.zoom, 2);
      // In the view: its feet, and its body and name above them.
      expect(reduced.left).toBeLessThan(ME.x - 40);
      expect(reduced.right).toBeGreaterThan(ME.x + 40);
      expect(reduced.top).toBeLessThan(ME.y - 120);
      expect(reduced.bottom).toBeGreaterThan(ME.y + 20);

      // Results, then back to the Lobby.
      await page.evaluate(() => {
        const w = window as any;
        delete w.__snap.practice;
        Object.assign(w.__snap, {
          phase: "finished",
          matchId: "rm-test",
          winner: "me",
          vsBot: true,
          scores: { me: 3, "target-ABC123": 0 },
        });
        w.__push();
      });
      await expect(page.locator(".action-overlay h2")).toBeVisible();
      const screen = { x: 0, y: 0, ...s.viewport };
      for (const id of ["rematch", "return"])
        expect(inside(await box(page, `#${id}`), screen)).toBe(true);
      await snap(page, info, `rm-match-results-${s.name}`);
      await page.click("#return");
      await expect(page.locator("#lobby-play")).toBeVisible();
      await expect(page.locator(".action-overlay")).toBeHidden();
      await expect(page.locator("body")).not.toHaveClass(/battle-active/);
      expect(inside(await box(page, "#lobby-play"), screen)).toBe(true);
      await snap(page, info, `rm-match-back-${s.name}`);
      expect(
        await page.evaluate(() => document.documentElement.dataset.motion),
      ).toBe("reduced");
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
