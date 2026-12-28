// The puff he snorts from each nostril: a thin jet that starts at the nostril
// and opens into a small cloud past his cheek. Each is one piece about its
// nostril, so as it grows it always comes out of it.
import { radial, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import { DEG, type Pt } from "../kit/view";

/** How far down a puff points, and which way across the screen. */
interface Snort {
  down: number;
  out: 1 | -1;
  long: number;
}
/** Per view (front, ¾, side), the nostrils in the order features.ts has them.
 *  Each goes under the eye and over the corner of the mouth. */
const SNORTS: Snort[][] = [
  [
    { down: 27, out: -1, long: 60 },
    { down: 27, out: 1, long: 60 },
  ],
  [
    { down: 28, out: -1, long: 58 },
    { down: 28, out: 1, long: 52 },
  ],
  [{ down: 16, out: 1, long: 52 }],
];
/** Its lumps: how far along, how far to its lower side, how round (of its length). */
const CLOUD = [
  [0.5, 0.01, 0.1],
  [0.64, -0.035, 0.145],
  [0.67, 0.08, 0.14],
  [0.83, 0.02, 0.19],
];
/** Half as wide as this at the nostril and where it opens. */
const JET = { from: 1.1, to: 4.6, ends: 0.6 };

export const snortName = (view: number, nostril: number) =>
  `steam_${view}_${nostril}`;
export const snortsIn = (view: number) => SNORTS[view] ?? [];

const along = ({ down, out, long }: Snort, far: number, aside = 0): Pt => {
  const c = Math.cos(down * DEG),
    s = Math.sin(down * DEG);
  return {
    x: (c * far - s * aside) * long * out,
    y: (s * far + c * aside) * long,
  };
};
/** Which way it drifts on as it fades. */
export const driftOf = (snort: Snort): Pt => along(snort, 0.1);
/** All it covers when it is whole, as circles from its nostril. */
export const snortCovers = (snort: Snort): (Pt & { r: number })[] => [
  ...[0.1, 0.3, 0.5, JET.ends].map((far) => ({
    ...along(snort, far),
    r: JET.from + ((JET.to - JET.from) * far) / JET.ends,
  })),
  ...CLOUD.map(([far, aside, r]) => ({
    ...along(snort, far, aside),
    r: r * snort.long,
  })),
];

export function paintSnort(
  ctx: Ctx,
  snort: Snort,
  light: string,
  shade: string,
) {
  const jet = new Path2D(),
    side = (far: number, wide: number) => along(snort, far, wide / snort.long);
  for (const p of [
    side(0, -JET.from),
    side(JET.ends, -JET.to),
    side(JET.ends, JET.to),
    side(0, JET.from),
  ])
    jet.lineTo(p.x, p.y);
  jet.closePath();
  const end = JET.ends * snort.long;
  ctx.fillStyle = radial(ctx, { x: 0, y: 0 }, end, [
    [0, alpha(light, 0.85)],
    [0.6, alpha(light, 0.6)],
    [1, alpha(light, 0)],
  ]);
  ctx.fill(jet);
  const cloud = (color: string, lower: number, strong: number) => {
    for (const [far, aside, r] of CLOUD) {
      const { x, y } = along(snort, far, aside),
        round = r * snort.long;
      ctx.fillStyle = radial(ctx, { x, y: y + lower }, round, [
        [0, alpha(color, strong)],
        [0.7, alpha(color, strong * 0.9)],
        [1, alpha(color, 0)],
      ]);
      ctx.beginPath();
      ctx.arc(x, y + lower, round, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  cloud(shade, 1.6, 0.4);
  cloud(light, 0, 0.95);
}
