// Tidelotl's world, shared by its attacks: what thrown water leaves on the
// lagoon (foam that breaks up, rings, pearls that fall and sink).
import { clamp, easeOut, hash, smooth, TAU } from "../kit/motion";
import { type Stage, UNDER_PIECES } from "../kit/stage";
import { flight, thrownRound, type Throw } from "../kit/thrown";
import { dot, ring } from "../kit/round";

export const FOAM = 0xf2ffff;
/** Where the water meets its body, below its middle (px). */
export const WATERLINE = 24;
const DEEP = 0x0b4a63,
  PEARL = 0xffe9f4,
  SHEEN = 0xffb3d4;

/**
 * A ring of froth that thins and goes: blobs and bubbles of many sizes with
 * the water showing between them, and drops thrown a little way out.
 */
export function foamRing(
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  wide: number,
  alpha: number,
  torn: number,
  seed: number,
) {
  if (alpha <= 0.01) return;
  const g = stage.fx.floorSolid,
    n = Math.round(radius / (stage.low ? 3.4 : 1.7));
  for (let i = 0; i < n; i++) {
    const s = seed + i * 5,
      // In drifts: thick here, nearly nothing there.
      drift = 0.5 + 0.5 * Math.sin(i * 0.61 + seed) * Math.sin(i * 0.23 + 2),
      left = clamp((drift + hash(s) * 0.7 - torn * 1.15) * 3);
    if (left <= 0) continue;
    const a = ((i + hash(s + 1)) / n) * TAU,
      size = wide * (0.16 + 0.46 * hash(s + 2) ** 2) * (0.6 + 0.4 * left),
      loose = hash(s + 3) < 0.16,
      r =
        radius -
        size +
        (loose ? -wide * (1 + hash(s + 4)) : -wide * 0.8 * hash(s + 4)),
      px = x + Math.cos(a) * r,
      py = y + Math.sin(a) * r;
    if (hash(s + 5) < 0.3) {
      // A bubble: its rim, and the light on it.
      g.lineStyle(1.3, FOAM, 0.85 * alpha * left);
      ring(g, px, py, size);
    } else {
      dot(g, DEEP, 0.3 * alpha * left, { x: px, y: py + 1.8, r: size });
      dot(g, FOAM, 0.92 * alpha * left, { x: px, y: py, r: size });
    }
  }
}
/** Whether a dry island lies within `about` px of a place. */
export const onIsland = (stage: Stage, x: number, y: number, about = 0) =>
  (stage.state.raid!.islands ?? []).some(
    (i) =>
      !i.sunk && !i.gone && Math.hypot(x - i.x, y - i.y) < i.radius + about,
  );
