// The Split, its signature: it sinks into a pool that shows the moon, the
// pool leaps up round it, and out of it a kitten of ink springs to every
// place where a body will rise. The real one and its copies are alike in
// every frame.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { BLOB_SECONDS } from "../../raid-inkpurr-fx";
import { play } from "../kit/calm";
import { clamp, easeOut, hash, mix, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { before, behind, type Bodies } from "./bodies";
import {
  big,
  drawDrops,
  drawGather,
  drawMoon,
  drawPool,
  FOOT,
  nth,
  throwDrops,
} from "./ink";

/** The pictures of the well, and how many the wind-up shows. */
const WELL = { count: 6, gathers: 2 };
/** How long the pool it left leaps, and how long a body takes to rise (s). */
const LEAPS = 0.62,
  RISES = 0.55;
/** When the last kitten has dived in and its body is rising (s). */
const HOME = BLOB_SECONDS + 0.4;

/** The well round a body at (x, y), its far half behind it. */
function well(
  stage: Stage,
  x: number,
  y: number,
  picture: number,
  scale: number,
  alpha: number,
) {
  if (alpha <= 0.01 || !stage.sees(x, y, 140, 190)) return;
  scale *= big(stage);
  for (const [half, depth] of [
    ["far", behind(stage, y)],
    ["near", before(stage, y)],
  ] as const)
    stage.put(`well-${half}-${picture}`, x, y + FOOT, 0, {
      scale,
      alpha,
      depth,
    });
}
export function splitWarning(stage: Stage, w: RaidWarning) {
  const start = w.startedAt ?? w.at - 1.2,
    u = clamp((stage.time - start) / Math.max(0.1, w.at - start)),
    // It drifts on while it gathers itself.
    { x, y: middle } = stage.boss,
    y = middle + FOOT;
  drawGather(stage, x, y, 210, smooth(u * 5) * smooth((0.9 - u) / 0.15), w.id);
  drawPool(stage, w.x, y, mix(0.4, 1.55, easeOut(u)), smooth(u * 6));
  // The ripples settle until the moon lies whole in it: the held breath.
  drawMoon(
    stage,
    x + 46,
    y + 38,
    mix(0.7, 1.25, u),
    smooth((u - 0.25) / 0.45),
    smooth((u - 0.12) / 0.2),
  );
  if (u > 0.78)
    well(
      stage,
      x,
      middle,
      nth((u - 0.78) / 0.22, WELL.gathers),
      0.95,
      smooth((u - 0.78) / 0.06),
    );
}
/** Calm: the pools they all rise from, once every kitten is home. */
export const drawSplit = (stage: Stage, { split }: Bodies) =>
  split && play(stage, split, 1.4, HOME, drawParting);
function drawParting(
  stage: Stage,
  { age, paths, from }: NonNullable<Bodies["split"]>,
) {
  for (const b of from) {
    const y = b.y + FOOT,
      u = age / LEAPS;
    drawPool(
      stage,
      b.x,
      y,
      1.55 - 0.3 * clamp(age),
      1 - smooth((age - 0.5) / 0.6),
    );
    drawMoon(
      stage,
      b.x + 46,
      y + 38,
      1.25,
      1 - age * 3,
      1 - smooth((age - 0.2) / 0.5),
    );
    if (u < 1)
      well(
        stage,
        b.x,
        b.y,
        WELL.gathers + nth(easeOut(u), WELL.count - WELL.gathers),
        1.12,
        1 - smooth((u - 0.7) / 0.3),
      );
    drawDrops(stage, throwDrops(b.x, y, 50, stage.low ? 7 : 16, 1.35, 77), age);
  }
  for (const [i, p] of paths.entries()) {
    const u = (age - p.delay) / BLOB_SECONDS,
      since = age - p.delay - BLOB_SECONDS;
    if (u > 0 && u < 1) {
      const x = mix(p.from.x, p.to.x, u),
        y = mix(p.from.y, p.to.y, u) + FOOT;
      if (stage.sees(x, y, 90, 260))
        stage.put(
          `kitten-${nth(u, 3)}`,
          x,
          y,
          26 + Math.sin(u * Math.PI) * p.arc,
          {
            flip: p.to.x < p.from.x,
            scale: 1.05,
            alpha: smooth(u / 0.1),
            clear: true,
          },
        );
      drawPool(
        stage,
        p.to.x,
        p.to.y + FOOT,
        0.7 * easeOut(u),
        smooth(u * 3),
        i,
      );
    }
    if (since < 0) continue;
    // It dives into its own small pool, and the body stands up out of it.
    drawPool(
      stage,
      p.to.x,
      p.to.y + FOOT,
      mix(0.7, 1, easeOut(since / 0.3)),
      1 - smooth((since - 0.35) / 0.5),
      i,
    );
    const v = since / RISES;
    if (v < 1)
      well(
        stage,
        p.to.x,
        p.to.y,
        1 + nth(easeOut(v), WELL.count - 1),
        0.74,
        1 - smooth((v - 0.65) / 0.35),
      );
    if (!stage.low)
      drawDrops(
        stage,
        throwDrops(
          p.to.x,
          p.to.y + FOOT,
          34,
          7,
          1,
          40 + Math.round(hash(i) * 90),
        ),
        since,
      );
  }
}
