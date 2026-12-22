// Every piece of a Cragmuff design, painted from its measures. The names are
// the ones boss-cragmuff.ts places.
import type { PieceSpec } from "../kit/atlas";
import { tone } from "../kit/color";
import {
  blob,
  line,
  linear,
  radial,
  through,
  wash,
  type Ctx,
} from "../kit/brush";
import { paintCrystal } from "../kit/crystal";
import { paintLock } from "../kit/lock";
import { faceViewAt, vec, VIEWS, type Vec } from "../kit/view";
import { paintCoat, type Coat } from "./coat";
import { EXPRESSIONS, MOUTHS, paintEyes, paintMouth } from "./face";
import { paintHead, type HeadShape } from "./head";
import { paintHorn, type Coil, type HornShape } from "./horns";
import { paintLeg, type LegShape } from "./legs";
import { paintTuft } from "./tuft";
import type { Materials } from "./palette";

/** A crystal on the back: its root, which way it leans, its size. */
export interface Shard {
  root: Vec;
  grows: Vec;
  length: number;
  width: number;
}
/** What makes one design: its proportions. */
export interface Measures {
  materials: Materials;
  coat: Coat;
  head: HeadShape;
  /** The head turns a little further to us than the body. */
  faceYaw: number[];
  horn: HornShape;
  /** Per view: the horns behind the head and those in front of it. */
  coils: { back: Coil[]; front: Coil[] }[];
  /** The horns' size in each chapter. */
  grow: [number, number, number];
  leg: LegShape;
  hips: Record<"FL" | "FR" | "BL" | "BR", Vec>;
  core: Vec;
  tuft: number;
  /** Locks round the tail's root. */
  tail: number;
  /** Crystals along the back, growing out through the wool. */
  ridge?: Shard[];
}

const LINE = 2.3;
type Hip = keyof Measures["hips"];
const HIPS: Hip[] = ["FL", "FR", "BL", "BR"];

/** A leg on the far side of the body is in its shade. */
export const isFar = (d: Measures, view: number, hip: Hip) =>
  view === 0
    ? hip[0] === "B"
    : view === 4
      ? hip[0] === "F"
      : VIEWS[view].at(d.hips[hip]).z < VIEWS[view].at(d.coat.center).z;

function paintStanding(ctx: Ctx, view: number, d: Measures) {
  HIPS.map((hip) => ({ hip, p: VIEWS[view].at(d.hips[hip]) }))
    .sort((a, b) => a.p.z - b.p.z)
    .forEach(({ hip, p }) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      paintLeg(ctx, view, isFar(d, view, hip), d.leg, d.materials);
      ctx.restore();
    });
}

/** Closed: a crescent of light where two locks part over the core. */
function paintSeam(
  ctx: Ctx,
  x: number,
  y: number,
  narrow: number,
  m: Materials,
) {
  wash(
    ctx,
    x,
    y,
    24 * narrow,
    27,
    tone(m.amber, 0.72, 0.55),
    tone(m.amber, 0.72, 0),
  );
  const cut = blob([
    { x: x - 2 * narrow, y: y - 19 },
    { x: x + 8 * narrow, y: y - 7 },
    { x: x + 6 * narrow, y: y + 8 },
    { x: x - 8 * narrow, y: y + 18 },
    { x: x + 0.5 * narrow, y: y + 7 },
    { x: x + 2 * narrow, y: y - 6 },
  ]);
  ctx.fillStyle = linear(ctx, { x, y: y - 17 }, { x, y: y + 17 }, [
    [0, tone(m.amber, 0.72)],
    [0.5, tone(m.amber, 1)],
    [1, tone(m.amber, 0.62)],
  ]);
  ctx.fill(cut);
  line(ctx, cut, tone(m.amber, 0.14, 0.9), 1.6);
}
/** Open: the amber heart itself, cut in facets. */
function paintCore(ctx: Ctx, m: Materials) {
  const ring = (r: number, turn = 0) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 + turn;
      return { x: Math.cos(a) * r, y: Math.sin(a) * r * 1.14 };
    });
  const rim = ring(15.5, Math.PI / 8),
    table = ring(8, Math.PI / 8);
  rim.forEach((p, i) => {
    const j = (i + 1) % 8,
      facet = new Path2D();
    facet.moveTo(p.x, p.y);
    facet.lineTo(rim[j].x, rim[j].y);
    facet.lineTo(table[j].x, table[j].y);
    facet.lineTo(table[i].x, table[i].y);
    facet.closePath();
    const lit = -(p.x + rim[j].x) * 0.018 - (p.y + rim[j].y) * 0.02;
    ctx.fillStyle = tone(m.amber, 0.6 + lit * 0.4);
    ctx.fill(facet);
    line(ctx, facet, tone(m.amber, 0.95, 0.6), 0.7);
  });
  const top = new Path2D();
  table.forEach((p, i) => (i ? top.lineTo(p.x, p.y) : top.moveTo(p.x, p.y)));
  top.closePath();
  ctx.fillStyle = radial(ctx, { x: 0, y: 0 }, 10, [
    [0, "#fffdf0"],
    [0.5, tone(m.amber, 0.98)],
    [1, tone(m.amber, 0.78)],
  ]);
  ctx.fill(top);
  line(
    ctx,
    through([
      { x: -9, y: -9 },
      { x: -5, y: -12 },
    ]),
    "#ffffff",
    2,
  );
}

