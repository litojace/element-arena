/**
 * What a skin's own scenes cost a match (README.md, "Entrances and
 * victories"): a 2v2 of four fighters in the same skin, all arriving, then all
 * winning, at once. The time of every frame while the scenes play, over the
 * same match standing still after them, on this checkout and on the one served
 * at OLD_URL. The two take turns, so the machine's own swings hit both.
 *
 * SCENES="<skin or worn piece>,…"; GRAPHICS=high|medium|low; ROUNDS sizes the sample. This
 * machine draws on its CPU: only the comparison means something, not the ms.
 */
import { test, type Page } from "@playwright/test";
import {
  SIGNATURE_ENTRANCES,
  SIGNATURE_VICTORIES,
} from "../../apps/client/src/skins/signature";
import { learnedLevel, openMatch, seat, startPhase, step } from "./stage";

const OLD_URL = process.env.OLD_URL;
const ROUNDS = Number(process.env.ROUNDS) || 3;
const SCENES = (
  process.env.SCENES ?? "voltkit-stormcrown,voltkit-goldmend"
).split(",");
/** Longer than any scene; what follows is the same match without one. */
const PLAYS_S = 2.7,
  AFTER_S = 0.7;
const PHASES = { entrance: "countdown", victory: "intermission" } as const;
type Slot = keyof typeof PHASES;
/** An Entrance or a Victory all four wear, over no skin; else it is a skin. */
const wornSlot = (id: string): Slot | undefined =>
  id in SIGNATURE_ENTRANCES
    ? "entrance"
    : id in SIGNATURE_VICTORIES
      ? "victory"
      : undefined;

/** Four fighters alike, where a round starts. */
const fourIn = (page: Page, id: string) => {
  const slot = wornSlot(id);
  return seat(
    page,
    [
      [0, 0],
      [0, 190],
      [360, 0],
      [360, 190],
    ].map(([dx, dy], i) => ({
      id: i ? `f${i}` : "me",
      champion: slot ? "voltkit" : id.split("-")[0],
      dx,
      dy,
      facing: "front" as const,
      // One side, so all four win.
      team: 0 as const,
      ...(slot ? { look: { [slot]: id } } : { skin: id }),
    })),
    { at: [420, 330] },
  );
};

/** Times each frame the game draws from here on, finished on the canvas before
 *  the next: [its scene code, the whole of it], ms. */
const timeFrames = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      game = w.__battle,
      gl = game.renderer.gl,
      pixel = new Uint8Array(4),
      // The loop keeps the step it was started with.
      step = game.loop.callback;
    w.__frames = [];
    game.loop.callback = (time: number, delta: number) => {
      const start = w.__realNow();
      step(time, delta);
      const code = w.__realNow() - start;
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      w.__frames.push([code, w.__realNow() - start]);
    };
  });

/** One stretch of the match, and the time of each frame drawn in it. */
async function frames(page: Page, seconds: number): Promise<number[][]> {
  await page.evaluate(() => void ((window as any).__frames = []));
  await step(page, Math.round(seconds * 30));
  return page.evaluate(() => (window as any).__frames);
}
const at = (list: number[], share: number) =>
  [...list].sort((a, b) => a - b)[Math.floor(share * (list.length - 1))];
const mean = (list: number[]) =>
  list.reduce((sum, ms) => sum + ms, 0) / list.length;

test("four fighters' own scenes at once", async ({ browser }) => {
  if (!OLD_URL) throw new Error("OLD_URL: the harness of the checkout before");
  const lines: string[] = [];
  for (const id of SCENES) {
    const pages = {
      before: await openMatch(browser, OLD_URL),
      now: await openMatch(browser),
    };
    for (const page of Object.values(pages)) {
      await fourIn(page, id);
      await timeFrames(page);
    }
    for (const slot of Object.keys(PHASES) as Slot[]) {
      if (wornSlot(id) && wornSlot(id) !== slot) continue;
      const drawn = { before: [] as number[][], now: [] as number[][] },
        rest = { before: [] as number[][], now: [] as number[][] };
      // The first round only warms the code up.
      for (let round = -1; round < ROUNDS; round++)
        for (const when of ["before", "now"] as const) {
          const page = pages[when];
          await startPhase(page, PHASES[slot]);
          const plays = await frames(page, PLAYS_S),
            after = await frames(page, AFTER_S);
          await page.evaluate(() => {
            const a = (window as any).__arena;
            a.phase = "playing";
            a.deadline = a.time + 185;
          });
          await step(page, 30);
          if (round < 0) continue;
          drawn[when].push(...plays);
          rest[when].push(...after);
        }
      for (const when of ["before", "now"] as const) {
        const [code, frame] = [0, 1].map((k) => {
          const still = at(
              rest[when].map((f) => f[k]),
              0.5,
            ),
            over = drawn[when].map((f) => f[k] - still);
          return `${mean(over).toFixed(2).padStart(6)} mean ${at(over, 0.95).toFixed(2).padStart(6)} p95 (still ${still.toFixed(2)})`;
        });
        lines.push(
          `${when.padEnd(6)} ${id} ${slot.padEnd(8)}  frame ${frame}  code ${code}`,
        );
      }
    }
    for (const page of Object.values(pages)) {
      const level = await learnedLevel(page);
      if (process.env.GRAPHICS === "medium" && level !== "medium")
        throw new Error(`${id}: asked for medium, Auto went to ${level}`);
      await page.context().close();
    }
  }
  console.log(
    [
      `graphics ${process.env.GRAPHICS ?? "high"}: ms a frame that four at once add`,
      ...lines,
    ].join("\n"),
  );
});
