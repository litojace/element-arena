// Falling Stars: its lamp throws stars up into the sky; they drop out of the sky, turning,
// stick in the floor and go out.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { clamp, hash, mix, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { type Throw, thrownRound } from "../kit/thrown";
import { drawPoof, drawSparks, heartOf, turning } from "./clouds";
import { DREAM } from "./palette";

export const STARS_LIFE = 1.5;
/** The share of its warning when it comes into sight, and where from (px). */
const SEEN = 0.42;
const FROM = { x: 170, up: 520 };

/** Where it is, `u` of its way down (0 to 1). */
const falling = (u: number) => ({ x: FROM.x * (1 - u), up: FROM.up * (1 - u) });
/** How high its lamp throws one, and how far toward its mark (px, and a share). */
const THROWN = { up: 330, toward: 0.3 };
/** It leaves the lamp small, and fades as it goes up out of sight. */
function thrown(stage: Stage, w: RaidWarning) {
  const u = stage.progress(w) / SEEN;
  if (u <= 0 || u >= 1) return;
  const lamp = heartOf(stage),
    k = 1 - (1 - u) ** 2;
  stage.put(
    turning(stage.sway, w.id),
    mix(lamp.x, w.x, THROWN.toward * k),
    lamp.ground,
    lamp.up + THROWN.up * k,
    {
      scale: mix(0.25, 0.5, k),
      alpha: smooth(u / 0.15) * smooth((1 - u) / 0.5),
      clear: true,
      body: lamp.body,
    },
  );
}
export function starWarning(stage: Stage, w: RaidWarning) {
  thrown(stage, w);
  const u = clamp((stage.progress(w) - SEEN) / (1 - SEEN)) ** 1.7;
  if (u <= 0) return;
  const at = falling(u),
    show = smooth(u / 0.08),
    { solid } = stage.fx,
    x = w.x + at.x,
    y = w.y - at.up - 22;
  // Its light trails behind it: wide at the star, nothing at its end.
  const back = falling(Math.max(0, u - 0.16 - 0.1 * u)),
    bx = w.x + back.x,
    by = w.y - back.up - 22,
    long = Math.hypot(bx - x, by - y) || 1,
    nx = -(by - y) / long,
    ny = (bx - x) / long;
  for (const [wide, color, alpha] of [
    [13, DREAM.gold[1], 0.5],
    [6, DREAM.gold[3], 0.8],
  ])
    solid.fillStyle(color, alpha * show).fillPoints(
      [
        { x: x + nx * wide, y: y + ny * wide },
        { x: bx, y: by },
        { x: x - nx * wide, y: y - ny * wide },
      ],
      true,
    );
  stage.put(turning(stage.sway, w.id), w.x + at.x, w.y, at.up, {
    scale: mix(0.7, 0.95, u),
    alpha: show,
    clear: true,
  });
  // Its shadow draws in to where it will stand.
  stage.fx.floorSolid
    .fillStyle(DREAM.night[0], 0.4 * u)
    .fillEllipse(w.x, w.y, mix(90, 40, u), mix(60, 24, u));
}
export function drawStar(stage: Stage, hit: Landing<{ sparks: Throw[] }>) {
  const { cast: c, age } = hit,
    { floorSolid } = stage.fx,
    left = leftOf(age, clearsAt(hit, stage.state)),
    flash = 1 - smooth(age / 0.32);
  // The whole of its circle at once.
  if (flash > 0.01)
    floorSolid
      .fillStyle(DREAM.gold[2], 0.7 * flash)
      .fillCircle(c.x, c.y, c.radius)
      .lineStyle(4, DREAM.gold[3], flash)
      .strokeCircle(c.x, c.y, c.radius - 2);
  if (!stage.low)
    stage.glow(c.x, c.y, c.radius, DREAM.gold[1], 0.4 * flash, true);
  drawPoof(stage, c.x, c.y, c.radius * (stage.low ? 0.72 : 0.86), age / 0.6, {
    flip: hash(c.id) > 0.5,
    under: true,
  });
  // A lamp that has fallen: it flickers once, and is out.
  const lit = 1 - smooth((age - 0.12) / 0.3),
    stands = {
      scale: 0.95,
      turn: 0.22 * Math.exp(-age * 7) * Math.sin(age * 38),
      flip: hash(c.id + 1) > 0.5,
    };
  stage.put("star-5", c.x, c.y + 6, -10 * (1 - left), {
    ...stands,
    // Hidden while it is wholly lit, or its dark edge would show round it.
    alpha: lit > 0.99 ? 0 : left,
  });
  if (lit > 0.01)
    stage.put("star-4", c.x, c.y + 6.2, 0, { ...stands, alpha: lit * left });
  hit.kept.sparks ??= thrownRound(
    c.x,
    c.y,
    14,
    stage.low ? 3 : 7,
    [60, 130],
    [150, 280],
    c.id,
  );
  drawSparks(stage, hit.kept.sparks, age, 0.65);
}
