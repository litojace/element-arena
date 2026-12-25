import { expect, test, type Page } from "@playwright/test";
import { showAskedCast } from "./cast";
import type { Figure } from "./harness/faded-figures";

/**
 * A figure is some twenty pictures one over another. At half strength it is
 * one thin picture of itself: no leg shows through the body, no flag through
 * the helmet (owner's LEAD, 25 Dec). So every pixel is the whole figure's
 * mixed with the floor's, and nothing else. (Not Duskveil: the wisps round it
 * are an effect, which keeps its own strength.)
 */
/** On the screen's left edge, whatever the camera's zoom. */
const EDGE = -1;
const FIGURES: Record<string, Figure[]> = {
  "Shadopus alone": [{ id: "shadopus", x: 400, y: 260 }],
  "Mossloth to the side": [{ id: "mossloth", x: 400, y: 260, angle: Math.PI }],
  "three at three strengths": [
    { id: "mystowl", x: 260, y: 260 },
    { id: "tidefin", x: 400, y: 260 },
    { id: "cindrake", x: 540, y: 260 },
  ],
  "one half off the screen": [{ id: "lumoth", x: EDGE, y: 260 }],
};
const STRENGTHS = [0.5, 0.3, 0.8];
const FLOOR = 0x5b8a52;

async function open(page: Page) {
  await page.route("**/faded-figures", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: '<body style="margin:0"></body>',
    }),
  );
  await page.goto("/faded-figures");
  await showAskedCast(page);
}

for (const canvas of [false, true])
  for (const [name, figures] of Object.entries(FIGURES))
    for (const zoom of [1, 1.5])
      test(`${name} fades as one picture, ${canvas ? "canvas" : "WebGL"}, zoom ${zoom}`, async ({
        page,
      }) => {
        await open(page);
        const seen = await page.evaluate(
          async ({ figures, canvas, zoom, floor, strengths }) => {
            const { fadedFigures } = await import("/faded-figures.ts");
            const stage = await fadedFigures(figures, { canvas, zoom, floor });
            const none = figures.map(() => 0),
              bare = stage.pixels(none);
            // Each figure whole, and the pixels it covers.
            const whole = figures.map((_: unknown, i: number) =>
              stage.pixels(none.map((_: number, j: number) => +(i === j))),
            );
            // Twice: the second frame draws with what the first left bound.
            stage.pixels(strengths);
            const faded = stage.pixels(strengths);
            let covered = 0,
              wrong = 0,
              worst = 0;
            for (let p = 0; p < bare.length; p += 4) {
              const over = figures
                .map((_: unknown, i: number) => i)
                .filter((i: number) =>
                  [0, 1, 2].some((c) => whole[i][p + c] !== bare[p + c]),
                );
              // Where two figures meet, the nearer one's edge decides.
              if (over.length !== 1) continue;
              covered++;
              const k = strengths[over[0]],
                off = Math.max(
                  ...[0, 1, 2].map((c) =>
                    Math.abs(
                      faded[p + c] -
                        (k * whole[over[0]][p + c] + (1 - k) * bare[p + c]),
                    ),
                  ),
                );
              worst = Math.max(worst, off);
              if (off > 4) wrong++;
            }
            const error = stage.glError();
            stage.destroy();
            return { covered, wrong, worst, error };
          },
          {
            figures: figures.map((f) => ({
              ...f,
              x: f.x === EDGE ? 405 - 400 / zoom : f.x,
            })),
            canvas,
            zoom,
            floor: FLOOR,
            strengths: STRENGTHS.slice(0, figures.length),
          },
        );
        expect(seen.error, "the graphics card has no complaint").toBe(0);
        expect(seen.covered, "the figures are drawn").toBeGreaterThan(3000);
        expect(
          seen.wrong,
          `pixels that aren't the whole figure's, thinned (off by up to ${seen.worst})`,
        ).toBe(0);
      });
