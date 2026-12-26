import { expect, test } from "@playwright/test";
import {
  openHub,
  pushUntilBattle,
  settle,
  skipTour,
  startPractice,
} from "./helpers";

// A room may deal you a fighter you never picked: Fighter Roulette, or a
// story stage that picks for you (c3-t2). Out of the room, you are the
// fighter you picked last again (room/your-fighter.ts). It used to stay the
// dealt one until the game was opened again (24 Dec 2026).
test("a fighter a room deals you isn't yours once you leave", async ({
  page,
}) => {
  await skipTour(page);
  await openHub(page);
  const name = page.locator("#lobby-fighter-name");
  await expect(name).not.toBeEmpty();
  const yours = (await name.textContent())!;
  expect(yours).not.toMatch(/mossloth/i);
  await page.evaluate(() => {
    const w = window as any;
    w.__room("practice", { phase: "playing" });
    w.__snap.vsBot = true;
    w.__snap.players.find((p: any) => p.id === "me").character = "mossloth";
  });
  await startPractice(page);
  await pushUntilBattle(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__snap.phase = "finished";
    w.__snap.winner = "me";
    w.__push();
  });
  const leave = page.locator("#return");
  await expect(leave).toBeVisible();
  await settle(page);
  await leave.click();
  await expect(name).toBeVisible();
  await settle(page);
  await expect(name).toHaveText(yours);
});
