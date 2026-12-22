// The twins' faces, on the clear skin of their bells. Fizz laughs with its
// eyes shut and one tooth showing; Crackle looks out from under heavy lids.
import { line, through, wash, type Ctx } from "../kit/brush";
import { paintBrow, type Brow } from "../kit/brow";
import { alpha } from "../kit/color";
import {
  closedEye,
  dizzyEye,
  openEye,
  squeezedEye,
  type Eye,
  type Lash,
  type Look,
} from "../kit/eye";
import { bow, drawMouth, type MouthShape } from "../kit/mouth";
import { COLORS } from "./palette";
import { onFace, type Pre } from "./shape";

/** A small face, painted at twice its size with the kit's lines, then halved. */
const FINE = 2;
type Box = [number, number, number, number];
export const EYES_BOX: Box = [-46, -24, 46, 20];
export const MOUTH_BOX: Box = [-46, 0, 46, 28];

interface Expression {
  look: Look | "laugh" | "closed" | "dizzy" | "squeezed";
  brow: Brow;
}
const EXPRESSIONS = {
  fz: {
    idle: { look: "laugh", brow: { up: 2, frown: 0 } },
    glare: {
      look: { lid: 0.28, tilt: 0.55, pupil: 0.9 },
      brow: { up: -6, frown: 9 },
    },
    wide: {
      look: { lid: 0, tilt: 0, pupil: 0.6, big: 1.12 },
      brow: { up: 4, frown: -2 },
    },
    hurt: { look: "squeezed", brow: { up: -2, frown: 2 } },
    dizzy: { look: "dizzy", brow: { up: 1, frown: -3 } },
    closed: { look: "closed", brow: { up: -3, frown: 0 } },
    // Its temper: the laugh is gone and its eyes are open.
    annoyed: {
      look: { lid: 0.36, tilt: 0.22, pupil: 0.95 },
      brow: { up: -5, frown: 5 },
    },
    furious: {
      look: { lid: 0.3, tilt: 0.66, lit: true, big: 1.14 },
      brow: { up: -7, frown: 10 },
    },
  },
  ck: {
    idle: {
      look: { lid: 0.6, tilt: 0.5, pupil: 0.95 },
      brow: { up: -9, frown: 6 },
    },
    glare: {
      look: { lid: 0.46, tilt: 0.9, pupil: 0.84 },
      brow: { up: -9, frown: 12 },
    },
    wide: {
      look: { lid: 0, tilt: 0, pupil: 0.62, big: 1.12 },
      brow: { up: 3, frown: -2 },
    },
    hurt: { look: "squeezed", brow: { up: -4, frown: 3 } },
    dizzy: { look: "dizzy", brow: { up: 0, frown: -3 } },
    closed: { look: "closed", brow: { up: -5, frown: 0 } },
    annoyed: {
      look: { lid: 0.46, tilt: 0.55, glance: 0.12, pupil: 0.85 },
      brow: { up: -8, frown: 8.5 },
    },
    furious: {
      look: { lid: 0.36, tilt: 0.7, lit: true, big: 1.14 },
      brow: { up: -8, frown: 11 },
    },
  },
} satisfies Record<Pre, Record<string, Expression>>;
export type EyesName = keyof (typeof EXPRESSIONS)["fz"];
export const EYES_NAMES = Object.keys(EXPRESSIONS.fz) as EyesName[];

/** Half an eye's width and height, its iris, and where it is on the bell. */
const EYE: Record<
  Pre,
  { w: number; h: number; iris: number; side: number; y: number }
> = {
  fz: { w: 7.6, h: 7.4, iris: 6.1, side: 16.5, y: 3 },
  ck: { w: 8.4, h: 7, iris: 5.6, side: 16.5, y: 3 },
};
const LASHES: Record<Pre, Lash[]> = {
  fz: [
    [0, 0.44, -0.3, 2.4],
    [1, 0.34, -0.42, 2],
  ],
  ck: [[0, 0.5, -0.12, 2.6]],
};
/** A point of the face at the size it is painted. */
const at = (pre: Pre, view: number, side: number, y: number) => {
  const p = onFace(pre, view, side, y);
  return { ...p, x: p.x * FINE, y: p.y * FINE };
};
interface FaceEye extends Eye {
  side: 1 | -1;
}
const eyesOf = (pre: Pre, view: number, big = 1): FaceEye[] =>
  ([1, -1] as const).flatMap((side) => {
    const e = EYE[pre],
      p = at(pre, view, e.side * side, e.y);
    if (p.facing < 0.16) return [];
    return {
      side,
      at: p,
      w: e.w * FINE * big * p.wide,
      h: e.h * FINE * big,
      out: side,
      iris: e.iris * FINE * big,
      lashes: LASHES[pre],
      fine: 0.95,
      bare: true,
    };
  });

