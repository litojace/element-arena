// Lumiwick's face, painted on its paper: big honey eyes with long lashes, thin
// brows, and a small smile with two fangs in it.
import { line, through, type Ctx } from "../kit/brush";
import { alpha, clamp } from "../kit/color";
import {
  closedEye,
  dizzyEye,
  openEye,
  type Eye,
  type Lash,
  type Look,
} from "../kit/eye";
import { bow, drawMouth, type MouthShape } from "../kit/mouth";
import type { Pt } from "../kit/view";
import type { Box } from "./lantern";
import type { Materials } from "./palette";
import { EYE, MOUTH, onFace } from "./shape";

export const EYES_BOX: Box = [-84, -52, 84, 40];
export const MOUTH_BOX: Box = [-84, 0, 84, 58];

/** `up` lifts a brow, `frown` brings its inner end down. */
interface Brow {
  up: number;
  frown: number;
}
interface Expression {
  look: Look | "closed" | "dizzy" | "squeezed";
  brow: Brow;
}
const EXPRESSIONS = {
  idle: { look: { lid: 0.1, tilt: -0.04 }, brow: { up: 1, frown: 0 } },
  glare: {
    look: { lid: 0.28, tilt: 0.56, pupil: 0.84 },
    brow: { up: -4, frown: 8.5 },
  },
  wide: {
    look: { lid: 0, tilt: -0.06, pupil: 0.62, big: 1.1 },
    brow: { up: 6, frown: -2 },
  },
  hurt: { look: "squeezed", brow: { up: 0, frown: 2 } },
  dizzy: { look: "dizzy", brow: { up: 3, frown: -3 } },
  closed: { look: "closed", brow: { up: 0, frown: 0 } },
  // Its temper: a narrow, sidelong look, then eyes like coals.
  annoyed: {
    look: { lid: 0.42, tilt: 0.26, glance: 0.1, pupil: 0.9 },
    brow: { up: -3.5, frown: 5.5 },
  },
  furious: {
    look: { lid: 0.22, tilt: 0.52, lit: true, big: 1.08 },
    brow: { up: -4, frown: 8.5 },
  },
} satisfies Record<string, Expression>;
export type ExprName = keyof typeof EXPRESSIONS;
export const EXPR_NAMES = Object.keys(EXPRESSIONS) as ExprName[];

const W = 16.5,
  H = 14,
  IRIS = 11;
const LASHES: Lash[] = [
  [0, 0.46, -0.34, 2.6],
  [1, 0.4, -0.44, 2.2],
  [3, 0.26, -0.44, 1.6],
];
interface FaceEye extends Eye {
  side: 1 | -1;
}
const eyesOf = (view: number, big = 1): FaceEye[] =>
  view > 2
    ? []
    : ([1, -1] as const).flatMap((side) => {
        const p = onFace(view, EYE.x * side, EYE.y);
        if (p.facing < 0.2) return [];
        return {
          side,
          at: p,
          w: W * big * p.wide,
          h: H * big,
          out: side,
          iris: IRIS * big,
          lashes: LASHES,
          fine: 0.8,
          bare: true,
        };
      });
export const eyesAt = (view: number): Pt[] => eyesOf(view).map((e) => e.at);

export function paintEyes(
  ctx: Ctx,
  view: number,
  name: ExprName,
  m: Materials,
) {
  const { look, brow }: Expression = EXPRESSIONS[name],
    open = typeof look === "string" ? undefined : look;
  const colors = { ...m, iris: open?.lit ? m.blaze : m.iris };
  for (const eye of eyesOf(view, open?.big)) {
    if (open) openEye(ctx, eye, open, colors);
    else if (look === "closed") closedEye(ctx, eye, colors);
    else if (look === "squeezed") squeezedEye(ctx, eye, m);
    else dizzyEye(ctx, eye, colors);
    paintBrow(ctx, view, eye.side, brow, m);
  }
}
/** Screwed shut: an arrow pointing at the nose. */
function squeezedEye(ctx: Ctx, { at, w, h, out }: FaceEye, m: Materials) {
  const arrow = new Path2D();
  arrow.moveTo(at.x + out * w * 0.8, at.y - h * 0.55);
  arrow.lineTo(at.x - out * w * 0.6, at.y);
  arrow.lineTo(at.x + out * w * 0.8, at.y + h * 0.5);
  line(ctx, arrow, m.dark, 3.4);
}
/** A thin brow, thickest a third of the way out. */
function paintBrow(
  ctx: Ctx,
  view: number,
  side: 1 | -1,
  { up, frown }: Brow,
  m: Materials,
) {
  const at = Array.from({ length: 13 }, (_, i) => {
    const u = i / 6 - 1,
      p = onFace(
        view,
        (EYE.x + u * 14) * side,
        EYE.y + 23 + up + 3.4 * (1 - u * u) - 1.6 * u - frown * (1 - u) * 0.6,
      );
    return p;
  }).filter((p) => p.facing > 0.04);
  for (let i = 1; i < at.length; i++)
    line(
      ctx,
      through([at[i - 1], at[i]]),
      alpha(m.brow, 1),
      1.3 + 2 * Math.sin(clamp(i / 12) * Math.PI) ** 0.7,
    );
}

const MOUTHS = {
  // Its painting's: open at the corner of a smile.
  smirk: {
    half: 1,
    line: (u) => 1.5 * bow(u, 1) + 1.6 * u * u,
    gape: (u) => 10 * bow(u, 0.75),
  },
  grin: { half: 1.12, line: (u) => bow(u, 1), gape: (u) => 11.5 * bow(u, 0.7) },
  o: { half: 0.5, line: (u) => 3 * bow(u), gape: (u) => 9.5 * bow(u, 0.5) },
  wavy: { half: 0.95, line: (u) => Math.sin(u * 8) * 1.6 - 2 * u * u },
  flat: { half: 0.7, line: (u) => -3.4 * u * u },
  pout: { half: 0.75, line: (u) => 2.4 - 8.4 * u * u },
  snarl: {
    half: 1.05,
    line: (u) => 4.5 - 7.4 * u * u,
    gape: (u) => 10.5 * bow(u, 0.62),
    teeth: true,
  },
} satisfies Record<string, MouthShape>;
export type MouthName = keyof typeof MOUTHS;
export const MOUTH_NAMES = Object.keys(MOUTHS) as MouthName[];
/** The mouths with two small fangs in them. */
const FANGED: MouthName[] = ["smirk", "grin"];

export function paintMouth(
  ctx: Ctx,
  view: number,
  name: MouthName,
  m: Materials,
) {
  const shape: MouthShape = MOUTHS[name],
    on = (u: number, up: number) =>
      onFace(view, u * MOUTH.half, MOUTH.y(u) + up);
  drawMouth(ctx, on, shape, { ...m, fine: 0.72 });
  if (!FANGED.includes(name)) return;
  for (const u of [-0.52, 0.52]) {
    const [a, tip, b] = [-0.13, 0, 0.13].map((d) =>
      on((u + d) * shape.half, shape.line(u + d) - (d ? 0.6 : 5)),
    );
    if (tip.facing < 0.1) continue;
    const fang = new Path2D();
    fang.moveTo(a.x, a.y);
    fang.lineTo(tip.x, tip.y);
    fang.lineTo(b.x, b.y);
    fang.closePath();
    ctx.fillStyle = m.tooth;
    ctx.fill(fang);
  }
}
