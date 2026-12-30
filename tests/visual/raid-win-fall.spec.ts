import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  skipTour,
} from "./helpers";

// A beaten raid boss falls on the court first, and the results come 2.4 s
// later (style.css, raid-victory-reveal). The fight's loop rests under them,
// but it fell asleep 0.6 s after the win: the fall stood still, or the court
// went dark, for as long as nothing covered it.
/**
 * Beats a raid boss with `css` on the page, and waits until the loop rests
 * under the results: the frames seen before they covered the court, and how
 * many of those had the loop asleep.
 */
async function beatBoss(page: Page, css = "") {
  await exposeBattleGame(page, "__game");
  await skipTour(page);
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("raid", { boss: "grumblecrag" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  if (css) await page.addStyleTag({ content: css });
  await page.evaluate(() => {
    const w = window as any;
    const overlay = document.querySelector("#arena-overlay")!;
    w.__uncovered = 0;
    w.__asleepUncovered = 0;
    w.__restsCovered = false;
    w.__snap.phase = "finished";
    w.__snap.raid.result = "victory";
    w.__push();
    const look = () => {
      const { visibility, opacity } = getComputedStyle(overlay),
        covered = visibility === "visible" && Number(opacity) === 1,
        asleep = !w.__game.loop.running;
      if (!covered) {
        w.__uncovered++;
        if (asleep) w.__asleepUncovered++;
      } else if (asleep) w.__restsCovered = true;
      if (!w.__restsCovered) requestAnimationFrame(look);
    };
    look();
  });
  await expect(page.locator("#arena-overlay")).toHaveClass(
    /\braid-victory-reveal\b/,
  );
  // Under the results it does rest.
  await expect
    .poll(() => page.evaluate(() => (window as any).__restsCovered), {
      timeout: 30_000,
    })
    .toBe(true);
  return page.evaluate(() => {
    const w = window as any;
    return { uncovered: w.__uncovered, asleep: w.__asleepUncovered };
  });
}

test("a beaten boss's court is drawn until the results cover it", async ({
  page,
}) => {
  const frames = await beatBoss(page);
  expect(frames.uncovered, "frames seen before the results").toBeGreaterThan(5);
  expect(frames.asleep, "of them with the court asleep").toBe(0);
});

// Where drawing is slow, the results' animation starts late while the clock
// runs on: the court slept up to 0.3 s before they covered it (CI, 30 Dec).
test("a beaten boss's court is drawn until results that start late cover it", async ({
  page,
}) => {
  const frames = await beatBoss(
    page,
    "#arena-overlay.raid-victory-reveal { animation-delay: 1s !important }",
  );
  expect(frames.uncovered, "frames seen before the results").toBeGreaterThan(5);
  expect(frames.asleep, "of them with the court asleep").toBe(0);
});

// Reduce motion shows the results at once: no animation to wait for the end of.
test("the court rests under a beaten boss's results with Reduce motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const frames = await beatBoss(page);
  expect(frames.asleep, "frames with the court asleep and seen").toBe(0);
  const animation = await page
    .locator("#arena-overlay")
    .evaluate((overlay) => getComputedStyle(overlay).animationName);
  expect(animation, "the switch reached the results").toBe("none");
});
