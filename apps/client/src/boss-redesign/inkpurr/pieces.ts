// Every piece of an Inkpurr design, painted from its measures. The names are
// the ones boss-inkpurr.ts places.
import type { InkPaw, InkSide } from "./skeleton";
import type { PieceSpec } from "../kit/atlas";
import { alpha, tone } from "../kit/color";
import {
  dot,
  inside,
  line,
  radial,
  wash,
  type Ctx,
  type Stops,
} from "../kit/brush";
import { outlineOf, rim, underside, type Mass } from "../kit/mass";
import { VIEWS, vec, type Pt, type Vec } from "../kit/view";
import {
  EXPRESSIONS,
  MOUTHS,
  paintEyes,
  paintMouth,
  type FaceShape,
} from "./face";
import {
  boundsOf,
  current,
  drip,
  gloss,
  lightEdges,
  pour,
  swirl,
  type Bounds,
} from "./liquid";
import {
  ARMS,
  PAW,
  armCurve,
  paintArm,
  paintEar,
  paintTail,
  paintWisp,
  type Curve,
  type TailShape,
} from "./limbs";
import { crescent } from "./moon";
import type { Materials } from "./palette";

export interface EarShape {
  root: Vec;
  /** From its root. */
  tip: Vec;
  half: number;
}
/** What makes one design: its proportions. */
export interface Measures {
  materials: Materials;
  body: Mass[];
  face: FaceShape;
  shoulder: Vec;
  tail: TailShape;
  /** Its left ear; the right one mirrors it. */
  ear: EarShape;
  /** Drips under it per chapter: over which spot of the floor, and how long. */
  drips: [phase: number, over: Vec, length: number][];
  /** Loose ink rising off its back: each a curve from a spot on the body. */
  wisps?: { root: Vec; curve: Curve; width: number }[];
  /** Painted over the plain ink of the body. */
  depths?(ctx: Ctx, view: number, b: Bounds, m: Materials): void;
}

const LINE = 2.2;
const SIDES: InkSide[] = ["L", "R"];

export const mirrorX = (p: Vec): Vec => vec(-p.x, p.y, p.z);
/** An ear's tip on screen from its root. */
export function earTip(d: Measures, view: number, side: InkSide): Pt {
  const at = side === "L" ? (p: Vec) => p : mirrorX,
    p = VIEWS[view].at(at(d.ear.tip));
  return { x: p.x, y: p.y };
}

