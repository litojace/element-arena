import type { Pt } from "../../champion-redesign/kit";

const n = (v: number) => +v.toFixed(1);
/**
 * The outline of a hand from its back, with its wrist: `half` its half width,
 * round `middle`. It carries on the way the forearm comes, from above or from
 * the side, so no wrist is pinched or cut off square.
 */
export const handShape = ([wx, wy]: Pt, [cx, cy]: Pt, half: number) => {
  const long = Math.hypot(cx - wx, cy - wy) || 1,
    [ux, uy] = [(cx - wx) / long, (cy - wy) / long];
  /** In halves: `out` to the viewer's right of an arm that hangs, `on` past it. */
  const from = (x: number, y: number) => (out: number, on: number) =>
    `${n(x + (uy * out + ux * on) * half)} ${n(y + (uy * on - ux * out) * half)}`;
  const palm = from(cx, cy),
    wrist = from(wx, wy);
  // Rounded where it goes into the cuff: a short sleeve shows no cut edge.
  return (
    `M${wrist(-0.9, 0)}C${wrist(-0.7, -0.6)} ${wrist(0.7, -0.6)} ${wrist(0.9, 0)}` +
    `Q${palm(1.15, -0.4)} ${palm(1, 0.3)}Q${palm(0.7, 1)} ${palm(0, 1)}` +
    `Q${palm(-0.7, 1)} ${palm(-1, 0.3)}Q${palm(-1.15, -0.4)} ${wrist(-0.9, 0)}Z`
  );
};

/**
 * The outline of an open hand from its edge, its palm up: its fingers lie side
 * by side, cupped at their ends. `inward` is 1 where the body is to the
 * viewer's right.
 */
export const palmShape = (
  [wx, wy]: Pt,
  [x, y]: Pt,
  size: number,
  inward: 1 | -1,
) => {
  const p = (dx: number, dy: number) =>
      `${n(x + dx * inward * size)} ${n(y + dy * size)}`,
    w = (dx: number) => `${n(wx + dx * inward * size)} ${wy}`;
  return `M${w(-5.6)}L${w(6.6)}Q${p(12.6, 1)} ${p(9, 5.6)}Q${p(5, 9.4)} ${p(-2, 8.8)}Q${p(-9.6, 8)} ${p(-10.6, 2.6)}Q${p(-10.6, -1)} ${p(-6.6, -0.4)}Q${p(-1, 1.6)} ${p(3, -0.6)}Z`;
};