/** How far up the screen a px of height goes, as in the painted pictures. */
export const RISE = 0.86;
/** Drops thrown up off something: they fall and are gone. */
export function drops(
  { fx: { solid } }: Stage,
  from: { x: number; y: number; age: number; seed: number },
  o: {
    count: number;
    /** 1: far and high. */
    power: number;
    /** How wide they start about it, and how high up (px). */
    round: number;
    up: number;
  },
) {
  const { age } = from;
  if (age < 0) return;
  for (const t of thrownRound(
    from.x,
    from.y,
    o.round,
    o.count,
    [30 * o.power, 90 * o.power],
    [150 * o.power, 270 * o.power],
    from.seed,
  )) {
    const up = o.up + t.up * age - 450 * age * age;
    if (up <= 0) continue;
    const x = t.from.x + Math.cos(t.angle) * t.speed * age,
      y = t.from.y + Math.sin(t.angle) * t.speed * age - up,
      size = 2.2 + (t.seed % 5) * 0.5;
    dot(solid, 0x2a7f98, 0.8, { x, y, r: size + 1 });
    dot(solid, 0xe6fbff, 1, { x: x - 0.4, y: y - 0.5, r: size });
  }
}
/** Pearls thrown out of the water, that ring the surface where they fall. */
export const throwPearls = (
  x: number,
  y: number,
  radius: number,
  count: number,
  seed: number,
): Throw[] => thrownRound(x, y, radius, count, [40, 95], [300, 450], seed);
export function drawPearls(
  stage: Stage,
  pearls: readonly Throw[],
  age: number,
) {
  if (stage.calm || age < 0) return;
  const { solid, floorSolid } = stage.fx;
  for (const p of pearls) {
    const at = flight(p, age),
      size = 4.2 + 2.6 * hash(p.seed + 6);
    if (!at.landed) {
      const show = smooth(age / 0.06),
        // A share of its size up and to the left, toward the light.
        lit = (left: number, up: number, r: number) => ({
          x: at.x - size * left,
          y: at.y - at.up - size * up,
          r,
        });
      dot(solid, 0x2a6f86, 0.8 * show, lit(0, 0, size + 1.1));
      dot(solid, SHEEN, show, lit(0, 0, size));
      dot(solid, PEARL, show, lit(0.14, 0.14, size * 0.8));
      dot(solid, 0xffffff, show, lit(0.34, 0.36, size * 0.3));
      continue;
    }
    // It sinks: a ring opens where it went in.
    const down = age - (2 * p.up) / 900,
      u = down / 0.42;
    if (u < 1) {
      floorSolid.lineStyle(2.4 * (1 - u) + 0.6, FOAM, 0.85 * (1 - u));
      ring(floorSolid, at.x, at.y, 5 + 17 * easeOut(u));
    }
  }
}
/** The water darkening over something large that comes up under it. */
export function shadowBelow(
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  near: number,
) {
  const g = stage.fx.floorSolid;
  for (const [size, alpha] of [
    [1, 0.1],
    [0.78, 0.12],
    [0.52, 0.16],
  ])
    g.fillStyle(DEEP, alpha * near).fillEllipse(
      x,
      y,
      radius * 2 * size,
      radius * 1.7 * size,
    );
}
/** Water coming to the boil: bubbles that swell and burst, harder as `near` nears 1. */
export function boil(
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  near: number,
  seed: number,
) {
  const g = stage.fx.floorSolid,
    count = stage.low ? 9 : 20;
  for (let i = 0; i < count; i++) {
    const s = seed + i * 7,
      life = (near * 2.6 + hash(s)) % 1,
      a = hash(s + 1) * TAU,
      r = radius * Math.sqrt(hash(s + 2)) * (0.5 + 0.5 * near),
      size = (2.5 + 6 * hash(s + 3)) * Math.sin(life * Math.PI) * (0.4 + near),
      px = x + Math.cos(a) * r,
      py = y + Math.sin(a) * r;
    dot(g, 0x2b8fa8, 0.7, { x: px, y: py + 1.5, r: size });
    dot(g, FOAM, 0.9, { x: px, y: py, r: size * 0.72 });
  }
}
/** Which of its pictures shows this share of a splash's life. */
export const momentOf = (moments: readonly number[], u: number) => {
  let i = 0;
  while (i < moments.length - 1 && u > (moments[i] + moments[i + 1]) / 2) i++;
  return i;
};
/** A wisp of foam as painted: how long it is, and how far it bows (px). */
const WISP = { long: 116, bow: 9 };
/**
 * Wisps of foam that ride the water: each runs along its way, fades in and
 * out, and starts again elsewhere.
 */
export function streaks(
  stage: Stage,
  count: number,
  alpha: number,
  place: (
    i: number,
    life: number,
    round: number,
  ) =>
    | {
        x: number;
        y: number;
        way: number;
        long: number;
        /** How far it bows out, in the middle (px). */
        bend?: number;
      }
    | undefined,
  every = 1.1,
) {
  if (alpha <= 0.01) return;
  for (let i = 0; i < count; i++) {
    const at = stage.sway / every + hash(i * 3 + 1),
      life = at % 1,
      p = place(i, life, Math.floor(at)),
      show = alpha * Math.sin(life * Math.PI);
    if (!p || show <= 0.02) continue;
    const scale = p.long / WISP.long,
      // Its picture bows up; a long one keeps the round of the turn it is on.
      bow = (p.bend ?? p.long * 0.045) / (WISP.bow * scale);
    stage.put(`wisp-${i % 3}`, p.x, p.y, 0, {
      scale,
      tall: clamp(bow, 0.8, 1.6),
      turn: p.way + Math.PI,
      alpha: show,
      depth: UNDER_PIECES,
      clear: true,
    });
  }
}
