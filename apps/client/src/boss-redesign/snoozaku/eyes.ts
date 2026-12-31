// Snoozaku's eyes and brows, on one piece per view: violet, under plump
// sleepy lids, a long lash at the corner and a soft brow above.
import { line, ribbon, type Ctx } from "../kit/brush";
import { alpha, seeded } from "../kit/color";
import {
  closedEye,
  dizzyEye,
  openEye,
  type Eye,
  type Lash,
  type Look,
} from "../kit/eye";
import { outlineOf } from "../kit/mass";
import type { Materials } from "./palette";
import { onHead } from "./place";
import { BROW, EYE, EYE_BACK, HEAD, HEAD_VIEWS } from "./shape";

/** A brow: how far up it is, and its inner end pressed down. */
interface Brow {
  up: number;
  frown: number;
}
interface Face {
  /** The eye on its left, and the one on its right if that differs. */
  look: Look | "closed" | "dizzy";
  other?: Look | "closed" | "dizzy";
  brow: Brow;
  otherBrow?: Brow;
}
const FACES = {
  idle: {
    look: { lid: 0.8, tilt: -0.12, drop: 0.2, pupil: 1.15 },
    brow: { up: 1, frown: -3 },
  },
  glare: {
    look: { lid: 0.56, tilt: 0.24, lower: 0.08 },
    brow: { up: -2, frown: 5 },
  },
  wide: {
    look: { lid: 0.02, tilt: 0, pupil: 0.7, big: 1.12 },
    brow: { up: 5, frown: -3 },
  },
  hurt: {
    look: { lid: 0.62, tilt: 0.3, lower: 0.3, crease: 0.6 },
    brow: { up: -4, frown: 7 },
  },
  dizzy: { look: "dizzy", brow: { up: 1, frown: -5 } },
  // Asleep or beaten, at peace: with the inner ends any lower it scowls.
  closed: { look: "closed", brow: { up: 1, frown: -5 } },
  // Woken: one eye opens, and then both.
  annoyed: {
    look: { lid: 0.12, tilt: 0.16, pupil: 0.8, crease: 0.3 },
    other: { lid: 0.68, tilt: 0.12, lower: 0.12 },
    brow: { up: 5, frown: 4 },
    otherBrow: { up: -4, frown: 4 },
  },
  furious: {
    look: {
      lid: 0.2,
      tilt: 0.5,
      pupil: 0.66,
      lit: true,
      crease: 0.9,
      big: 1.06,
    },
    brow: { up: -3, frown: 9 },
  },
} satisfies Record<string, Face>;
export type EyeLook = keyof typeof FACES;
export const EYE_LOOKS = Object.keys(FACES) as EyeLook[];

const W = 13.5,
  H = 13,
  IRIS = 8.6;
/** One long sweep at the corner, two short ones beside it. */
const LASHES: Lash[] = [
  [0, 0.66, -0.36, 1.9],
  [1, 0.5, -0.5, 1.4],
  [3, 0.34, -0.34, 1.1],
];

const back = (view: number, side: number) => (side === 1 ? EYE_BACK[view] : 0);
/** The eye on a side (1 its left), or none where the view hides it. */
function eyeOn(view: number, side: 1 | -1, big = 1): Eye | undefined {
  const p = onHead(view, (EYE.x + back(view, side)) * side, EYE.y);
  if (p.facing < 0.1) return undefined;
  return {
    at: p,
    w: W * big * Math.max(view === 2 ? 0.72 : 0.58, p.wide),
    h: H * big,
    out: (view === 2 ? -1 : side) as 1 | -1,
    iris: IRIS,
    plump: true,
    lashes: LASHES,
    fine: 0.72,
  };
}
/** The middle of each eye a view shows, on the head. */
export const eyesAt = (view: number) =>
  view > 2
    ? []
    : ([1, -1] as const).flatMap((side) => eyeOn(view, side)?.at ?? []);

export function paintEyes(ctx: Ctx, view: number, name: EyeLook, m: Materials) {
  const { look, other = look, brow, otherBrow = brow }: Face = FACES[name],
    within = outlineOf(HEAD, HEAD_VIEWS[view]);
  for (const side of [1, -1] as const) {
    const it = side === 1 ? look : other,
      eye = eyeOn(view, side, typeof it === "string" ? 1 : it.big);
    if (!eye) continue;
    const colors = {
      skin: m.fur,
      iris: typeof it !== "string" && it.lit ? m.blaze : m.iris,
      gleam: m.gleam,
      dark: m.dark,
      sky: m.sky,
    };
    if (it === "closed") closedEye(ctx, eye, colors);
    else if (it === "dizzy") dizzyEye(ctx, eye, colors);
    else openEye(ctx, { ...eye, within }, it, colors);
    paintBrow(ctx, view, side, side === 1 ? brow : otherBrow, m);
  }
}
/** A soft tapered brow of short hairs, thick at its inner end. */
function paintBrow(
  ctx: Ctx,
  view: number,
  side: 1 | -1,
  { up, frown }: Brow,
  m: Materials,
) {
  const at = (u: number) =>
    // u: 0 the inner end, 1 the outer one.
    onHead(
      view,
      side * (BROW.x + back(view, side) - 11 + 23 * u),
      BROW.y +
        up +
        4.2 * Math.sin(u * 2.5) -
        frown * (1 - u) +
        frown * 0.35 * u,
    );
  const nodes = Array.from({ length: 13 }, (_, i) => i / 12)
    .map((u) => ({ u, p: at(u) }))
    .filter(({ p }) => p.facing > 0.04)
    .map(({ u, p }) => ({
      x: p.x,
      y: p.y,
      w: 2.5 * Math.pow(1 - u, 0.6) * Math.min(1, 0.45 + u * 5) + 0.35,
    }));
  if (nodes.length < 3) return;
  ctx.fillStyle = alpha(m.brow, 0.92);
  ctx.fill(ribbon(nodes));
  const rand = seeded(5 + view);
  nodes.slice(0, -1).forEach((n, i) => {
    const next = nodes[i + 1];
    for (let k = 0; k < 3; k++) {
      const hair = new Path2D(),
        y = n.y + (rand() - 0.5) * n.w * 2.2;
      hair.moveTo(n.x, y);
      hair.lineTo(
        n.x + (next.x - n.x) * 1.7,
        y + (next.y - n.y) * 1.5 - rand() * 1.4,
      );
      line(ctx, hair, alpha(m.brow, 0.7), 0.7);
    }
  });
}
