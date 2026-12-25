import { expect, test, type Page } from "@playwright/test";
import { openPlaza, settle, snap } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
import { PLAZA_KICK } from "../../packages/shared/src/plaza-ball";

/*
 * Orb Ball on the screen (docs/orb-ball.md): Dash is KICK with the ball at
 * your feet, by thumb and by key; four bots play in football kits, two a
 * side; a person's goals are counted beside their name.
 */
test.use({ viewport: { width: 667, height: 375 }, hasTouch: true });

/** You at (2250, 900), the ball `ahead` px to your right, no bots. */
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
  // By key too, once another shot is allowed: a quick run came back within
  // PLAZA_KICK.every of the first, and that press is no shot.
  await page.waitForTimeout(PLAZA_KICK.every * 1000 + 100);
  await atTheBall(page);
  await expect(dash).toHaveClass(/kick/);
  await page.locator(".plaza-layer").dispatchEvent("keydown", { key: "Shift" });
  await expect.poll(() => ballX(page)).toBeGreaterThan(2420);
  expect(errors).toEqual([]);
});

test("four bots in kits, and your goals beside your name", async ({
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
    .poll(() =>
      page.evaluate(() =>
        [...(window as any).__plaza.others.values()]
          .map((b: any) => b.skin?.skin ?? "")
          .filter((s: string) => s.startsWith("football-"))
          .sort(),
      ),
    )
    .toEqual(["football-0-1", "football-0-9", "football-1-1", "football-1-7"]);
  const goals = () =>
    page.evaluate(() => {
      const w = window as any;
      return w.__plaza.orbBall.goalsOf(
        [...w.__plazaWorld.visitors.values()][0].profile.id,
      );
    });
  expect(await goals()).toBe(0);
  // Two of them, one at each end: both count for you.
  for (const way of [1, -1]) {
    await page.evaluate((way) => {
      const w = window as any,
        match = [...w.__plazaWorld.copies.values()][0].pitch.match,
        me = [...w.__plazaWorld.visitors.values()][0].profile.id;
      // Nobody in the way of it.
      for (const b of match.bots) Object.assign(b.body, { x: 2280, y: 700 });
      match.last = me;
      Object.assign(match.ball, {
        x: way > 0 ? 2560 : 2000,
        y: 900,
        z: 0,
        vx: 700 * way,
        vy: 0,
        vz: 0,
        lock: 0,
      });
    }, way);
    await expect.poll(goals).toBe(way > 0 ? 1 : 2);
  }
  await page.waitForTimeout(600);
  await snap(page, info, "orb-ball-goals");
  expect(errors).toEqual([]);
});

/** "GOAL!" as you score at the goal `side` attacks from `y` in the pitch's
 * middle: which goal it is at, what of the HUD touches its words at any point
 * of their rise, and what else tells it: a line for a screen reader, no toast
 * (it lay over the players and the ball, 25 Dec 2026). */
async function goalSign(page: Page, side: 0 | 1, y: number) {
  await page.evaluate((y) => {
    const w = window as any;
    w.__plazaPosition(2280, y);
    w.__plaza.place({ x: 2280, y });
  }, y);
  // The camera has come to rest on you.
  await page.waitForTimeout(900);
  return page.evaluate((side) => {
    const w = window as any,
      me = [...w.__plazaWorld.visitors.values()][0].profile.id;
    w.__sock.fire("plaza-news", { kind: "goal", id: me, name: "Mia", side });
    const sign = w.__plaza.signs().at(-1),
      cv = document.querySelector<HTMLCanvasElement>(".plaza-layer canvas")!,
      g = document.createElement("canvas").getContext("2d")!,
      Z = w.__plaza.view().z;
    g.font = `400 72px ${getComputedStyle(document.documentElement).getPropertyValue("--font-display")}`;
    const m = g.measureText(sign.text),
      at = sign.screen;
    // Who scored stands under it (drawSignBy), narrower than the word here.
    g.font = g.font.replace("72px", "32px");
    const by = g.measureText(sign.by);
    if (by.width > m.width) throw new Error("the name is the wider line");
    const box = {
      x0: at.x - (m.width / 2) * Z,
      x1: at.x + (m.width / 2) * Z,
      y0: at.y - (m.actualBoundingBoxAscent + 50) * Z,
      y1: at.y + (40 + by.actualBoundingBoxDescent) * Z,
    };
    const cut = w.__plaza
      .hudCovers()
      .rects.filter(
        (c: any) =>
          c.x0 < box.x1 && c.x1 > box.x0 && c.y0 < box.y1 && c.y1 > box.y0,
      );
    const onScreen =
      box.x0 >= 0 &&
      box.y0 >= 0 &&
      box.x1 <= cv.clientWidth &&
      box.y1 <= cv.clientHeight;
    return {
      text: sign.text,
      by: sign.by,
      x: sign.x,
      cut,
      onScreen,
      toasted: document.querySelector("#toast")!.classList.contains("show"),
      aloud: document.querySelector("#pz-aloud")!.textContent,
    };
  }, side);
}

test("GOAL! stands whole at the goal the ball went into", async ({ page }) => {
  const errors = await openPlaza(page);
  for (const [width, height] of [
    [667, 375],
    [844, 390],
    [852, 393],
  ]) {
    await page.setViewportSize({ width, height });
    if (width === 852) await setInsets(page, ISLAND);
    // Low, in the middle and high on the pitch. Blue (0) attacks the right
    // goal, red the left one.
    for (const y of [1100, 900, 700])
      for (const side of [0, 1] as const)
        expect(
          await goalSign(page, side, y),
          `${width}×${height}, side ${side}, you at ${y}`,
        ).toEqual({
          text: "GOAL!",
          by: "Mia",
          x: side === 0 ? 2580 : 1980,
          cut: [],
          onScreen: true,
          toasted: false,
          aloud: "GOAL! You scored",
        });
  }
  expect(errors).toEqual([]);
});

test("somebody else's goal is told by the sign alone at the pitch", async ({
  page,
}) => {
  await openPlaza(page);
  const told = await page.evaluate(() => {
    const w = window as any;
    w.__plazaPosition(2280, 900);
    w.__plaza.place({ x: 2280, y: 900 });
    w.__sock.fire("plaza-news", {
      kind: "goal",
      id: "someone",
      name: "Mia",
      side: 0,
    });
    return {
      signs: w.__plaza.signs().map((s: any) => s.by),
      feed: document.querySelector("#pz-feed")!.textContent,
      toast: document.querySelector("#toast")!.classList.contains("show"),
      aloud: document.querySelector("#pz-aloud")!.textContent,
    };
  });
  expect(told).toEqual({
    signs: ["Mia"],
    feed: "",
    toast: false,
    aloud: "Mia scored a goal on the pitch",
  });
});

test("the day's first goal's coins don't cover the match", async ({
  page,
}, info) => {
  await openPlaza(page);
  // At the pitch under the header; elsewhere in the toast's usual place.
  for (const [x, y, high] of [
    [2280, 900, true],
    [1500, 900, false],
  ] as const) {
    await page.evaluate(
      ([x, y]) => {
        const w = window as any,
          before = structuredClone(w.__plaza.progress);
        w.__plazaPosition(x, y);
        w.__plaza.place({ x, y });
        before.quests.goal = { n: 0, done: false };
        w.__sock.fire("plaza-progress", before);
        const after = structuredClone(before);
        after.quests.goal = { n: 1, done: true };
        w.__sock.fire("plaza-progress", after);
      },
      [x, y],
    );
    const toast = page.locator("#toast.show");
    await expect(toast).toHaveText("+15 coins");
    await settle(page);
    const box = (await toast.boundingBox())!;
    await snap(page, info, `orb-ball-coins-${high ? "pitch" : "away"}`);
    expect(box.y + box.height < 375 / 2 - 40, `at ${x}, ${y}`).toBe(high);
  }
});

test("news of a goal shows no sign to someone away from the pitch", async ({
  page,
}) => {
  await openPlaza(page);
  const signs = await page.evaluate(() => {
    const w = window as any,
      news = { kind: "goal", id: "someone", name: "Mia", side: 0 };
    w.__plazaPosition(1500, 900);
    w.__plaza.place({ x: 1500, y: 900 });
    w.__sock.fire("plaza-news", news);
    return w.__plaza.signs();
  });
  expect(signs).toEqual([]);
});
