// The Ascendant's Eclipse: a moon of black glass slides over the old window's
// sun until only its edge burns; then it breaks, and the sun held behind it
// falls on the whole of the circle like a pane of light.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { easeOut, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Throw } from "../kit/thrown";
import { breaks, drawPanes, drawSplinters, flare, whole } from "./glass";
import { GLASS } from "./palette";

export const ECLIPSE_LIFE = 1.4;
/** How high the sun and its moon hang over the window, and how large (px). */
const HANGS = 128,
  SUN = 37;

/** How wide the light in the next window is (px). */
const NEXT = 68;

/** Tongues of light round the sun, longer as it is covered. */
function corona(stage: Stage, x: number, y: number, k: number) {
  stage.stand(y - 1, (g) => {
    const n = stage.low ? 10 : 16,
      sky = y - HANGS;
    for (const [grow, color] of [
      [1.3, GLASS.sun[0]],
      [1, GLASS.sun[1]],
    ] as const)
      g.fillStyle(color, 0.95).fillPoints(
        Array.from({ length: n * 2 }, (_, i) => {
          const a = (i / (n * 2)) * TAU + stage.time * 0.35,
            r = i % 2 ? SUN : SUN + (5 + 15 * k) * grow * (i % 4 ? 0.62 : 1);
          return { x: x + Math.cos(a) * r, y: sky + Math.sin(a) * r };
        }),
        true,
      );
    g.fillStyle(GLASS.sun[2], 1).fillCircle(x, sky, SUN);
  });
}
export function eclipseWarning(stage: Stage, w: RaidWarning) {
  const u = stage.progress(w),
    show = smooth(u / 0.12);
  // Light wells up in the window it opens at next.
  stage.glow(w.tx, w.ty, NEXT, GLASS.sun[1], 0.14 + 0.2 * u, true);
  if (show < 0.5) return;
  corona(stage, w.x, w.y, smooth(u));
  // It is over the sun by the last beat, and holds there.
  const across = 1 - smooth((u - 0.05) / 0.75);
  stage.put("moon-0", w.x - 96 * across, w.y + 2, HANGS + 2 + 26 * across, {
    scale: 0.8,
    alpha: smooth(u / 0.2),
    clear: true,
  });
}
export function drawEclipse(stage: Stage, hit: Landing<{ glass: Throw[] }>) {
  const { cast, age, kept, warning } = hit,
    { x, y, radius } = cast,
    seed = cast.id * 31,
    left = leftOf(age, clearsAt(hit, stage.state)),
    out = smooth((age - 0.14) / 0.42);
  if (out < 1) {
    drawPanes(stage, cast, whole(radius), {
      size: 58,
      seed,
      color: (_, chance) => GLASS.sun[chance > 0.6 ? 2 : chance > 0.25 ? 1 : 0],
      alpha: (_, chance) =>
        0.9 *
        smooth(age / 0.04) *
        (1 - smooth((age - 0.12 - 0.14 * chance) / 0.4)),
    });
    // The pane of light, from the roof to the circle: seen through.
    stage.stand(y - radius, (g) => {
      const top = 330,
        thin = 1 - 0.75 * out;
      for (const [from, to, alpha] of [
        [-1, 1, 0.26],
        [-0.72, -0.2, 0.3],
        [0.1, 0.84, 0.24],
      ])
        g.fillStyle(GLASS.sun[2], alpha * (1 - out)).fillPoints(
          [
            { x: x + radius * from * 0.62 * thin, y: y - top },
            { x: x + radius * to * 0.62 * thin, y: y - top },
            { x: x + radius * to * thin, y },
            { x: x + radius * from * thin, y },
          ],
          true,
        );
    });
  }
  // The moon cracks through, drops, and is splinters.
  if (age < 0.12)
    stage.put("moon-1", x, y + 2, mix(HANGS, 86, age / 0.12), {
      scale: 0.8,
      clear: true,
    });
  kept.glass ??= breaks(stage, x, y + 4, 34, 13, seed);
  drawSplinters(stage, kept.glass, age - 0.1, {
    colors: [GLASS.smoke[2], GLASS.smoke[3], GLASS.smoke[1]],
    up: 84,
    size: 0.85,
    left,
  });
  if (!warning) return;
  // The new window takes the light.
  const lights = easeOut(age / 0.2) * (1 - smooth((age - 0.35) / 0.5));
  flare(
    stage.fx.solid,
    warning.tx,
    warning.ty - 23,
    58 * lights,
    GLASS.sun[1],
    lights,
    age,
  );
}
