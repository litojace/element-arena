/**
 * The larger pieces of a trail's landscape, as SVG markup: landmarks that
 * stand in a gap between two stops (crystal outcrops, a quarry, a mesa),
 * the stream the road crosses on its bridge, fences along the road, the
 * signposts at its two ends and the stones edging it. Units: 100 to a
 * height (trail-layout.ts); colours: classes in story-trail.css.
 */
import { pointOn, roadYAt, type RoadBend } from "./trail-layout";
import { groundShadow, poly } from "./trail-props";
import type { LandmarkKind } from "./trail-scenery";

const f = (n: number) => Math.round(n * 10) / 10;

/* ------------------------------------------------------------ landmarks */

/** A cluster of crystals growing from the ground at (x, y). */
function crystals(x: number, y: number, k: number) {
  const one = (dx: number, h: number, lean: number, w: number) => {
    const b = x + dx * k;
    const p = (pts: number[][]) => poly(b, y, k, pts);
    return `<path class="wt-crystal" d="${p([
      [-w, 0],
      [-w + lean, -h],
      [lean, -h - w * 1.2],
      [w + lean, -h],
      [w, 0],
    ])}"/><path class="wt-crystal-lit" d="${p([
      [-w * 0.8, -0.3],
      [-w + lean + 0.2, -h],
      [lean, -h - w * 1.1],
      [lean * 0.6, -0.3],
    ])}"/>`;
  };
  return `${groundShadow(x, y, 7 * k)}${one(-3.6, 5, -1.6, 1.5)}${one(3.4, 6, 1.4, 1.6)}${one(0, 10, 0.4, 2.1)}${one(-1.2, 3, -0.6, 1)}`;
}

/** A quarry cut into a slope: stepped faces and cut blocks. */
function quarry(x: number, y: number, k: number) {
  const p = (pts: number[][]) => poly(x, y, k, pts);
  const block = (dx: number, dy: number, s: number) =>
    `<path class="wt-rock is-light" d="${poly(x + dx * k, y + dy * k, k, [
      [-s, 0],
      [s, 0],
      [s, -s * 1.2],
      [-s, -s * 1.2],
    ])}"/>`;
  return `${groundShadow(x, y, 13 * k)}<path class="wt-quarry" d="${p([
    [-14, 0],
    [-12, -6],
    [-6, -6],
    [-6, -11],
    [2, -11],
    [2, -15],
    [10, -15],
    [14, 0],
  ])}"/><path class="wt-quarry-cut" d="${p([
    [-12, -6],
    [-6, -6],
    [-6, -3.2],
    [-11, -3.2],
  ])} ${p([
    [-6, -11],
    [2, -11],
    [2, -8],
    [-5, -8],
  ])} ${p([
    [2, -15],
    [10, -15],
    [10.6, -12],
    [3, -12],
  ])}"/>${block(-9, -6, 1.3)}${block(5.5, 0, 1.6)}${block(9, 0, 1.2)}${block(-1, -11, 1.1)}`;
}

/** A flat-topped mesa with bands of rock (Terradon's, in chapter 1). */
function mesa(x: number, y: number, k: number) {
  const p = (pts: number[][]) => poly(x, y, k, pts);
  return `<path class="wt-mesa" d="${p([
    [-18, 0],
    [-14, -14],
    [-12, -16],
    [12, -16],
    [14, -13],
    [18, 0],
  ])}"/><path class="wt-mesa-band" d="${p([
    [-14.6, -11],
    [14.6, -11],
    [15.4, -8],
    [-15.4, -8],
  ])} ${p([
    [-16.2, -5],
    [16.2, -5],
    [16.8, -3],
    [-16.8, -3],
  ])}"/><path class="wt-mesa-lit" d="${p([
    [-12, -16],
    [12, -16],
    [11, -15],
    [-11.4, -15],
  ])}"/>`;
}

const LANDMARK: Readonly<
  Record<LandmarkKind, (x: number, y: number, k: number) => string>
> = { crystals, quarry, mesa };
/** How wide each is, half, at size 1 (in heights), to keep the road clear. */
export const LANDMARK_HALF: Readonly<Record<LandmarkKind, number>> = {
  crystals: 0.07,
  quarry: 0.14,
  mesa: 0.18,
};

export const landmark = (kind: LandmarkKind, x: number, y: number, k: number) =>
  LANDMARK[kind](x, y, k);

/* -------------------------------------------------------------- stream */

/**
 * A stream from the hills down to the bottom edge, crossing the road at
 * world x `at` (heights), and the bridge that carries the road over it.
 * Returns the water (drawn under the road) and the bridge (over it).
 */
