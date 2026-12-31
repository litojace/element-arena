// Inkpurr's world, shared by its attacks: pools, splashes, drops and stains
// of ink, and the moon that every pool shows.
import { clamp, easeOut, hash, smooth, TAU } from "../kit/motion";
import { LYING, type Put, type Stage } from "../kit/stage";
import { flight, thrownRound, type Throw } from "../kit/thrown";
import { dot } from "../kit/round";
import { INK } from "./palette";

/** On Low the widest pictures are drawn a little smaller. */
export const big = (stage: Stage) => (stage.low ? 0.77 : 1);
/** How far a painted drop reaches from its middle (scripts/boss-skills/paint/ink-spills.ts). */
const DROP_PAINTED = 6;
/** Where its body meets the floor, below its middle; what it sorts by. */
export const FOOT = 21,
  SORTS = 12;

/** A pool of ink lying on the floor (at scale 1 it is 170 px wide). */
export function drawPool(
  stage: Stage,
  x: number,
  y: number,
  scale: number,
  alpha: number,
  seed = 0,
  depth = LYING,
) {
  if (alpha > 0.01 && scale > 0.02)
    stage.put(`pool-${seed % 2}`, x, y, 0, {
      scale: scale * big(stage),
      alpha,
      depth,
    });
}
/** The moon in a pool: `calm` 1 lies still, 0 is broken by the ripples. */
export function drawMoon(
  stage: Stage,
  x: number,
  y: number,
  scale: number,
  calm: number,
  alpha: number,
  depth = LYING + 0.001,
) {
  if (alpha > 0.01)
    stage.put(`moon-${calm > 0.75 ? 0 : calm > 0.35 ? 1 : 2}`, x, y, 0, {
      scale,
      alpha,
      depth,
    });
}
/** How many pictures tell a tongue of ink, from its rise to its fall. */
const LICKS = 4;
/** One tongue of ink thrown up from the floor, over its life `u` (0 to 1). */
export function drawLick(
  stage: Stage,
  x: number,
  y: number,
  u: number,
  seed: number,
  o: Put = {},
) {
  if (u < 0 || u >= 1) return;
  stage.put(
    `lick-${(seed % 2) * LICKS + Math.min(LICKS - 1, Math.floor(u * LICKS))}`,
    x,
    y,
    0,
    {
      flip: hash(seed + 3) > 0.5,
      ...o,
      alpha: (o.alpha ?? 1) * smooth(u / 0.08) * smooth((1 - u) / 0.25),
    },
  );
}
/** Drops thrown round, that leave a small stain where each falls. */
export const throwDrops = (
  x: number,
  y: number,
  radius: number,
  count: number,
  power: number,
  seed: number,
): Throw[] =>
  thrownRound(
    x,
    y,
    radius,
    count,
    [50 * power, 150 * power],
    [170 * power, 330 * power],
    seed,
  );
export function drawDrops(
  stage: Stage,
  drops: readonly Throw[],
  age: number,
  gold = false,
) {
  if (stage.calm || age < 0) return;
  const picture = `drop-${+gold}`;
  for (const d of drops) {
    const at = flight(d, age),
      size = 2.6 + 3.4 * hash(d.seed + 6) ** 2,
      scale = size / DROP_PAINTED;
    if (!at.landed) {
      stage.put(picture, at.x, at.y, at.up, {
        scale,
        alpha: smooth(age / 0.05),
        clear: true,
      });
      continue;
    }
    // Where it fell, a spot that dries.
    const u = (age - (2 * d.up) / 900) / 0.5;
    if (u < 1)
      stage.put("pool-0", at.x, at.y, 0, {
        scale: (size * 3.2) / 170,
        alpha: 0.75 * (1 - u),
        depth: LYING,
        clear: true,
      });
  }
}
/**
 * The exact round of a hit, filled with ink as it strikes: dark at once, a
 * wet edge that thins, all gone within `life`.
 */
export function drawRound(
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  age: number,
  life = 0.5,
) {
  const u = age / life;
  if (u < 0 || u >= 1) return;
  const left = 1 - u,
    show = smooth(age / 0.04);
  stage.fx.floorSolid
    .fillStyle(INK.body[0], 0.5 * left * show)
    .fillCircle(x, y, radius)
    .lineStyle(2 + 5 * left, INK.lilac, 0.85 * left * show)
    .strokeCircle(x, y, radius - 2);
}
/** A line of ink that runs along the floor, thin at its tip, drawn as one shape. */
export function drawRun(
  stage: Stage,
  from: { x: number; y: number },
  to: { x: number; y: number },
  reach: number,
  width: number,
  alpha: number,
  seed: number,
) {
  const long = Math.hypot(to.x - from.x, to.y - from.y);
  if (reach <= 0.01 || alpha <= 0.01 || long < 1) return;
  const nx = -(to.y - from.y) / long,
    ny = (to.x - from.x) / long,
    n = Math.max(3, Math.round((long * reach) / 22)),
    side = (wide: number, down: number) => {
      const left: { x: number; y: number }[] = [],
        right: { x: number; y: number }[] = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          k = u * reach,
          // It wanders, but starts and ends where it should.
          sway =
            Math.sin(k * long * 0.017 + seed) * 17 * Math.sin(k * Math.PI) +
            Math.sin(k * long * 0.05 + seed * 2) * 5 * Math.sin(k * Math.PI),
          w =
            (wide / 2) *
            (0.75 + 0.35 * Math.sin(i * 1.9 + seed)) *
            Math.min(1, (1 - u) * 6 + 0.12),
          x = from.x + (to.x - from.x) * k + nx * sway,
          y = from.y + (to.y - from.y) * k + ny * sway + down;
        left.push({ x: x + nx * w, y: y + ny * w });
        right.unshift({ x: x - nx * w, y: y - ny * w });
      }
      return [...left, ...right];
    };
  stage.fx.floorSolid
    .fillStyle(INK.line, 0.9 * alpha)
    .fillPoints(side(width + 3.5, 1), true)
    .fillStyle(INK.body[1], alpha)
    .fillPoints(side(width, 0), true)
    .fillStyle(INK.lilac, 0.75 * alpha)
    .fillPoints(side(width * 0.24, -width * 0.18), true);
}
/** Ink drawn back over the floor to one place: beads that run in and sink. */
export function drawGather(
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  alpha: number,
  seed: number,
) {
  const count = stage.low ? 5 : 12;
  for (let i = 0; i < count; i++) {
    const s = seed + i * 7,
      at = stage.sway * 1.6 + hash(s),
      life = at % 1,
      a = ((i + hash(s + Math.floor(at))) / count) * TAU,
      far = 26 + (radius - 26) * (1 - easeOut(life) * 0.98),
      size = (2 + 3.2 * hash(s + 2)) * Math.sin(life * Math.PI),
      px = x + Math.cos(a) * far,
      py = y + Math.sin(a) * far * 0.86;
    const g = stage.fx.floorSolid;
    dot(g, INK.line, 0.85 * alpha, { x: px, y: py, r: size + 1 });
    dot(g, INK.body[3], alpha, { x: px, y: py, r: size });
    if (!stage.low)
      dot(g, INK.gloss, 0.8 * alpha, {
        x: px - size * 0.3,
        y: py - size * 0.3,
        r: size * 0.28,
      });
  }
}
/** Which of `count` pictures shows this share of a life. */
export const nth = (u: number, count: number) =>
  Math.min(count - 1, Math.floor(clamp(u) * count));
