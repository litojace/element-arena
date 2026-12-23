// Heat Mark: a seal of red wax stamped under a raider, with a candle at its
// edge that burns down as the time runs out. Then the seal melts and floods
// all of its circle, and flames stand up round the rim.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import type { BossCast } from "../../boss-performance";
import { digit } from "../../lumiwick-attack-fx";
import { clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { blend, clamp, easeOut, hash, mix, smooth, TAU } from "../kit/motion";
import { LYING, type Stage } from "../kit/stage";
import { type Throw, thrownRound } from "../kit/thrown";
import { drawBeads, drawFlame } from "./lantern";
import { LANTERN } from "./palette";

export const SEAL_LIFE = 1.5;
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
/** A round of wax with a wavering edge, `wave` px in and out of `r`. */
const puddle = (x: number, y: number, r: number, wave: number, seed: number) =>
  Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * TAU,
      R = r + wave * (Math.sin(a * 5 + seed) + 0.6 * Math.sin(a * 9 - seed));
    return { x: x + Math.cos(a) * R, y: y + Math.sin(a) * R };
  });
/** The seal run out over all of its circle, `set` from hot (0) to dull (1). */
function drawMelted(stage: Stage, c: BossCast, set: number, left: number) {
  const g = stage.fx.floorSolid,
    { x, y, radius: R } = c,
    [deep, body, bright, light] = LANTERN.seal,
    cool = (color: number) => blend(color, 0x3a2a2e, set * 0.72);
  g.fillStyle(cool(deep), 0.92 * left).fillCircle(x, y, R);
  // Its round lip, lit from the upper left; then the wax inside of it.
  g.fillStyle(cool(bright), left).fillPoints(
    puddle(x, y, R - 4, 0.8, c.id),
    true,
  );
  g.fillStyle(cool(body), left).fillPoints(
    puddle(x + 1.5, y + 2, R - 13, 1.6, c.id),
    true,
  );
  g.fillStyle(cool(blend(body, bright, 0.55)), left * (1 - set)).fillPoints(
    puddle(x, y, R * 0.6, 4, c.id + 2),
    true,
  );
  for (const [r, from, to] of [
    [R - 8, 0.52, 0.72],
    [R - 8, 0.75, 0.79],
    [R * 0.72, 0.55, 0.65],
  ])
    g.lineStyle(3.4, cool(light), 0.95 * left)
      .beginPath()
      .arc(x, y, r, from * TAU, to * TAU)
      .strokePath();
}
export function drawSealBreak(stage: Stage, hit: Landing<{ beads: Throw[] }>) {
  const { cast: c, age, kept } = hit,
    left = leftOf(age, clearsAt(hit, stage.state));
  // All of its circle at once; what is left of the seal goes under in it.
  drawMelted(stage, c, smooth((age - 0.35) / 0.4), left);
  stage.put("seal-0", c.x, c.y, 0, {
    scale: 1.2 + 0.5 * easeOut(age / 0.25),
    alpha: 1 - smooth(age / 0.22),
    turn: hash(c.id) - 0.5,
    depth: LYING + 0.002,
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
        size: (1 + 0.4 * hash(c.id + i * 3)) * high,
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
