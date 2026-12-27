/**
 * What a frame of a fight draws, in the costumes as they were drawn before and
 * as they are now, through the same fight on a fixed clock, frame by frame:
 *
 * - "drawn": six of one champion, counted. Counts come out the same on every
 *   machine, where milliseconds jump.
 * - "timed": two of each costume together, a frame's milliseconds, the new
 *   costumes first and last. The "cost" test runs in real time, where a slow
 *   frame has more ticks of the fight to catch up on and gets slower still.
 *
 *   CHAMPIONS=shadopus,lumoth (or GROUP=<name>) OUT=<folder> npx playwright test \
 *     --config scripts/costumes-2-0/game/playwright.config.ts -g "drawn |timed"
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test, type Browser, type Page } from "@playwright/test";
import { withFight } from "../../champion-redesign/court/arena-page";
import { STAGE, WORN } from "../champions";
import { championOf } from "../groups";
import type { Version } from "../looks";
import { onFixedClock } from "./fixed-clock";
import { ask, cropsOf, VERSIONS } from "./versions";

const OUT = resolve(process.env.OUT ?? "costumes-2-0");
mkdirSync(OUT, { recursive: true });
/** Every basic, skill and ultimate has been cast by then (startFight). */
const FRAMES = 330;

/** In the page: adds up what the arena's scene shows, by the kind of thing. */
function countFrame() {
  const w = window as any,
    scene = w.__game.scene.getScene("arena");
  const kinds: Record<string, { pieces: number; area: number }> = {};
  const add = (kind: string, area: number) => {
    const sum = (kinds[kind] ??= { pieces: 0, area: 0 });
    sum.pieces++;
    sum.area += area;
  };
  const walk = (thing: any, scale: number) => {
    if (!thing.visible || !thing.alpha) return;
    const own = scale * Math.abs((thing.scaleX ?? 1) * (thing.scaleY ?? 1));
    if (thing.list) return thing.list.forEach((t: any) => walk(t, own));
    // A Graphics has no area of its own: count its drawing commands.
    if (thing.commandBuffer)
      return add(`graphics ${thing.name}`, thing.commandBuffer.length);
    if (thing.frame)
      add(
        `image ${String(thing.texture.key).replace(/[-:.\d].*/, "")}`,
        thing.frame.cutWidth * thing.frame.cutHeight * own,
      );
  };
  scene.children.list.forEach((thing: any) => walk(thing, 1));
  return kinds;
}

/** Runs `work` in a fight of one in each of `skins`, in that version. */
const fightIn = async (
  browser: Browser,
  version: Version,
  skins: readonly string[],
  work: (page: Page) => Promise<void>,
) =>
  withFight(
    browser,
    {
      mode: "ffa",
      court: "lantern-yard",
      cast: skins.map(championOf),
      skins: { name: WORN.name, ids: [...skins], stage: STAGE },
    },
    "polished",
    work,
    {
      crops: await cropsOf(browser, version),
      prepare: async (page) => {
        await ask(page, version);
        await page.clock.install();
      },
    },
  );
const save = (name: string, data: unknown) =>
  writeFileSync(join(OUT, `${name}.json`), JSON.stringify(data, null, 2));

/** Each kind's pieces and area in a frame, on average. */
async function countFight(page: Page) {
  const step = await onFixedClock(page);
  const sums: ReturnType<typeof countFrame> = {};
  for (let f = 0; f < FRAMES; f++) {
    await step();
    for (const [kind, { pieces, area }] of Object.entries(
      await page.evaluate(countFrame),
    )) {
      const sum = (sums[kind] ??= { pieces: 0, area: 0 });
      sum.pieces += pieces / FRAMES;
      sum.area += area / FRAMES;
    }
  }
  return sums;
}

/** A frame's milliseconds, with the drawing waited for: mean and middle. */
async function timeFight(page: Page) {
  const step = await onFixedClock(page);
  const drawn = () =>
    page.evaluate(() => {
      const { gl } = (window as any).__game.renderer;
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    });
  const times: number[] = [];
  for (let f = 0; f < FRAMES; f++) {
    const from = performance.now();
    await step();
    await drawn();
    times.push(performance.now() - from);
  }
  return {
    mean: times.reduce((a, b) => a + b, 0) / FRAMES,
    middle: times.toSorted((a, b) => a - b)[FRAMES / 2]!,
  };
}

for (const skin of WORN.skins)
  for (const version of VERSIONS)
    test(`drawn ${skin} ${version}`, ({ browser }) =>
      fightIn(browser, version, Array<string>(6).fill(skin), async (page) =>
        save(`drawn-${skin}-${version}`, await countFight(page)),
      ));

test("timed", async ({ browser }) => {
  // Eight fights of a minute and a half.
  test.setTimeout(1_800_000);
  const rows: object[] = [];
  const twice = [...WORN.skins, ...WORN.skins];
  const turns: Version[] = ["pick", "today", "today", "pick"];
  for (let round = 0; round < (Number(process.env.ROUNDS) || 2); round++)
    for (const version of turns)
      await fightIn(browser, version, twice, async (page) => {
        rows.push({ version, round, ...(await timeFight(page)) });
        console.log(JSON.stringify(rows.at(-1)));
        save("timed", rows);
      });
});
