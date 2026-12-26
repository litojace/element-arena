/** The three walking down, left, right and away in a fight, then casting: a
 * few frames of each, to see how the cloth moves. */
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { test, type Page } from "@playwright/test";
import { withFight } from "../../champion-redesign/court/arena-page";
import { COLLECTION, COSTUMED, costumeOf } from "../champions";
import { ask, cropsOf, VERSIONS } from "./versions";

const OUT = resolve(process.env.OUT ?? "costumes-2-0");
mkdirSync(OUT, { recursive: true });
const FPS = 30;
/** What they do, for how many ticks, and at which of them a picture is taken. */
const MOVES = [
  { name: "down", dx: 0, dy: 1 },
  { name: "left", dx: -1, dy: 0 },
  { name: "right", dx: 1, dy: 0 },
  { name: "away", dx: 0, dy: -1 },
  { name: "basic", dx: 0, dy: 0, basic: true },
  { name: "skill", dx: 0, dy: 0, skill: 1 },
];
type Move = (typeof MOVES)[number];
const TICKS = 20,
  SHOTS = [8, 11, 14, 17];

/** One tick of the match, everyone making the same move. */
const step = async (page: Page, move: Move, first: boolean) => {
  await page.evaluate(
    async ({ move, first }) => {
      const w = window as any,
        m = await import("/rooms.ts" as string),
        a = w.__arena;
      for (const p of a.players)
        a.submit(p, {
          ...m.blankInput(),
          seq: p.ack + 1,
          dx: move.dx,
          dy: move.dy,
          aimX: p.x + move.dx * 200,
          aimY: p.y + (move.dy || (move.dx ? 0 : 1)) * 200,
          basic: !!move.basic,
          skill: first ? (move.skill ?? -1) : -1,
        });
      a.tick();
      w.__snap = m.packSnapshot(a.snapshot());
      w.__push();
    },
    { move, first },
  );
  await page.clock.runFor(1000 / FPS);
};

for (const version of VERSIONS)
  test(`walk ${version}`, async ({ browser }) => {
    await withFight(
      browser,
      {
        mode: "ffa",
        court: "frostbite-lake",
        cast: ["voltkit", ...COSTUMED],
        skins: {
          name: COLLECTION,
          ids: (["voltkit", ...COSTUMED] as const).map(costumeOf),
        },
        standing: { x: 700, y: 640 },
      },
      "polished",
      async (page) => {
        const still = { name: "still", dx: 0, dy: 0 };
        await step(page, still, true);
        // The fighters' art loads in real time.
        await page.waitForTimeout(2500);
        await page.clock.pauseAt(
          (await page.evaluate(() => Date.now())) + 1000,
        );
        // The picture catches up with the match before anyone walks.
        for (let f = 0; f < 45; f++) await step(page, still, false);
        for (const move of MOVES)
          for (let f = 1; f <= TICKS; f++) {
            await step(page, move, f === 1);
            if (SHOTS.includes(f))
              await page.screenshot({
                path: join(OUT, `walk-${version}-${move.name}-${f}.png`),
              });
          }
      },
      {
        graphics: "high",
        crops: await cropsOf(browser, version),
        prepare: async (page) => {
          await ask(page, version);
          await page.clock.install();
        },
      },
    );
  });
