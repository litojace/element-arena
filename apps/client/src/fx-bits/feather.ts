import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import type { Fx } from "../fx-engine";
import { TAU, hash, type G } from "../fx-kits";
import { leaf, type Pt } from "../ultimate-fx/solids";

/** A kingfisher's feathers: their ink, two blues and the orange of its breast. */
export const PLUME = {
  ink: 0x26285a,
  sky: 0x8fd2ff,
  pale: 0xdff4ff,
  rust: 0xff9a4a,
} as const;
const WHITE = 0xffffff;

/** A flight feather: ink, blue, its lit half and its quill. */
export function feather(
  g: G,
  base: Pt,
  tip: Pt,
  half: number,
  color: number,
  alpha: number,
) {
  const dx = tip.x - base.x,
    dy = tip.y - base.y,
    long = Math.max(1, Math.hypot(dx, dy)),
    // Light falls from the upper left: the half turned that way is pale.
    side = dy - dx > 0 ? 1 : -1,
    off = {
      x: (-dy / long) * side * half * 0.4,
      y: (dx / long) * side * half * 0.4,
    },
    past = (k: number): Pt => ({ x: base.x + dx * k, y: base.y + dy * k });
  leaf(g, past(-2 / long), past(1 + 2 / long), half + 1.5, PLUME.ink, alpha, 0);
  leaf(g, base, tip, half, color, alpha, 0);
  leaf(
    g,
    { x: base.x + off.x, y: base.y + off.y },
    { x: past(0.9).x + off.x * 0.4, y: past(0.9).y + off.y * 0.4 },
    half * 0.5,
    mixColour(color, WHITE, 0.6),
    alpha,
    0,
  );
  // Its quill, bare where it held to the shaft.
  const quill = past(0.8),
    root = past(-0.14);
  g.lineStyle(1.2, PLUME.ink, 0.65 * alpha).lineBetween(
    root.x,
    root.y,
    quill.x,
    quill.y,
  );
}

/**
 * How wide each side of a plume is, from where its vane starts to its round
 * end: narrow on the edge that cuts the air, broad and once split behind.
 */
const CUTTING = [
  [0, 0.05],
  [0.1, 0.5],
  [0.35, 0.72],
  [0.7, 0.74],
  [0.9, 0.55],
  [1, 0.1],
] as const;
const TRAILING = [
  [0, 0.05],
  [0.08, 0.62],
  [0.3, 1],
  [0.5, 1.02],
  [0.56, 0.5],
  [0.62, 0.98],
  [0.82, 0.92],
  [0.95, 0.5],
  [1, 0.1],
] as const;
/** Where the vane starts and its rust end starts, of a plume's length. */
const VANE = 0.3,
  RUST = 0.74;

/**
 * One whole flight feather with its bare quill, from `nib` to `tail`: a
 * plume to throw. `half` is its broad side's width; it may shrink as it rolls.
 */
export function plume(
  g: G,
  nib: Pt,
  tail: Pt,
  half: number,
  color: number,
  alpha = 1,
) {
  const dx = tail.x - nib.x,
    dy = tail.y - nib.y,
    long = Math.hypot(dx, dy);
  if (alpha <= 0.01 || long < 4) return;
  const at = (u: number, side: number): Pt => ({
      x: nib.x + dx * u - (dy / long) * side,
      y: nib.y + dy * u + (dx / long) * side,
    }),
    along = (v: number) => VANE + (1 - VANE) * v,
    // Its cutting edge is the upper one, so the light always lies on it.
    up = dx > 0 ? -1 : 1,
    row = (
      edge: readonly (readonly [number, number])[],
      side: number,
      grow: number,
    ) => edge.map(([v, w]) => at(along(v), side * (w * half + grow))),
    vane = [...row(CUTTING, up, 0), ...row(TRAILING, -up, 0).reverse()];
  g.lineStyle(3.4, PLUME.ink, alpha)
    .strokePoints(vane, true, true)
    .lineBetween(nib.x, nib.y, at(VANE, 0).x, at(VANE, 0).y);
  g.fillStyle(color, alpha).fillPoints(vane, true);
  g.fillStyle(mixColour(color, WHITE, 0.55), alpha).fillPoints(
    [...row(CUTTING, up, 0), at(1, 0), at(VANE, 0)],
    true,
  );
  // Its end dipped in the kingfisher's orange.
  const dipped = (edge: readonly (readonly [number, number])[], side: number) =>
    edge
      .filter(([v]) => along(v) >= RUST)
      .map(([v, w]) => at(along(v), side * w * half));
  g.fillStyle(PLUME.rust, alpha).fillPoints(
    [
      at(RUST - 0.05, 0),
      at(RUST, up * 0.7 * half),
      ...dipped(CUTTING, up),
      ...dipped(TRAILING, -up).reverse(),
      at(RUST, -up * 0.9 * half),
    ],
    true,
  );
  // The quill, pale and bare in front, thin through the vane.
  const root = at(VANE + 0.02, 0),
    end = at(0.93, 0),
    // Its ink closes round the point.
    point = at(0.05, 0);
  g.lineStyle(1.4, PLUME.pale, alpha).lineBetween(
    point.x,
    point.y,
    root.x,
    root.y,
  );
  g.lineStyle(1.2, PLUME.ink, 0.7 * alpha).lineBetween(
    root.x,
    root.y,
    end.x,
    end.y,
  );
}

/**
 * Small feathers knocked loose at `at`, `t` seconds after: thrown `power` px,
 * they rock down to the floor `under` px below and lie there as they fade.
 */
export function flutter(
  fx: Fx,
  at: Pt,
  under: number,
  count: number,
  power: number,
  t: number,
  life: number,
  colors: readonly number[],
  seed: number,
) {
  const alpha =
    smoothstep(-0.03, 0.03, t) * (1 - smoothstep(0.65, 1, t / life));
  if (alpha <= 0) return;
  for (let i = 0; i < count; i++) {
    const own = hash(seed + i * 2.3),
      way = (i / count) * TAU + own * 1.4,
      far = power * (0.6 + 0.6 * hash(seed + i)) * (1 - Math.exp(-7 * t)),
      falls = Math.min(1, t / (life * (0.6 + 0.2 * own))),
      sway = fx.reduced ? 0 : Math.sin(t * 9 + own * TAU) * (1 - falls),
      foot = at.y + under + Math.sin(way) * power * 0.4,
      p = {
        x: at.x + Math.cos(way) * far + sway * 6,
        y:
          at.y +
          Math.sin(way) * far * 0.4 -
          9 * Math.sin(Math.min(1, falls * 2.4) * Math.PI) +
          under * falls * falls,
      },
      turn = way + sway * 0.8 + own * 2,
      half = 6.5 + 2.5 * own,
      off = { x: Math.cos(turn) * half, y: Math.sin(turn) * half * 0.6 };
    feather(
      fx.stand(foot, { x: p.x, up: foot - p.y }),
      { x: p.x - off.x, y: p.y - off.y },
      { x: p.x + off.x, y: p.y + off.y },
      3.2,
      colors[i % colors.length],
      alpha,
    );
  }
}
