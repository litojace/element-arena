/**
 * The redesigned champions in the running game, in a duel and a 2v2 on a pale
 * court and a dark one, at a phone's size, beside today's in the same fight.
 *
 * "pictures" steps the page's clock, so both casts are caught at the same
 * moments: <OUT>/<court>-<mode>-<version>-<n>.png. "cost" lets the fight run
 * and writes what a frame costs, today and new in turn: <OUT>/cost.json. This
 * machine draws on its CPU, so read the two beside each other, never as a
 * phone's frame rate. "cost goldmend" dresses everyone in it
 * (cost-goldmend.json).
 *
 *   OUT=/tmp/fights npx playwright test --config scripts/champion-redesign/court/playwright.config.ts [-g pictures|cost]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "@playwright/test";
import { withFight } from "./arena-page";
import { measureCrops } from "./crops";
import { FIGHTS, GOLDMEND, looksOf, nameOf, SKINNED, VERSIONS } from "./fights";

const OUT = resolve(process.env.OUT ?? "court-fights");
const FPS = 30;
/** Walking, basic attacks, skills and ultimates, then the winner (frames). */
const MOMENTS = [24, 50, 78, 150, 194, 202, 210];
const WON_AT = 180;
/** Each cast is measured this often, in turn, for this long. */
const ROUNDS = Number(process.env.ROUNDS) || 4;
const SECONDS = 6;
mkdirSync(OUT, { recursive: true });

for (const fight of [...FIGHTS, SKINNED, ...GOLDMEND])
  for (const [version, cast] of Object.entries(VERSIONS))
    test(`pictures ${nameOf(fight)} ${version}`, async ({ browser }) => {
      await withFight(
        browser,
        fight,
        cast,
        async (page) => {
          const step = async () => {
            await page.evaluate(() => (window as any).__tick());
            await page.clock.runFor(1000 / FPS);
          };
          await step();
          // The fighters' art loads in real time.
          await page.waitForTimeout(2500);
          await page.clock.pauseAt(
            (await page.evaluate(() => Date.now())) + 1000,
          );
          for (let f = 1; f <= MOMENTS.at(-1)!; f++) {
            if (f === WON_AT)
              await page.evaluate(() => (window as any).__win());
            await step();
            const shot = MOMENTS.indexOf(f);
            if (shot >= 0)
              await page.screenshot({
                path: join(OUT, `${nameOf(fight)}-${version}-${shot}.png`),
              });
          }
        },
        {
          // As the game crops its own: whole-canvas art is still loading
          // its light layers when the pictures are taken.
          crops: await measureCrops(browser, looksOf(fight)),
          prepare: (page) => page.clock.install(),
        },
      );
    });

for (const [label, fights] of [
  ["cost", FIGHTS],
  ["cost goldmend", GOLDMEND],
] as const)
  test(label, async ({ browser }) => {
    test.setTimeout(fights.length * ROUNDS * 2 * 60_000);
    const rows: object[] = [];
    const crops = await measureCrops(browser, fights.flatMap(looksOf));
    for (const fight of fights)
      for (let round = 0; round < ROUNDS; round++)
        // Each goes first in turn: a machine that warms up favors neither.
        for (const [version, cast] of round % 2
          ? Object.entries(VERSIONS).reverse()
          : Object.entries(VERSIONS))
          await withFight(
            browser,
            fight,
            cast,
            async (page) => {
              await page.evaluate(() => {
                const w = window as any;
                const scene = w.__game.scene.getScene("arena"),
                  update = scene.sys.sceneUpdate.bind(scene),
                  gl = w.__game.renderer.gl;
                w.__cost = { update: [], frame: [], draws: 0 };
                let last = performance.now();
                scene.sys.sceneUpdate = (...args: [number, number]) => {
                  const from = performance.now();
                  update(...args);
                  w.__cost.update.push(performance.now() - from);
                  // Not the delta the scene is given: the engine smooths that.
                  w.__cost.frame.push(from - last);
                  last = from;
                };
                for (const name of ["drawArrays", "drawElements"]) {
                  const draw = gl[name].bind(gl);
                  gl[name] = (...args: unknown[]) => {
                    w.__cost.draws++;
                    draw(...args);
                  };
                }
                const from = performance.now();
                let done = 0;
                setInterval(() => {
                  const due = Math.floor(
                    ((performance.now() - from) * 30) / 1000,
                  );
                  done = Math.max(done, due - 10);
                  for (; done < due; done++) w.__tick();
                }, 1000 / 30);
              });
              await page.waitForTimeout(5000);
              await page.evaluate(() =>
                Object.assign((window as any).__cost, {
                  update: [],
                  frame: [],
                  draws: 0,
                }),
              );
              const client = await page.context().newCDPSession(page);
              await client.send("Performance.enable");
              const script = async () =>
                (await client.send("Performance.getMetrics")).metrics.find(
                  ({ name }) => name === "ScriptDuration",
                )!.value;
              const before = await script();
              await page.waitForTimeout(SECONDS * 1000);
              const busy = (await script()) - before;
              const row = await page.evaluate(() => {
                const { update, frame, draws } = (window as any).__cost;
                const mean = (v: number[]) =>
                  v.reduce((a, b) => a + b, 0) / v.length;
                const p95 = (v: number[]) =>
                  v.toSorted((a, b) => a - b)[Math.floor(v.length * 0.95)];
                return {
                  frames: frame.length,
                  frame: mean(frame),
                  frame95: p95(frame),
                  update: mean(update),
                  update95: p95(update),
                  draws: draws / frame.length,
                };
              });
              const result = {
                fight: nameOf(fight),
                version,
                round,
                ...row,
                scriptPerFrame: (busy * 1000) / row.frames,
              };
              rows.push(result);
              console.log(JSON.stringify(result));
              writeFileSync(
                join(OUT, `${label.replace(" ", "-")}.json`),
                JSON.stringify(rows, null, 2),
              );
            },
            { crops },
          );
  });
