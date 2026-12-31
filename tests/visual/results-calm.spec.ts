// Once it has celebrated, the champion on the results stands still and only
// waves (animation/calm-ending.ts; owner, 31 Dec 2026). Looked at on the canvas
// the player sees, over more than one wave.
import { expect, test, type Page } from "@playwright/test";
import { ENDS, PHONE, SIZE, playOut } from "../../scripts/results-2-0/ends";
import { exposeBattleGame } from "./helpers";
import { pauseClock } from "./paused-clock";

test.use({ viewport: SIZE, isMobile: true, hasTouch: true });

const end = (name: string) => ENDS.find((e) => e.name === name)!;
/** Settled by then, whatever it does (ms); and how long it is watched. */
const SETTLED = 4_500,
  WATCHED = 9_000,
  STEP = 150;

const ASTRABUN = `s.players.find((p) => p.id === "me").character = "astrabun";`;
/** The boss has fallen, and its raiders have celebrated over it (ms). */
const FALLEN = 2_500;

/**
 * How much of the canvas ever changed while it was watched (0 to 1): the band
 * its feet and shadow stand in, and all that is above it.
 */
async function changed(page: Page, watched = WATCHED) {
  const look = (first: boolean) =>
    page.evaluate((first) => {
      const w = window as any,
        canvas = document.querySelector<HTMLCanvasElement>(
          '.rx-scene [data-preview-champion="astrabun"] canvas',
        )!,
        { width, height } = canvas,
        copy = document.createElement("canvas");
      copy.width = width;
      copy.height = height;
      const ctx = copy.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(canvas, 0, 0);
      const { data } = ctx.getImageData(0, 0, width, height);
      if (first) w.__calm = { data, moved: new Uint8Array(width * height) };
      const { data: was, moved } = w.__calm;
      let top = height,
        bottom = 0;
      for (let i = 0; i < width * height; i++) {
        if (was[i * 4 + 3] > 200) {
          top = Math.min(top, Math.floor(i / width));
          bottom = Math.max(bottom, Math.floor(i / width));
        }
        for (let c = 0; c < 4; c++)
          if (Math.abs(data[i * 4 + c] - was[i * 4 + c]) > 40) moved[i] = 1;
      }
      // The soles, and the shadow below them. (Higher up the belly breathes
      // and the tail's tip sways between the legs.)
      const line = Math.round(bottom - (bottom - top) * 0.03),
        share = (from: number, to: number) => {
          const band = moved.subarray(from * width, to * width);
          return band.reduce((n: number, m: number) => n + m, 0) / band.length;
        };
      return { feet: share(line, height), above: share(0, line) };
    }, first);
  let seen = await look(true);
  for (let t = 0; t < watched; t += STEP) {
    await page.clock.runFor(STEP);
    seen = await look(false);
  }
  return seen;
}

for (const name of ["duel-win"])
  test(`${name}: the champion stands on still feet and waves`, async ({
    page,
  }) => {
    await page.clock.install();
    await playOut(
      page,
      {
        ...end(name),
        seats: ASTRABUN,
      },
      { ...PHONE, beforeEnd: pauseClock },
    );
    await page.clock.runFor(SETTLED);
    const { feet, above } = await changed(page);
    expect(above, "it waves").toBeGreaterThan(0.01);
    expect(feet, "its feet and shadow stay").toBeLessThan(0.002);
  });

test("raid-clear: whoever celebrated in the fight comes on standing", async ({
  page,
}) => {
  await page.clock.install();
  await playOut(
    page,
    { ...end("raid-clear"), seats: ASTRABUN },
    { ...PHONE, beforeEnd: pauseClock },
  );
  await page.clock.runFor(FALLEN);
  // As long as a celebration would take.
  const { feet } = await changed(page, 2_400);
  expect(feet, "its feet and shadow stay").toBeLessThan(0.002);
});

test("a rematch won too: it celebrates again on the same stage", async ({
  page,
}) => {
  const won = end("duel-win");
  await page.clock.install();
  await playOut(
    page,
    { ...won, seats: ASTRABUN },
    { ...PHONE, beforeEnd: pauseClock },
  );
  await page.clock.runFor(SETTLED);
  // The next match's countdown, its fight and its end.
  for (const change of [
    `s.phase = "countdown";`,
    `s.phase = "playing";`,
    `${won.end} s.matchId = "rematch";`,
  ]) {
    await page.evaluate((change) => {
      const w = window as any;
      new Function("s", change)(w.__snap);
      w.__push();
    }, change);
    await page.clock.runFor(1_000);
    await expect(page.locator(".rx-stage.is-waiting")).toHaveCount(
      change.includes("rematch") ? 0 : 1,
    );
  }
  const { feet } = await changed(page, 1_200);
  expect(feet, "its celebration is on its feet").toBeGreaterThan(0.01);
});

/** How far my champion's parts still move in the fight (px, or radians). */
async function restless(page: Page, watched: number) {
  const poses: Record<string, number>[] = [];
  for (let t = 0; t < watched; t += STEP) {
    await page.clock.runFor(STEP);
    poses.push(
      await page.evaluate(() => {
        const rig = (window as any).__battle.scene
          .getScene("arena")
          .rigs.get("me");
        return {
          ...Object.fromEntries(
            ["armL", "armR", "legL", "legR"].map((part) => [
              part,
              rig.images.get(part).rotation,
            ]),
          ),
          lift: rig.images.get("legR").y,
          celebrates: Number(rig.controller.state === "victory"),
        };
      }),
    );
  }
  expect(poses.every((p) => p.celebrates)).toBe(true);
  return Object.keys(poses[0]).map((key) => {
    const at = poses.map((p) => p[key]);
    return [key, Math.max(...at) - Math.min(...at)] as const;
  });
}

test("a round's winner celebrates once, then stands until the next", async ({
  page,
}) => {
  await exposeBattleGame(page, "__battle");
  await page.clock.install();
  await playOut(
    page,
    {
      ...end("duel-win"),
      seats: ASTRABUN,
      unsaved: true,
      end: `s.phase = "intermission"; s.roundWinner = "me"; s.roundWinnerTeam = 0; s.remaining = 60;`,
    },
    { ...PHONE, beforeEnd: pauseClock },
  );
  const celebrated = await restless(page, 1_500);
  expect(Math.max(...celebrated.map(([, by]) => by))).toBeGreaterThan(0.3);
  await page.clock.runFor(2_000);
  for (const [part, by] of await restless(page, 3_000))
    expect(by, part).toBeLessThan(part === "lift" ? 1 : 0.1);
});