export function stream(
  bends: readonly RoadBend[],
  at: number,
  rnd: () => number,
) {
  const road = roadYAt(bends, at);
  const pts: [number, number][] = [];
  for (let y = 0.3; y <= 1.04; y += 0.08)
    pts.push([at + Math.sin(y * 9 + rnd() * 2) * 0.05 + (y - road) * 0.12, y]);
  const half = (y: number) => 0.022 + (y - 0.3) * 0.05;
  const edge = (side: number) =>
    pts.map(([x, y]) => `${f((x + side * half(y)) * 100)} ${f(y * 100)}`);
  const left = edge(-1);
  const right = edge(1).reverse();
  const water = `<path class="wt-water" d="M${left.join(" L")} L${right.join(" L")} Z"/>${pts
    .slice(1, -1)
    .map(
      ([x, y], i) =>
        `<path class="wt-water-lit" d="M${f((x - half(y) * 0.5) * 100)} ${f(y * 100 + (i % 2) * 2)} l${f(half(y) * 60)} 0"/>`,
    )
    .join("")}`;
  // The bridge: planks across the road's width, rails each side.
  const x = at * 100;
  const y = road * 100;
  const span = (half(road) + 0.03) * 100;
  const planks = Array.from({ length: 7 }, (_, i) => {
    const px = x - span + (i * span * 2) / 6;
    return `<path class="wt-plank" d="M${f(px)} ${f(y - 2.6)} L${f(px)} ${f(y + 2.6)}"/>`;
  }).join("");
  const bridge = `<path class="wt-bridge" d="M${f(x - span)} ${f(y - 2.8)} L${f(x + span)} ${f(y - 2.8)} L${f(x + span)} ${f(y + 2.8)} L${f(x - span)} ${f(y + 2.8)} Z"/>${planks}<path class="wt-rail" d="M${f(x - span)} ${f(y - 3.4)} Q${f(x)} ${f(y - 6)} ${f(x + span)} ${f(y - 3.4)} M${f(x - span)} ${f(y + 3.2)} Q${f(x)} ${f(y + 0.8)} ${f(x + span)} ${f(y + 3.2)}"/>`;
  return { water, bridge };
}

/* ------------------------------------------------ along the road itself */

/** A wooden fence beside the road, from world x `from` to `to`. */
export function fence(
  bends: readonly RoadBend[],
  from: number,
  to: number,
  side: number,
) {
  const posts: [number, number][] = [];
  for (let x = from; x <= to; x += 0.05)
    posts.push([x * 100, (roadYAt(bends, x) + side * 0.075) * 100]);
  const rail = (dy: number) =>
    `M${posts.map(([x, y]) => `${f(x)} ${f(y - dy)}`).join(" L")}`;
  return `<path class="wt-rail" d="${rail(1.6)} ${rail(3.4)}"/>${posts
    .map(
      ([x, y]) =>
        `<path class="wt-post" d="M${f(x - 0.5)} ${f(y)} L${f(x - 0.5)} ${f(y - 4.4)} L${f(x)} ${f(y - 5)} L${f(x + 0.5)} ${f(y - 4.4)} L${f(x + 0.5)} ${f(y)} Z"/>`,
    )
    .join("")}`;
}

/** A signpost without words: a post and two arrow boards. */
export function signpost(x: number, y: number, k: number, flip = false) {
  const s = flip ? -1 : 1;
  const board = (dy: number, dir: number) =>
    `<path class="wt-sign" d="${poly(x, y, k, [
      [-3 * dir * s, dy],
      [2.4 * dir * s, dy],
      [3.4 * dir * s, dy + 0.9],
      [2.4 * dir * s, dy + 1.8],
      [-3 * dir * s, dy + 1.8],
    ])}"/>`;
  return `${groundShadow(x, y, 2 * k)}<path class="wt-post" d="${poly(x, y, k, [
    [-0.45, 0],
    [0.45, 0],
    [0.45, -9],
    [-0.45, -9],
  ])}"/>${board(-8.6, 1)}${board(-6, -1)}`;
}

/** Stones along both edges of the road. */
export function roadStones(bends: readonly RoadBend[], rnd: () => number) {
  const out: string[] = [];
  for (const bend of bends) {
    const steps = 14;
    for (let i = 0; i < steps; i++) {
      if (rnd() < 0.35) continue;
      const t = (i + rnd() * 0.6) / steps;
      const [x, y] = pointOn(bend, t);
      const [x2, y2] = pointOn(bend, Math.min(1, t + 0.02));
      const len = Math.hypot(x2 - x, y2 - y) || 1;
      const nx = -(y2 - y) / len;
      const ny = (x2 - x) / len;
      const side = rnd() < 0.5 ? -1 : 1;
      const off = 0.026 + rnd() * 0.006;
      const r = 0.5 + rnd() * 0.5;
      out.push(
        `<ellipse class="wt-pebble" cx="${f((x + nx * off * side) * 100)}" cy="${f((y + ny * off * side) * 100)}" rx="${f(r * 1.3)}" ry="${f(r)}"/>`,
      );
    }
  }
  return out.join("");
}
