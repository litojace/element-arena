// Its eyes and brows: big honey eyes under lids of its own paper, that follow
// its marshmallow about.
import { line, through, ribbon, type Ctx } from "../kit/brush";
import { clamp } from "../kit/color";
import type { Pt } from "../kit/view";
import { blush, paintEye, type EyeColors, type EyeLook } from "../own-kit/face";
import { LINE } from "./palette";
import { CHEEK, EYE, onFace, ridgeAt, type OnFace } from "./shape";

const HONEY: EyeColors = {
  line: LINE,
  iris: ["#7a3206", "#d9780f", "#ffe26a"],
  pupil: "#2a0a04",
  lid: "#e27a34",
  crease: "#ffd08a",
};
/** Fire has got into them. */
const COALS: EyeColors = {
  ...HONEY,
  iris: ["#a81a04", "#ff6a14", "#fff0a0"],
  lid: "#a8401a",
  crease: "#ee9048",
};

/** A brow: how high its inner end, its middle and its outer end are over its place. */
type Brow = [inner: number, middle: number, outer: number];
type Shut = "closed" | "dizzy" | "squeezed";
interface Expression {
  /** Its two eyes: the one on the viewer's left, then the one on the right. */
  eyes: [EyeLook, EyeLook] | Shut;
  brows: [Brow, Brow];
  thick?: number;
  colors?: EyeColors;
}
/** Its brows and wide-open eyes are drawn for an eye this wide. */
const DRAWN = 17,
  GROWN = EYE.w / DRAWN;
const WIDE = { w: EYE.w * 1.06, h: EYE.h * 1.07 };
/** A cheek turned further away than this would blush past its edge. */
const BLUSHES = 0.45;
const both = (look: Partial<EyeLook>): [EyeLook, EyeLook] => {
  const eye = { w: EYE.w, h: EYE.h, lashes: 2, ...look };
  return [eye, eye];
};
const uneven = (
  look: Partial<EyeLook>,
  left: Partial<EyeLook>,
  right: Partial<EyeLook>,
): [EyeLook, EyeLook] => {
  const [eye] = both(look);
  return [
    { ...eye, ...left },
    { ...eye, ...right },
  ];
};
const CALM: Brow = [-3, 4, -3],
  RAISED: Brow = [4, 15, 3];
/** Its brows as its temper goes: they stay so while it blinks. */
const PUT_OUT = {
  brows: [
    [-13, -4, 2],
    [-7, 6, 7],
  ],
  thick: 4.4,
} satisfies Partial<Expression>;
const ENRAGED = {
  brows: [
    [-15, -1, 11],
    [-15, -1, 11],
  ],
  thick: 5.8,
} satisfies Partial<Expression>;
const EXPRESSIONS = {
  /** Pleased with itself. */
  idle: {
    eyes: uneven(
      { slant: 0.02, look: { x: 0.1, y: 0.1 } },
      { lid: 0.22 },
      { lid: 0.16 },
    ),
    brows: [CALM, RAISED],
  },
  /** Watching its marshmallow turn. */
  watch: {
    eyes: uneven(
      { slant: -0.02, look: { x: 0.3, y: 0.62 }, pupil: 0.62 },
      { lid: 0.24 },
      { lid: 0.18 },
    ),
    brows: [
      [1, 8, 0],
      [5, 13, 4],
    ],
  },
  /** How well it is done! */
  adore: {
    eyes: both({ look: { x: 0.72, y: -0.5 }, pupil: 0.7, smile: 0.34 }),
    brows: [
      [6, 14, 4],
      [9, 18, 7],
    ],
  },
  glare: {
    eyes: both({ lid: 0.24, slant: 0.4, pupil: 0.5 }),
    brows: [
      [-10, 1, 6],
      [-10, 1, 6],
    ],
    thick: 4.2,
  },
  wide: {
    eyes: both({ ...WIDE, iris: 0.7, pupil: 0.46 }),
    brows: [
      [8, 13, 5],
      [8, 13, 5],
    ],
  },
  /** Its fire is nearly out. */
  woe: {
    eyes: both({
      ...WIDE,
      look: { x: 0.3, y: 0.5 },
      iris: 0.84,
      lid: 0.02,
      slant: -0.12,
    }),
    brows: [
      [14, 9, -3],
      [14, 9, -3],
    ],
  },
  hurt: {
    eyes: "squeezed",
    brows: [
      [2, 1, -5],
      [2, 1, -5],
    ],
  },
  dizzy: {
    eyes: "dizzy",
    brows: [
      [9, 8, -1],
      [1, 5, 4],
    ],
  },
  closed: { eyes: "closed", brows: [CALM, [1, 9, 0]] },
  /** That was too long. */
  annoyed: {
    ...PUT_OUT,
    eyes: uneven(
      { slant: 0.2, look: { x: 0.1, y: 0.05 }, pupil: 0.54 },
      { lid: 0.46 },
      { lid: 0.34 },
    ),
  },
  annoyedBlink: { ...PUT_OUT, eyes: "closed" },
  furious: {
    ...ENRAGED,
    eyes: both({ lid: 0.2, slant: 0.52, pupil: 0.36 }),
    colors: COALS,
  },
  furiousBlink: { ...ENRAGED, eyes: "closed" },
} satisfies Record<string, Expression>;
export type ExprName = keyof typeof EXPRESSIONS;
export const EXPR_NAMES = Object.keys(EXPRESSIONS) as ExprName[];

