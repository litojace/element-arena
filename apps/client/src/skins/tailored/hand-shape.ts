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