export function paintEyes(ctx: Ctx, pre: Pre, view: number, name: EyesName) {
  const { look, brow }: Expression = EXPRESSIONS[pre][name],
    m = COLORS[pre],
    open = typeof look === "string" ? undefined : look,
    colors = { ...m, iris: open?.lit ? m.blaze : m.iris };
  ctx.scale(1 / FINE, 1 / FINE);
  for (const eye of eyesOf(pre, view, open?.big)) {
    paintBlush(ctx, pre, view, eye.side);
    if (open) openEye(ctx, eye, open, colors);
    else if (look === "laugh") laughingEye(ctx, eye, m.dark);
    else if (look === "closed") closedEye(ctx, eye, colors);
    else if (look === "squeezed") squeezedEye(ctx, eye, m.dark, 4);
    else dizzyEye(ctx, eye, colors);
    paintBrow(
      ctx,
      (u, up) => {
        const { side, y } = EYE[pre];
        return at(pre, view, (side + u * 5.6) * eye.side, y + 11 + up / FINE);
      },
      brow,
      m.dark,
      pre === "ck" ? 1.1 : 0.9,
    );
  }
}
/** Shut with laughing: a round arch, its lashes kicked up. */
function laughingEye(ctx: Ctx, { at: p, w, h, out }: FaceEye, ink: string) {
  const arch = Array.from({ length: 13 }, (_, i) => {
    const u = i / 6 - 1;
    return {
      x: p.x + u * w * 0.98 * out,
      y: p.y + h * (0.5 - 1.05 * bow(u, 0.7)),
    };
  });
  line(ctx, through(arch), ink, 4.4);
  for (const [i, dx, dy] of [
    [12, 0.42, -0.16],
    [11, 0.4, -0.4],
  ]) {
    const from = arch[i];
    line(
      ctx,
      through([from, { x: from.x + dx * w * out, y: from.y + dy * h }]),
      ink,
      2.8,
    );
  }
}
/** A warm cheek, brushed on. */
function paintBlush(ctx: Ctx, pre: Pre, view: number, side: 1 | -1) {
  const p = at(pre, view, 22.5 * side, -7),
    { blush } = COLORS[pre];
  if (p.facing < 0.2) return;
  const wide = 11 * p.wide;
  // Crackle would rather you didn't see.
  const warm = pre === "fz" ? 1 : 0.45;
  wash(
    ctx,
    p.x,
    p.y,
    wide * 1.25,
    8,
    alpha(blush, 0.5 * warm),
    alpha(blush, 0),
  );
  if (pre === "ck") return;
  for (const i of [-1, 0, 1])
    line(
      ctx,
      through([
        { x: p.x + (i * 0.52 - 0.12) * wide, y: p.y + 3.4 },
        { x: p.x + (i * 0.52 + 0.14) * wide, y: p.y - 3.4 },
      ]),
      alpha(blush, 0.75),
      1.7,
    );
}

type Mouths = Record<
  "smile" | "open" | "o" | "grit" | "flat" | "pout" | "snarl" | "roar",
  MouthShape
>;
/** Heights in painted units: twice the bell's. */
const SHARED = {
  o: { half: 0.42, line: (u) => 3 * bow(u), gape: (u) => 12 * bow(u, 0.5) },
  grit: {
    half: 0.8,
    line: (u) => 3 - 2 * u * u,
    gape: (u) => 8.5 * bow(u, 0.35),
    teeth: true,
  },
  snarl: {
    half: 1.15,
    line: (u) => 6 - 9 * u * u,
    gape: (u) => 14 * bow(u, 0.6),
    teeth: true,
  },
  roar: {
    half: 1.1,
    line: (u) => 8 - 12 * u * u,
    gape: (u) => 21 * bow(u, 0.45),
    teeth: true,
  },
} satisfies Partial<Mouths>;
const MOUTHS: Record<Pre, Mouths> = {
  fz: {
    ...SHARED,
    smile: {
      half: 0.92,
      line: (u) => 1.5 + 3.2 * u * u,
      gape: (u) => 15 * bow(u, 0.62),
    },
    open: {
      half: 1.05,
      line: (u) => 1.5 + 3.2 * u * u,
      gape: (u) => 18 * bow(u, 0.6),
    },
    flat: { half: 0.7, line: (u) => Math.sin(u * 5) * 1.6 },
    pout: { half: 0.66, line: (u) => 2.6 - 7 * u * u },
  },
  ck: {
    ...SHARED,
    // Its painting's: a small line that can't quite be bothered.
    smile: { half: 0.62, line: (u) => Math.sin(u * 7.4) * 1.7 - 1.6 * u * u },
    open: {
      half: 0.86,
      line: (u) => 4 - 5 * u * u,
      gape: (u) => 14 * bow(u, 0.6),
    },
    flat: { half: 0.7, line: (u) => -Math.sin(u * 5) * 1.6 },
    pout: { half: 0.72, line: (u) => 3 - 9 * u * u },
  },
};
export type MouthName = keyof Mouths;
export const MOUTH_NAMES = Object.keys(MOUTHS.fz) as MouthName[];
const MOUTH = { half: 8.6, y: -10 };
/**
 * How far round the bell its middle is, and half its width, by view. In
 * profile it is drawn on the near cheek: the front of it would be a dot.
 */
const SPAN = [
  { from: 0, half: MOUTH.half },
  { from: 0, half: MOUTH.half },
  { from: -14, half: 8 },
];
/** The mouths with one small fang, on its left. */
const FANGED: Record<Pre, MouthName[]> = {
  fz: ["smile", "open"],
  ck: ["open"],
};

export function paintMouth(ctx: Ctx, pre: Pre, view: number, name: MouthName) {
  const m = COLORS[pre],
    shape = MOUTHS[pre][name],
    { from, half } = SPAN[view],
    on = (u: number, up: number) =>
      at(pre, view, from + u * half, MOUTH.y + up / FINE);
  ctx.scale(1 / FINE, 1 / FINE);
  drawMouth(ctx, on, shape, { ...m, fine: 0.95 });
  if (!FANGED[pre].includes(name)) return;
  const [a, tip, b] = [-0.2, 0, 0.2].map((d) =>
    on((0.5 + d) * shape.half, shape.line(0.5 + d) - (d ? 0.6 : 5.6)),
  );
  if (tip.facing < 0.1) return;
  const fang = new Path2D();
  fang.moveTo(a.x, a.y);
  fang.lineTo(tip.x, tip.y);
  fang.lineTo(b.x, b.y);
  fang.closePath();
  ctx.fillStyle = m.tooth;
  ctx.fill(fang);
}
