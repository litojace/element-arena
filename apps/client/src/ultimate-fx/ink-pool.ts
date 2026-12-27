import type { Fx } from "../fx-engine";
import { hash, type G } from "../fx-kits";
import { StillDrawings } from "../graphics-list/still-drawings";
import { ARM } from "./kraken-arm";
import type { Pt } from "./lightning";

/** The kraken's ink: glossy, black, with a thick shore of lobes. */
const DEEP = 0x1c1038,
  SHEEN = 0x5a3fae;

/** Its outermost line: this share of its reach, less its lobes. */
const SHORE = { share: 0.98, lobes: 0.1 };

/** Where ink lies: out to `reach` of the radius, and never past it. */
export interface InkSpill {
  x: number;
  y: number;
  r: number;
  /** Which way it spills, and how far round each side (PI: all round). */
  angle: number;
  half: number;
  reach: number;
  seed: number;
  /** The floor's squash, for an area drawn as an ellipse. */
  flat?: number;
}
/** The floor kept clear round whoever it spills from: feet and team ring. */
const FEET = { down: 20, wide: 40, deep: 30 };

/** How far from the caster its feet's floor ends, going `a`. */
function pastFeet(a: number) {
  const { down, wide, deep } = FEET,
    c = Math.cos(a) / wide,
    s = Math.sin(a) / deep,
    d = down / deep,
    p = c * c + s * s;
  return (s * d + Math.sqrt(s * s * d * d + p * (1 - d * d))) / p;
}

/** Round lobes, big and small, all inside the edge it hits. */
const bayAt = (k: number, seed: number) =>
  0.5 + 0.5 * Math.sin(k * 23 + seed) * Math.sin(k * 41 + seed * 2.3);

/**
 * How far out the ink begins and ends, `k` of the way round it (0..1). It
 * curls round the caster's feet and runs out to both tips along its shore,
 * each drawn out thin at its own pace: liquid has no straight side.
 */
function across(
  s: InkSpill,
  k: number,
  a: number,
  share: number,
  lobes: number,
) {
  const full = s.r * s.reach,
    lobe = lobes * bayAt(k, s.seed);
  if (s.half > 3.1) return { from: 0, to: full * share * (1 - lobe) };
  const side = 2 * k - 1,
    out = Math.abs(side),
    taper = out ** (side < 0 ? 3 : 4),
    // No lobes at a tip: it would fork.
    end = full * share * (1 - lobe * (1 - taper)),
    feet = pastFeet(a),
    wave =
      0.07 * full * out * (1 - out) * 4 * Math.sin(k * 31 + s.seed) +
      0.035 * full * Math.sin(k * 17 + s.seed * 1.7) * (1 - taper),
    from =
      feet +
      Math.max(0, full * 0.98 - feet) * taper +
      Math.max(0, wave) +
      // Its shore is as thick here as on the far side.
      full * (0.98 - share);
  return { from: Math.min(from, end), to: end };
}

/** The ink's outline, its shore drawn in to `share`. */
export function inkOutline(
  s: InkSpill,
  share: number,
  lobes: number,
  steps: number,
): Pt[] {
  const outer: Pt[] = [],
    inner: Pt[] = [],
    whole = s.half > 3.1,
    flat = s.flat ?? 1;
  for (let i = 0; i <= steps - (whole ? 1 : 0); i++) {
    const k = i / steps,
      a = s.angle - s.half + 2 * s.half * k,
      { from, to } = across(s, k, a, share, lobes),
      at = (d: number) => ({
        x: s.x + Math.cos(a) * d,
        y: s.y + Math.sin(a) * d * flat,
      });
    outer.push(at(to));
    if (!whole) inner.unshift(at(from));
  }
  return [...outer, ...inner];
}

/** Where the ink begins and ends the way `a` from its middle, if it lies there. */
export function inkSpan(s: InkSpill, a: number) {
  // How far round from its own way, whichever way it points.
  const round = Math.atan2(Math.sin(a - s.angle), Math.cos(a - s.angle)),
    k = 0.5 + round / (2 * s.half);
  if (s.reach <= 0 || k < 0 || k > 1) return undefined;
  return across(s, k, a, SHORE.share, SHORE.lobes);
}

/** Pools that have run all the way out, by their shape. */
const pools = new StillDrawings<string>(8);
export function inkPool(fx: Fx, s: InkSpill, alpha: number) {
  if (s.reach <= 0.02 || alpha <= 0) return;
  const g = fx.floorSolid,
    steps = fx.lavish ? 44 : 26,
    { x, y, ...shape } = s;
  if (s.reach < 1) spilt(g, s, steps, alpha);
  else
    pools.put(
      g,
      `${steps} ${Object.values(shape).join(" ")}`,
      x,
      y,
      alpha,
      (g, alpha) => spilt(g, { ...s, x: 0, y: 0 }, steps, alpha),
    );
  if (fx.lavish) skyOnIt(fx, s, alpha);
}
/** The ink itself: its shore, the sheen along it and the deep. */
function spilt(g: G, s: InkSpill, steps: number, alpha: number) {
  for (const [color, share, lobes, show] of [
    [ARM.ink, SHORE.share, SHORE.lobes, 0.9],
    [SHEEN, 0.945, 0.1, 0.8],
    [DEEP, 0.92, 0.11, 1],
  ])
    g.fillStyle(color, show * alpha).fillPoints(
      inkOutline(s, share, lobes, steps),
      true,
    );
}

/** Sky on it: long pale licks that slide as it moves. */
function skyOnIt(fx: Fx, s: InkSpill, alpha: number) {
  const g = fx.floorSolid;
  for (let i = 0; i < 9; i++) {
    const k = 0.12 + 0.76 * hash(s.seed + i * 3.3),
      a = s.angle - s.half + 2 * s.half * k,
      { from, to } = across(s, k, a, 0.92, 0.11),
      w = Math.min((20 + 34 * hash(i * 2.9)) * s.reach, (to - from) * 0.5);
    if (w < 6) continue;
    const d = from + w / 2 + (to - from - w) * hash(s.seed + i * 7.1),
      x = s.x + Math.cos(a) * d + 5 * Math.sin(fx.time / 420 + i),
      y = s.y + Math.sin(a) * d * (s.flat ?? 1);
    g.fillStyle(SHEEN, 0.55 * alpha).fillEllipse(x, y, w, w * 0.2, 16);
    g.fillStyle(ARM.wet, 0.4 * alpha).fillEllipse(
      x - w * 0.16,
      y - 1,
      w * 0.36,
      w * 0.07,
      12,
    );
  }
}