const SIDES = [-1, 1] as const;
/** What is kept clear beside an eye: its lashes outside it, or a little air. */
const CLEAR = { lashes: 12, air: 7 };
/** Turned away, an eye shows no narrower than this of its front width. */
const NARROWEST = 0.64;
/** The eyes a view shows, on the page of its design. */
const eyesIn = (view: number) =>
  SIDES.map((side, i) => {
    const at = onFace(view, side * EYE.x, EYE.y),
      wide = Math.max(NARROWEST, at.wide),
      // Whole inside the line of its cheek, with its lashes where that is the
      // side they are on.
      roomOn = (edge: number) =>
        ridgeAt("full", EYE.y) -
        (edge === side ? CLEAR.lashes : CLEAR.air) -
        EYE.w * wide;
    return {
      i,
      side,
      at: { ...at, wide, x: clamp(at.x, -roomOn(-1), roomOn(1)) },
    };
  }).filter(({ at }) => at.facing > 0.16);
export const eyesAt = (view: number): Pt[] =>
  eyesIn(view).map(({ at: { x, y } }) => ({ x, y }));

function paintBrow(
  ctx: Ctx,
  at: OnFace,
  side: number,
  [inner, middle, outer]: Brow,
  thick: number,
) {
  const y = at.y - EYE.h * 1.34,
    // Its outer end stays on the paper as the face turns away.
    edge = ridgeAt("full", -y) - 10,
    x = (u: number) => clamp(at.x + side * u * GROWN * at.wide, -edge, edge),
    [a, b, c] = [
      { x: x(-14), y: y - inner * GROWN },
      { x: x(1), y: y - middle * GROWN },
      { x: x(18), y: y - outer * GROWN },
    ],
    nodes = Array.from({ length: 13 }, (_, i) => {
      const t = i / 12,
        u = 1 - t;
      return {
        x: u * u * a.x + 2 * u * t * b.x + t * t * c.x,
        y: u * u * a.y + 2 * u * t * b.y + t * t * c.y,
        w: thick * GROWN * (1 - t * 0.75) * Math.min(1, 0.55 + t * 4),
      };
    }),
    brow = ribbon(nodes);
  ctx.fillStyle = LINE;
  ctx.fill(brow);
  line(ctx, brow, LINE, 1.2);
}
/** Shut, about its middle: a lid at rest, a spiral, or screwed up tight. */
function paintShut(ctx: Ctx, how: Shut, side: number) {
  const { w, h } = EYE;
  if (how === "squeezed") {
    line(
      ctx,
      through([
        { x: side * w * 0.8, y: -h * 0.5 },
        { x: -side * w * 0.6, y: 0 },
        { x: side * w * 0.8, y: h * 0.45 },
      ]),
      LINE,
      5,
    );
    return;
  }
  if (how === "dizzy") {
    const ball = new Path2D();
    ball.ellipse(0, 0, w * 0.98, h * 0.94, 0, 0, Math.PI * 2);
    line(ctx, ball, LINE, 4.2);
    ctx.fillStyle = "#fffdf4";
    ctx.fill(ball);
    const coil = Array.from({ length: 44 }, (_, i) => {
      const t = i / 43,
        a = t * Math.PI * 4.2 * side - 0.6,
        r = 0.08 + t * 0.7;
      return { x: Math.cos(a) * r * w, y: Math.sin(a) * r * h };
    });
    line(ctx, through(coil), "#a8480c", 3.4);
    return;
  }
  const lid = Array.from({ length: 13 }, (_, i) => {
    const u = i / 6 - 1;
    return { x: u * w, y: h * (0.1 + 0.42 * (1 - u * u)) };
  });
  line(ctx, through(lid), LINE, 4.4);
  for (const [u, long] of [
    [0.98, 9],
    [0.62, 8],
  ])
    line(
      ctx,
      through([
        { x: side * u * w, y: h * (0.1 + 0.42 * (1 - u * u)) },
        {
          x: side * (u * w + long * 0.8),
          y: h * (0.1 + 0.42 * (1 - u * u)) + long * 0.55,
        },
      ]),
      LINE,
      3,
    );
}
export function paintEyes(ctx: Ctx, view: number, name: ExprName) {
  const {
    eyes,
    brows,
    thick = 3.4,
    colors = HONEY,
  }: Expression = EXPRESSIONS[name];
  for (const { i, side, at } of eyesIn(view)) {
    const cheek = onFace(view, side * CHEEK.x, CHEEK.y);
    if (cheek.facing > BLUSHES)
      blush(ctx, cheek, 15 * cheek.wide, 9, "#ff5a3a", 0.5);
    ctx.save();
    ctx.translate(at.x, at.y);
    ctx.scale(at.wide, 1);
    if (typeof eyes === "string") paintShut(ctx, eyes, side);
    else paintEye(ctx, { x: 0, y: 0 }, side, colors, eyes[i]);
    ctx.restore();
    // Round the corner of its face it would only be a speck.
    if (at.facing > 0.3) paintBrow(ctx, at, side, brows[i], thick);
  }
}
