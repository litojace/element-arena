import { expect, test } from "@playwright/test";
import { fileURLToPath } from "node:url";
import { browserKeepsCanvasesInMemory } from "./memory-canvases";

/*
 * The hooked fish under the water is one whole dark shape (plaza/fight/fish.ts
 * drawUnder). A light on its back once had the water's own color, so the fish
 * looked like it had a hole in it.
 */
test.use(browserKeepsCanvasesInMemory);

const PLAZA = fileURLToPath(
  new URL("../../apps/client/src/plaza/", import.meta.url),
);

test("the fish under the water has no hole and no seam, by day and by night", async ({
  page,
}) => {
  await page.goto("/");
  const got = await page.evaluate(async (dir) => {
    const load = (p: string) => import(/* @vite-ignore */ `/@fs${dir}${p}`);
    const { drawUnder } = await load("fight/fish.ts"),
      { FISH_TIER_COLOR } = await load("fish-tier-color.ts");
    const WATER = [42, 110, 160],
      SCALE = 4,
      cv = document.createElement("canvas");
    cv.width = 600;
    cv.height = 300;
    const g = cv.getContext("2d", { willReadFrequently: true })!,
      light = (p: ArrayLike<number>) => p[0] + p[1] + p[2];
    const out: string[] = [];
    for (const [tier, color] of Object.entries(FISH_TIER_COLOR))
      for (const night of [0, 1])
        for (const clock of [0, 0.17, 0.35, 0.52]) {
          g.fillStyle = `rgb(${WATER})`;
          g.fillRect(0, 0, cv.width, cv.height);
          const fish = { x: 300, y: 150, s: SCALE, dir: 1, foam: 0, out: 0 };
          drawUnder(g, fish, color, clock, night);
          const at = (x: number, y: number) =>
            g.getImageData(300 + x * SCALE, 150 + y * SCALE, 1, 1).data;
          const core = at(0, 0);
          const name = `${tier}, night ${night}, ${clock} s`;
          if (light(core) > light(WATER) * 0.75)
            out.push(`${name}: the core ${core} is as light as the water`);
          // Everywhere inside the body, and where the fins join it.
          for (let x = -24; x <= 34; x += 2)
            for (let y = -9; y <= 9; y += 1)
              if (Math.hypot(x / 38, y / 13) < 0.8) {
                const p = at(x, y);
                if (Math.abs(light(p) - light(core)) > 18)
                  out.push(`${name}: ${p} at ${x}, ${y}, the core ${core}`);
              }
          // The fins are part of it.
          for (const y of [-13, 13])
            if (Math.abs(light(at(8, y)) - light(core)) > 18)
              out.push(`${name}: the fin at ${y} is ${at(8, y)}`);
        }
    return out.slice(0, 8);
  }, PLAZA);
  expect(got).toEqual([]);
});