/** The currents that turn in the belly and stream back along the flank. */
function paintCurrents(ctx: Ctx, view: number, b: Bounds, m: Materials) {
  const w = (b.x1 - b.x0) / 2,
    h = (b.y1 - b.y0) / 2,
    c = { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 },
    // The eye of the swirl goes round with the body.
    eye = {
      x: c.x + Math.sin(VIEWS[view].yaw) * w * 0.12,
      y: c.y + h * 0.42,
    };
  wash(
    ctx,
    eye.x,
    b.y1 - h * 0.2,
    w * 0.9,
    h * 0.5,
    alpha(m.deepGlow, 0.62),
    alpha(m.deepGlow, 0),
  );
  wash(
    ctx,
    eye.x + w * 0.06,
    eye.y - h * 0.02,
    w * 0.42,
    h * 0.2,
    alpha(m.dark, 0.6),
    alpha(m.dark, 0),
  );
  current(ctx, swirl(eye, w * 0.84, h * 0.5, 3, -2.9, 0.78), 13, m);
  current(ctx, swirl(eye, w * 0.62, h * 0.33, 0.35, 2.9, 0.6), 10, m);
  current(ctx, swirl(eye, w * 0.4, h * 0.2, 3.5, -3.6, 0.5), 6, m, 0.9);
  // Along the flanks, thin and close to the edge.
  current(ctx, swirl(c, w * 0.9, h * 0.88, 3.5, -0.9, 0.97), 5, m, 0.8);
  current(ctx, swirl(c, w * 0.88, h * 0.84, 0.1, 0.8, 0.97), 5, m, 0.75);
}
/** From behind there is no face: the back carries its own currents. */
function paintBackCurrents(ctx: Ctx, b: Bounds, m: Materials) {
  const w = (b.x1 - b.x0) / 2,
    h = (b.y1 - b.y0) / 2,
    back = { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 - h * 0.08 };
  current(ctx, swirl(back, w * 0.62, h * 0.46, 3.4, 2.6, 0.62), 12, m, 0.95);
  current(ctx, swirl(back, w * 0.38, h * 0.28, 0.3, -3.2, 0.5), 8, m, 0.85);
}
function paintBody(ctx: Ctx, view: number, d: Measures) {
  const m = d.materials,
    V = VIEWS[view],
    edge = rim(d.body, V),
    shape = outlineOf(d.body, V),
    b = boundsOf(edge),
    head = V.at(d.body[0].at),
    r = d.body[0].size.x;
  for (const { root, curve, width } of d.wisps ?? [])
    paintWisp(ctx, V, root, curve, width, m);
  pour(ctx, shape, b, m);
  inside(ctx, shape, () => {
    // The head catches the night sky, and its chin shades the belly.
    wash(
      ctx,
      head.x - r * 0.25,
      head.y - r * 0.42,
      r * 0.8,
      r * 0.56,
      tone(m.ink, 0.8, 0.75),
      tone(m.ink, 0.8, 0),
    );
    d.depths?.(ctx, view, b, m);
    paintCurrents(ctx, view, b, m);
    if (view > 2 && !d.depths) paintBackCurrents(ctx, b, m);
  });
  lightEdges(ctx, shape, b, m, 2.7);
  // Inside the body: a light past its edge would be outlined with it.
  inside(ctx, shape, () => {
    // From the front and behind, its ears stand where this one would fall.
    if (view === 1 || view === 2)
      gloss(
        ctx,
        { x: head.x - r * 0.5, y: head.y - r * 0.56 },
        15,
        5.6,
        -0.6,
        m,
      );
    // A small one low on the lantern's side.
    const side = edge[Math.round(edge.length * 0.05)];
    gloss(ctx, { x: side.x - 9, y: side.y }, 7, 3, 1.75, m);
  });
}
/** The night deepening in it as the fight goes on. */
function paintDeep(ctx: Ctx, view: number, d: Measures) {
  const V = VIEWS[view],
    b = boundsOf(rim(d.body, V, -3));
  inside(ctx, outlineOf(d.body, V, -3), () =>
    wash(
      ctx,
      (b.x0 + b.x1) / 2,
      b.y1 - 14,
      (b.x1 - b.x0) * 0.62,
      (b.y1 - b.y0) * 0.55,
      alpha(d.materials.dark, 0.85),
      alpha(d.materials.dark, 0),
    ),
  );
}
function paintDrips(ctx: Ctx, view: number, phase: number, d: Measures) {
  for (const { at, length } of dripsIn(view, phase, d))
    drip(ctx, at, length, 4 + length * 0.05, d.materials);
}
/** Where each drip leaves the belly in a view. */
function dripsIn(view: number, phase: number, d: Measures) {
  const edge = rim(d.body, VIEWS[view]);
  return d.drips
    .filter(([from]) => from <= phase)
    .map(([, over, length]) => {
      const p = underside(edge, VIEWS[view].at(over).x);
      return { at: { x: p.x, y: p.y - 3 }, length };
    });
}
/** Beads falling to the puddle, one frame of a loop; its height is stretched to the gap. */
function paintFalling(
  ctx: Ctx,
  count: number,
  frame: number,
  frames: number,
  m: Materials,
) {
  for (let i = 0; i < count; i++) {
    const t = (frame / frames + i * 0.41) % 1,
      x = ((i * 37) % 70) - 34,
      r = 3.1 * Math.min(1, (1 - t) * 4, 0.4 + t * 4);
    dot(ctx, x, 30 * t * t, r, r * 1.35, tone(m.ink, 0.6));
    dot(ctx, x - r * 0.3, 30 * t * t - r * 0.4, r * 0.34, r * 0.34, m.gloss);
  }
}
function paintPuddle(ctx: Ctx, m: Materials) {
  const pool = new Path2D();
  const lobes = 22;
  for (let i = 0; i <= 88; i++) {
    const a = (i / 88) * Math.PI * 2,
      k =
        1 +
        0.05 * Math.sin(a * 3 + 1) +
        0.045 * Math.sin(a * 5 + 0.4) +
        0.02 * Math.sin(a * lobes * 0.5),
      p = { x: Math.cos(a) * 56 * k, y: Math.sin(a) * 17 * k };
    if (i) pool.lineTo(p.x, p.y);
    else pool.moveTo(p.x, p.y);
  }
  pool.closePath();
  const b = { x0: -56, y0: -17, x1: 56, y1: 17 };
  ctx.fillStyle = radial(ctx, { x: 0, y: 0 }, 58, [
    [0, tone(m.ink, 0.02)],
    [0.55, tone(m.ink, 0.12)],
    [1, tone(m.ink, 0.4)],
  ]);
  ctx.fill(pool);
  inside(ctx, pool, () => {
    ctx.lineCap = "round";
    for (const [k, from, sweep, strong] of [
      [0.82, 0.3, 2.3, 0.85],
      [0.82, 3.6, 1.9, 0.6],
      [0.58, 5.2, 2.6, 0.75],
      [0.58, 2.1, 1.7, 0.5],
      [0.34, 0.2, 4.4, 0.7],
    ]) {
      ctx.beginPath();
      ctx.ellipse(0, 1, 60 * k, 17.5 * k, 0, from, from + sweep);
      ctx.strokeStyle = alpha(m.flow, strong);
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0.2, 60 * k, 17.5 * k, 0, from + 0.2, from + sweep * 0.6);
      ctx.strokeStyle = alpha(m.bright, strong * 0.8);
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  });
  lightEdges(ctx, pool, b, m, 1.3);
}
/** The real one's shadow in lantern light: itself, laid along the floor (+x). */
function paintCastShadow(ctx: Ctx, d: Measures) {
  ctx.save();
  ctx.rotate(Math.PI / 2);
  ctx.translate(0, -58);
  ctx.fillStyle = d.materials.dark;
  ctx.fill(outlineOf(d.body, VIEWS[0]));
  for (const side of SIDES) {
    const root = VIEWS[0].at(side === "L" ? d.ear.root : mirrorX(d.ear.root)),
      tip = earTip(d, 0, side);
    ctx.beginPath();
    ctx.moveTo(root.x - d.ear.half, root.y + 10);
    ctx.lineTo(root.x + tip.x, root.y + tip.y);
    ctx.lineTo(root.x + d.ear.half, root.y + 10);
    ctx.fill();
  }
  ctx.restore();
}
/** Its heart: the ink parts round a lens of moonlight. */
function paintCore(ctx: Ctx, open: number, m: Materials) {
  const lens = new Path2D();
  lens.ellipse(0, 0, 19, 4 + 15 * open, 0, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, { x: 0, y: 0 }, 21, [
    [0, "#fffdf0"],
    [0.4, tone(m.gold, 0.92)],
    [0.8, tone(m.gold, 0.45)],
    [1, tone(m.ink, 0.3)],
  ]);
  ctx.fill(lens);
  line(ctx, lens, m.dark, 3.4);
  line(ctx, lens, alpha(m.bright, 0.95), 1.5);
}
function paintGlow(ctx: Ctx, stops: Stops) {
  ctx.fillStyle = radial(ctx, { x: 0, y: 0 }, 32, stops);
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();
}