function paintRidge(ctx: Ctx, view: number, d: Measures) {
  const V = VIEWS[view],
    m = d.materials;
  (d.ridge ?? [])
    .map((s) => ({ s, at: V.at(s.root), way: V.turn(s.grows) }))
    .sort((a, b) => a.at.z - b.at.z)
    .forEach(({ s, at, way }) => {
      const angle = Math.atan2(-way.y, way.x),
        wool = d.coat.wool?.(s.root) ?? m.fleece;
      paintCrystal(
        ctx,
        { root: at, angle, length: s.length, width: s.width },
        m.amber,
        m.line,
      );
      if (view >= 2)
        for (const side of [-1, 1])
          paintLock(
            ctx,
            {
              at: { x: at.x + side * s.width * 0.1, y: at.y - 9 },
              angle: Math.PI / 2 + side * -0.75,
              length: s.width * 1.25,
              width: s.width * 0.95,
              curl: side * -0.6,
              light: 0.62 - side * 0.06,
            },
            wool,
            m.shade,
          );
    });
}

function paintBody(ctx: Ctx, view: number, d: Measures) {
  const V = VIEWS[view],
    m = d.materials;
  // The wool closes over the crystals' roots: from behind, a collar of it.
  if (view < 2) paintRidge(ctx, view, d);
  paintCoat(ctx, V, d.coat, m);
  if (view >= 2) paintRidge(ctx, view, d);
  if (view > 2) return;
  const at = V.at(d.core);
  paintSeam(ctx, at.x, at.y, view === 2 ? 0.6 : 1, m);
}

/** A round woolly tail: a small coat of its own. (0, 0) is its middle. */
const paintTail = (ctx: Ctx, view: number, d: Measures) =>
  paintCoat(
    ctx,
    VIEWS[view],
    {
      center: vec(0, 0, 0),
      size: vec(d.tail * 0.5, d.tail * 0.46, d.tail * 0.5),
      lock: d.tail * 0.74,
      rows: 5,
      sweep: 0.1,
      seed: 5,
    },
    d.materials,
  );
/** Half of the fleece curtain over the core; it slides aside to open. */
function paintFlap(ctx: Ctx, side: -1 | 1, m: Materials) {
  for (const [y, light] of [
    [4, 0.5],
    [-12, 0.62],
  ])
    paintLock(
      ctx,
      {
        at: { x: side * 3, y: y - 6 },
        angle: Math.PI / 2 - side * 0.5,
        length: 25,
        width: 19,
        curl: -side * 0.7,
        light: light - side * 0.06,
      },
      m.fleece,
      m.shade,
    );
}

function paintGlow(ctx: Ctx, stops: [number, string][]) {
  ctx.fillStyle = radial(ctx, { x: 0, y: 0 }, 32, stops);
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();
}

/** Page pixels per unit: what the biggest phone screen shows, no more. */
const QUALITY = {
  body: 0.85,
  legs: 1.05,
  leg: 1.2,
  head: 1.2,
  face: 1.7,
  horn: 1,
  hornDim: 0.45,
  loose: 1.25,
  core: 1.8,
  glow: 0.8,
};

