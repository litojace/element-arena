import { expect, test, type Page } from "@playwright/test";
import { openPlaza, snap } from "./helpers";

/*
 * Orb Ball on the screen (docs/plaza-net.md): Dash is KICK with the ball at
 * your feet, by thumb and by key; the three bots play in football kits; the
 * arrows and the shirt say which side you are on.
 */
test.use({ viewport: { width: 667, height: 375 }, hasTouch: true });

/** You in blue at (x, y), the ball `ahead` px to your right, no bots. */
async function atTheBall(page: Page, ahead = 45) {
  await page.evaluate((ahead) => {
    const w = window as any,
      match = [...w.__plazaWorld.copies.values()][0].pitch.match,
      at = { x: 2250, y: 900 };
    match.bots = [];
    Object.assign(match.ball, { x: at.x + ahead, y: at.y });
    Object.assign(match.ball, { z: 0, vx: 0, vy: 0, vz: 0, lock: 0 });
    w.__plazaPosition(at.x, at.y);
    w.__plaza.place(at);
  }, ahead);
}
const ballX = (page: Page) =>
  page.evaluate(() => (window as any).__plaza.ball.x as number);

test("with the ball at your feet Dash is KICK, and it shoots", async ({
  page,
}, info) => {
  const errors = await openPlaza(page);
  const dash = page.locator("#pz-dash");
  await expect(dash.locator(".word")).toHaveText("Dash");
  await atTheBall(page);
  await expect(dash).toHaveClass(/kick/);
  await expect(dash.locator(".word")).toHaveText("Kick");
  // One button in one place: the same size, and a whole ball over the word.
  const box = (await dash.boundingBox())!;
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  const art = (await dash.locator(".pz-kick-ball").boundingBox())!;
  expect(art.x).toBeGreaterThan(box.x);
  expect(art.y).toBeGreaterThan(box.y);
  await snap(page, info, "orb-ball-kick");
  await dash.dispatchEvent("pointerdown");
  // Past the reach of any touch: it was shot, at the goal on the right.
  await expect.poll(() => ballX(page)).toBeGreaterThan(2420);
  await expect(dash).not.toHaveClass(/kick/);
  await expect(dash.locator(".word")).toHaveText("Dash");
  // By key too.
  await atTheBall(page);
  await expect(dash).toHaveClass(/kick/);
  await page.locator(".plaza-layer").dispatchEvent("keydown", { key: "Shift" });
  await expect.poll(() => ballX(page)).toBeGreaterThan(2420);
  expect(errors).toEqual([]);
});

test("three bots in kits, and a mark for your side and goal", async ({
  page,
}, info) => {
  const errors = await openPlaza(page);
  await page.evaluate(() => {
    const w = window as any,
      at = { x: 2280, y: 960 };
    w.__plazaPosition(at.x, at.y);
    w.__plaza.place(at);
  });
  await expect
    .poll(() => page.evaluate(() => (window as any).__plaza.orbBall.side))
    .toBe(0);
  const kits = await page.evaluate(() =>
    [...(window as any).__plaza.others.values()]
      .map((b: any) => b.skin?.skin ?? "")
      .filter((s: string) => s.startsWith("football-"))
      .sort(),
  );
  // You and the Striker in blue, against two in red.
  await expect(kits).toEqual(["football-0-9", "football-1-4", "football-1-7"]);
  await page.waitForTimeout(600);
  await snap(page, info, "orb-ball-sides");
  expect(errors).toEqual([]);
});

test("GOAL! stands at the goal the ball went into", async ({ page }) => {
  const errors = await openPlaza(page);
  // The news comes with the ball already back on the centre spot.
  const signs = await page.evaluate(() => {
    const w = window as any;
    return [0, 1].map((side) => {
      const news = { kind: "goal", id: "someone", name: "Mia", side };
      w.__sock.fire("plaza-news", news);
      return w.__plaza.signs().at(-1);
    });
  });
  // Blue (0) attacks the right goal, red the left one.
  expect(signs).toEqual([
    { text: "GOAL!", x: 2580, y: 850 },
    { text: "GOAL!", x: 1980, y: 850 },
  ]);
  expect(errors).toEqual([]);
});
