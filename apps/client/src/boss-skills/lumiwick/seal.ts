// Heat Mark: a seal of red wax stamped under a raider, with a candle at its
// edge that burns down as the time runs out. Then the seal melts and floods
// all of its circle, and flames stand up round the rim.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { digit } from "../../lumiwick-attack-fx";
import { clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, hash, mix, smooth, TAU } from "../kit/motion";
import { LYING, type Stage } from "../kit/stage";
import { type Throw, thrownRound } from "../kit/thrown";
import { drawBeads, drawFlame, POOL } from "./lantern";
import { LANTERN } from "./palette";

export const SEAL_LIFE = 1.5;
/** Cream and orange wax, seen as red. */
const RED = 0xff7f86;
/** How long it takes to come down (s). */
const STAMPS = 0.16;
/** The candle's top as painted, tall and burnt down (px). */
const CANDLE = { tall: 68, burnt: 12 };

export function sealWarning(stage: Stage, w: RaidWarning) {
  const k = stage.progress(w),
    start = w.startedAt ?? w.at - 3,
    since = stage.time - start,
    down = smooth(since / STAMPS),
    // It softens and spreads a little before it goes.
    soft = smooth((k - 0.85) / 0.15);
  stage.put("seal-0", w.x, w.y, 0, {
    scale: mix(stage.calm ? 1.12 : 1.7, 1.12, down) * (1 + 0.1 * soft),
    alpha: down,
    turn: hash(w.id) - 0.5,
    depth: LYING + 0.002,
  });
  // The candle, on the far edge where it hides nobody.
  const x = w.x,
    y = w.y - w.radius,
    grows = smooth((since - STAMPS) / 0.2),
    burnt = clamp(k) * 4,
    frame = Math.min(4, Math.round(burnt)),
    top = mix(CANDLE.tall, CANDLE.burnt, frame / 4) * 0.8 * grows;
  stage.put(`candle-${frame}`, x, y, 0, {
    scale: 0.8,
    tall: grows,
    alpha: grows,
  });
  drawFlame(stage, x, y + 0.5, top - 3, {
    size: (0.7 + 0.35 * soft) * smooth((since - 0.3) / 0.15),
    seed: w.id,
  });
  const left = Math.ceil(w.at - stage.time - 1e-3);
  if (left > 0 && left <= 3 && grows > 0.5)
    stage.fx.essential(() => digit(stage.fx.g, left, x + 36, y - 24, 28, 1));
}
export function drawSealBreak(stage: Stage, hit: Landing<{ beads: Throw[] }>) {
  const { cast: c, age, kept } = hit,
    left = leftOf(age, clearsAt(hit, stage.state)),
    set = smooth((age - 0.35) / 0.45),
    scale = (c.radius / POOL) * mix(0.62, 1, easeOut(age / 0.12));
  // All of its circle is hot at once.
  stage.fx.floorSolid
    .fillStyle(LANTERN.seal[2], 0.55 * (1 - smooth(age / 0.4)))
    .fillCircle(c.x, c.y, c.radius);
  for (const [frame, alpha] of [
    [0, set < 1 ? 1 : 0],
    [1, set],
  ])
    if (alpha > 0.01)
      stage.put(`pool-${frame}`, c.x, c.y, 0, {
        scale,
        tint: RED,
        turn: c.id,
        alpha: alpha * left,
        depth: LYING + 0.003 + frame * 1e-4,
      });
  const n = stage.low ? 7 : 12,
    high = smooth(age / 0.07) * (1 - smooth((age - 0.28) / 0.34));
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.3 * hash(c.id + i)) / n) * TAU;
    drawFlame(
      stage,
      c.x + Math.cos(a) * c.radius * 0.93,
      c.y + Math.sin(a) * c.radius * 0.93 + 6,
      0,
      {
        size: (1.15 + 0.5 * hash(c.id + i * 3)) * high,
        tall: 0.8 + 0.4 * high,
        lean: Math.cos(a) * 0.22,
        seed: i,
      },
    );
  }
  kept.beads ??= thrownRound(
    c.x,
    c.y,
    60,
    stage.low ? 5 : 12,
    [60, 190],
    [190, 360],
    c.id,
  );
  drawBeads(stage, kept.beads, age, left);
}