export function cragmuffPieces(d: Measures): PieceSpec[] {
  const m = d.materials,
    out: PieceSpec[] = [],
    outline = { color: m.line, width: LINE },
    faces = d.faceYaw.map(faceViewAt);
  const add = (
    name: string,
    box: PieceSpec["box"],
    q: number,
    paint: PieceSpec["paint"],
    lined = true,
    under?: PieceSpec["under"],
  ) =>
    out.push({
      name,
      box,
      q,
      paint,
      under,
      outline: lined ? outline : undefined,
    });
  const views = [0, 1, 2, 3, 4];
  for (const v of views) {
    add(`body_${v}`, [-190, -260, 190, 60], QUALITY.body, (c) =>
      paintBody(c, v, d),
    );
    add(
      `legs4_${v}`,
      [-170, -110, 170, 80],
      QUALITY.legs,
      (c) => paintStanding(c, v, d),
      true,
      [`body_${v}`],
    );
    for (const far of [0, 1])
      add(
        `leg_${v}_${far}`,
        [-40, -30, 40, d.leg.length + 12],
        QUALITY.leg,
        (c) => paintLeg(c, v, far === 1, d.leg, m),
      );
    add(`head_${v}`, [-130, -110, 130, 110], QUALITY.head, (c) =>
      paintHead(c, faces[v], d.head, m),
    );
    add(`tuft_${v}`, [-90, -90, 90, 80], QUALITY.loose, (c) =>
      paintTuft(c, faces[v], m, d.tuft),
    );
    if (v > 1)
      add(`tail_${v}`, [-60, -50, 60, 70], QUALITY.loose, (c) =>
        paintTail(c, v, d),
      );
    for (const phase of [1, 2, 3])
      for (const part of ["back", "front"] as const) {
        const coils = d.coils[v][part];
        if (!coils.length) continue;
        add(
          `horns${part === "back" ? "B" : "F"}_${v}_${phase}`,
          [-200, -190, 200, 170],
          QUALITY.horn,
          (c) => {
            for (const coil of coils)
              paintHorn(c, coil, d.horn, m, d.grow[phase - 1]);
          },
          true,
          // The far horn, behind the head and the near one.
          part === "back"
            ? [
                `head_${v}`,
                ...(d.coils[v].front.length ? [`hornsF_${v}_${phase}`] : []),
              ]
            : undefined,
        );
      }
  }
  for (const v of [0, 1, 2]) {
    for (const e of EXPRESSIONS)
      add(
        `eyes_${v}_${e}`,
        [-90, -60, 90, 60],
        QUALITY.face,
        (c) => paintEyes(c, faces[v], d.head, e, m),
        false,
      );
    for (const mouth of MOUTHS)
      add(
        `mouth_${v}_${mouth}`,
        [-80, -30, 90, 70],
        QUALITY.face,
        (c) => paintMouth(c, faces[v], d.head, mouth, m),
        false,
      );
    add(`flap_${v}_L`, [-50, -50, 50, 50], QUALITY.loose, (c) =>
      paintFlap(c, -1, m),
    );
    add(`flap_${v}_R`, [-50, -50, 50, 50], QUALITY.loose, (c) =>
      paintFlap(c, 1, m),
    );
  }
  add("gem_open", [-24, -26, 24, 26], QUALITY.core, (c) => paintCore(c, m));
  add(
    "glow_amber",
    [-34, -34, 34, 34],
    QUALITY.glow,
    (c) =>
      paintGlow(c, [
        [0, "rgba(255,226,140,1)"],
        [0.3, "rgba(255,160,50,0.6)"],
        [1, "rgba(255,100,20,0)"],
      ]),
    false,
  );
  add(
    "glow_hot",
    [-34, -34, 34, 34],
    QUALITY.glow,
    (c) =>
      paintGlow(c, [
        [0, "rgba(255,255,235,1)"],
        [0.25, "rgba(255,220,120,0.75)"],
        [1, "rgba(255,140,30,0)"],
      ]),
    false,
  );
  return out;
}
