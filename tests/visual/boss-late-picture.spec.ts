import { test, expect, type Page } from "@playwright/test";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
} from "./helpers";
import type { RaidBossId } from "../../packages/shared/src/raid-roster";

// A boss's picture that is missing in a fight is asked for again, and its
// shadow and shape stand in for it meanwhile (boss-redesign/stand-in/). It used
// to be painted on the spot, which stopped the game for 8 to 64 seconds.

/** The pictures themselves, not the modules that hold their addresses. */
const PICTURES = /\/boss-redesign\/painted\/[^/]+\.webp$/;
/**
 * The longest a frame may take, in milliseconds, whatever the picture does: a
 * swap also builds the new arena. On the cloud container's slow renderer one
 * takes up to about 700; a boss painted on the spot took 7,700 or more.
 */
const LONGEST_FRAME = 4000;

/** Every boss, and how the names of its bodies' roots begin. */
const BODIES: Record<Exclude<RaidBossId, "fawnfare">, string[]> = {
  grumblecrag: ["cragmuff-boss"],
  tidewyrm: ["vector-boss-tidewyrm"],
  gloomshade: ["vector-boss-gloomshade:"],
  somnara: ["snoozaku-boss"],
  prismatail: ["prismell-boss"],
  emberwing: ["vector-boss-emberwing"],
  "storm-twins": ["vector-boss-twin-0", "vector-boss-twin-1"],
};
type Boss = keyof typeof BODIES;
const BOSSES = Object.keys(BODIES) as Boss[];

// Version 1's bosses have no picture to miss: they are painted.
test.skip(process.env.VISUAL_CAST === "classic", "no pictures in this cast");

/** What a player sees of the boss: its shape, its own pieces, or both as they change over. */
const seen = (page: Page, boss: Boss) =>
  page.evaluate((names) => {
    const scene = (window as any).__late.scene.getScene("arena");
    return names.map((name: string) => {
      const root = scene.children.list.find(
        (o: any) => o.visible && o.name?.startsWith(name),
      );
      if (!root) return "nothing";
      const shape = root.list.some((o: any) => o.name === "boss-stand-in"),
        pieces = root.list.some(
          (o: any) =>
            o.type === "Container" &&
            o.alpha > 0 &&
            o.list.some((i: any) => i.visible && i.alpha > 0),
        );
      return [shape && "shape", pieces && "boss"].filter(Boolean).join("+");
    });
  }, BODIES[boss]);
const all = (boss: Boss, what: string) => BODIES[boss].map(() => what);

async function fight(page: Page, boss: Boss) {
  await exposeBattleGame(page, "__late");
  const errors = await openHub(page);
  await page.evaluate((boss) => (window as any).__room("raid", { boss }), boss);
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  return errors;
}
/** Time every frame from here; the longest is what this gives back when asked. */
async function timeFrames(page: Page) {
  await page.evaluate(() => {
    let last = performance.now();
    (window as any).__longest = 0;
    const frame = () => {
      const now = performance.now();
      (window as any).__longest = Math.max(
        (window as any).__longest,
        now - last,
      );
      last = now;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  return () => page.evaluate(() => (window as any).__longest as number);
}
/** Swap the boss in the running fight, on the court it is on: a match has one,
 *  painted before it starts, and painting six in the fight took CI 7 to 9 s. */
const swapTo = (page: Page, boss: Boss) =>
  page.evaluate((boss) => {
    const w = window as any;
    const { arena } = w.__snap;
    w.__room("raid", { boss });
    w.__snap.arena = arena;
    w.__push();
  }, boss);
/** A charge is on its way across the arena. */
const warn = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      s = w.__snap;
    s.raid.warnings = [
      {
        id: 900,
        kind: "charge",
        startedAt: s.time,
        at: s.time + 2,
        lockAt: s.time + 1,
        targetId: "me",
        x: 1100,
        y: 450,
        tx: 500,
        ty: 450,
        radius: 80,
      },
    ];
    w.__push();
  });

test("a boss picture that fails at first is asked for again, and the boss comes", async ({
  page,
}, info) => {
  let down = true;
  await page.route(PICTURES, (route) =>
    down ? route.abort() : route.continue(),
  );
  const errors = await fight(page, "grumblecrag"),
    longest = await timeFrames(page);
  await expect
    .poll(() => seen(page, "grumblecrag"), { intervals: [50] })
    .toEqual(["shape"]);
  await snap(page, info, "late-picture-shape");
  down = false;
  await expect.poll(() => seen(page, "grumblecrag")).toEqual(["boss"]);
  await snap(page, info, "late-picture-landed");
  expect(await longest()).toBeLessThan(LONGEST_FRAME);
  expect(errors).toEqual([]);
});

test("a fight whose boss picture never comes is played on its shape", async ({
  page,
}, info) => {
  test.setTimeout(240_000);
  await page.route(PICTURES, (route) => route.abort());
  await fight(page, "grumblecrag");
  const longest = await timeFrames(page);
  for (const boss of BOSSES) {
    if (boss !== "grumblecrag") await swapTo(page, boss);
    await expect.poll(() => seen(page, boss)).toEqual(all(boss, "shape"));
    await warn(page);
    await page.waitForTimeout(400);
    await snap(page, info, `no-picture-${boss}`);
    // Its health and its name are there, and it moves with the fight.
    await expect(page.locator("#raid-hud")).toBeVisible();
  }
  expect(await longest()).toBeLessThan(LONGEST_FRAME);
});

test("a boss that comes into a running fight never stops it", async ({
  page,
}) => {
  test.setTimeout(240_000);
  const errors = await fight(page, "grumblecrag"),
    longest = await timeFrames(page);
  for (const boss of BOSSES.slice(1)) {
    await swapTo(page, boss);
    await expect.poll(() => seen(page, boss)).toEqual(all(boss, "boss"));
  }
  expect(await longest()).toBeLessThan(LONGEST_FRAME);
  expect(errors).toEqual([]);
});
