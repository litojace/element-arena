/**
 * What bending tails cost in a match (README.md; tail-cost-menus.spec.ts has
 * the rest): six fighters with a tail that
 * bends, walking, the time of a whole frame with the tails bent and with the
 * same pictures drawn whole. The two alternate frame by frame, so the machine's
 * own swings hit both.
 *
 * GRAPHICS=high|medium|low; TAILS picks champions; FRAMES sizes the sample.
 * This machine draws on its CPU: only the comparison means something, not the ms.
 */
import { test } from "@playwright/test";
import { middle, mean } from "./frame-time";
import { clearLane, learnedLevel, openMatch, seat, step } from "./stage";

const FRAMES = Number(process.env.FRAMES) || 400;
const TAILS = (
  process.env.TAILS ?? "pyranda,voltkit,tidefin,shadopus,auralynx,cindrake"
).split(",");

test("six bending tails", async ({ browser }) => {
  const page = await openMatch(browser);
  await seat(
    page,
    TAILS.map((champion, i) => ({
      id: i ? `f${i}` : "me",
      champion,
      dx: (i % 3) * 125,
      dy: Math.floor(i / 3) * 110,
      facing: (["front", "left", "back"] as const)[i % 3],
      stroll: 1,
    })),
    { court: "classic", at: clearLane("classic", 250) },
  );
  await step(page, 30);
  const { bent, whole, tails, flushes } = await page.evaluate((count) => {
    const w = window as any,
      game = w.__battle,
      { renderer } = game,
      { gl } = renderer,
      pixel = new Uint8Array(4);
    // The pictures that bend are the ones with a way of their own to be drawn.
    const tails: any[] = [];
    const look = (list: any[]) => {
      for (const one of list) {
        if (Object.hasOwn(one, "renderWebGL") && one.type === "Image")
          tails.push(one);
        if (one.list) look(one.list);
      }
    };
    for (const scene of game.scene.getScenes(true)) look(scene.children.list);
    const own = tails.map((tail) => tail.renderWebGL);
    let flushed = 0;
    const draw = gl.drawArrays;
    gl.drawArrays = (...all: unknown[]) => {
      flushed++;
      return draw.apply(gl, all);
    };
    const times = { bent: [] as number[][], whole: [] as number[][] },
      flushes = { bent: 0, whole: 0 };
    let at = performance.now();
    const one = (how: "bent" | "whole") => {
      tails.forEach((tail, i) => {
        if (how === "bent") tail.renderWebGL = own[i];
        else delete tail.renderWebGL;
      });
      flushed = 0;
      const start = w.__realNow();
      game.step((at += 1000 / 60), 1000 / 60);
      const code = w.__realNow() - start;
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      times[how].push([code, w.__realNow() - start]);
      flushes[how] += flushed;
    };
    for (let i = 0; i < count; i++)
      for (const how of (i % 2
        ? ["bent", "whole"]
        : ["whole", "bent"]) as (keyof typeof times)[])
        one(how);
    return { ...times, tails: tails.length, flushes };
  }, FRAMES);
  const line = (k: number) => {
    const more = bent.map((ms, i) => ms[k] - whole[i][k]);
    return `${middle(more).toFixed(3)} ms more (of ${mean(whole.map((ms) => ms[k])).toFixed(1)})`;
  };
  console.log(
    `graphics ${process.env.GRAPHICS ?? "high"} (${await learnedLevel(page)}), ${tails} bent pictures, ${FRAMES} pairs: frame ${line(1)}, code ${line(0)}; draw calls ${flushes.bent / FRAMES} bent, ${flushes.whole / FRAMES} whole`,
  );
  if (process.env.OUT)
    await page.screenshot({ path: `${process.env.OUT}/tails.png` });
});