/** Page pixels per unit: what the biggest phone screen shows, no more. */
const QUALITY = {
  body: 1.12,
  soft: 0.45,
  face: 1.55,
  arm: 0.95,
  tail: 1,
  ear: 1.3,
  drip: 1.3,
  puddle: 1.1,
  core: 1.5,
  glow: 0.75,
};
const FALLING = { frames: 6, counts: [2, 3, 5] };

export function inkpurrPieces(d: Measures): PieceSpec[] {
  const m = d.materials,
    out: PieceSpec[] = [],
    outline = { color: m.line, width: LINE };
  const add = (
    name: string,
    box: PieceSpec["box"],
    q: number,
    paint: PieceSpec["paint"],
    lined = true,
    joint: Pick<PieceSpec, "fades" | "keep" | "hangs"> = {},
  ) =>
    out.push({
      name,
      box,
      q,
      paint,
      ...joint,
      outline: lined ? outline : undefined,
    });
  for (const v of [0, 1, 2, 3, 4]) {
    const V = VIEWS[v];
    add(`body_${v}`, [-150, -170, 150, 120], QUALITY.body, (c) =>
      paintBody(c, v, d),
    );
    add(
      `deep_${v}`,
      [-150, -170, 150, 120],
      QUALITY.soft,
      (c) => paintDeep(c, v, d),
      false,
    );
    add(
      `tail_${v}`,
      [-220, -240, 220, 130],
      QUALITY.tail,
      (c) => paintTail(c, V, d.tail, m),
      true,
      // From behind it grows out of the back; else the body hides its root.
      v < 3
        ? { hangs: { behind: `body_${v}`, at: V.at(d.tail.root) } }
        : { fades: [{ x: 0, y: 0, r: d.tail.thick[0] * 1.7 }] },
    );
    for (const side of SIDES) {
      add(
        `ear_${v}_${side}`,
        [-80, -110, 80, 40],
        QUALITY.ear,
        (c) =>
          paintEar(c, earTip(d, v, side), d.ear.half, innerEar(v, side), m),
        true,
        { fades: earFades(d.ear.half) },
      );
      // Front and back: the right paw is the left one mirrored.
      if ((v === 0 || v === 4) && side === "R") continue;
      for (const pose of Object.keys(ARMS) as InkPaw[])
        ARMS[pose].forEach((_, state) => {
          const curve = armCurve(pose, side, state),
            paw = V.at(curve[3]);
          add(
            `arm_${v}_${side}_${pose}_${state}`,
            [-140, -130, 140, 130],
            QUALITY.arm,
            (c) => paintArm(c, V, curve, m),
            true,
            // It grows out of the flank; the paw itself stays whole.
            {
              fades: [
                { x: 0, y: 0, r: Math.hypot(paw.x, paw.y) < 26 ? 48 : 27 },
              ],
              keep: { x: paw.x, y: paw.y, r: PAW + LINE + 1 },
            },
          );
        });
    }
    for (const phase of [1, 2, 3])
      add(
        `hangs_${v}_${phase}`,
        [-150, -40, 150, 150],
        QUALITY.drip,
        (c) => paintDrips(c, v, phase, d),
        true,
        {
          fades: dripsIn(v, phase, d).flatMap(({ at }) =>
            [-6, 6].map((dx) => ({ x: at.x + dx, y: at.y - 5, r: 14 })),
          ),
        },
      );
  }
  for (const v of [0, 1, 2]) {
    for (const e of EXPRESSIONS)
      add(
        `eyes_${v}_${e}`,
        [-110, -110, 110, 70],
        QUALITY.face,
        (c) => paintEyes(c, d.face, v, e, m),
        false,
      );
    for (const mouth of MOUTHS)
      add(
        `mouth_${v}_${mouth}`,
        [-80, -50, 100, 70],
        QUALITY.face,
        (c) => paintMouth(c, d.face, v, mouth, m),
        false,
      );
  }
  add(
    "moonHot",
    [-34, -48, 38, 14],
    QUALITY.core,
    (c) => {
      c.fillStyle = "rgba(255,190,80,0.3)";
      c.fill(crescent());
    },
    false,
  );
  [0.3, 0.65, 1].forEach((open, i) =>
    add(
      `core_${i}`,
      [-26, -28, 26, 28],
      QUALITY.core,
      (c) => paintCore(c, open, m),
      false,
    ),
  );
  for (const n of FALLING.counts)
    for (let f = 0; f < FALLING.frames; f++)
      add(
        `drips_${n}_${f}`,
        [-50, -14, 50, 46],
        QUALITY.drip,
        (c) => paintFalling(c, n, f, FALLING.frames, m),
        false,
      );
  add("puddle", [-74, -28, 74, 28], QUALITY.puddle, (c) => paintPuddle(c, m));
  add(
    "castShadow",
    [-40, -110, 240, 110],
    0.6,
    (c) => paintCastShadow(c, d),
    false,
  );
  add(
    "glow_gold",
    [-34, -34, 34, 34],
    QUALITY.glow,
    (c) =>
      paintGlow(c, [
        [0, "rgba(255,250,220,1)"],
        [0.28, "rgba(255,214,91,0.7)"],
        [1, "rgba(255,170,40,0)"],
      ]),
    false,
  );
  add(
    "glow_amber",
    [-34, -34, 34, 34],
    QUALITY.glow,
    (c) =>
      paintGlow(c, [
        [0, "rgba(255,226,140,1)"],
        [0.3, "rgba(255,160,40,0.6)"],
        [1, "rgba(255,110,20,0)"],
      ]),
    false,
  );
  return out;
}
/** An ear grows out of the head all along its root. */
const earFades = (half: number) =>
  [-1, -0.5, 0, 0.5, 1].map((u) => ({ x: u * half, y: 13, r: 17 }));
/** How much of an ear's lining a view shows. */
const innerEar = (view: number, side: InkSide) =>
  [1, side === "R" ? 0.95 : 0.7, side === "R" ? 0.62 : 0, 0, 0][view];
