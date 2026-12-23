// Every piece of a Cragmuff design, painted from its measures. The names are
// the ones boss-cragmuff.ts places.
import type { PieceSpec } from "../kit/atlas";
import { alpha, tone } from "../kit/color";
import {
  dot,
  layer,
  line,
  radial,
  through,
  wash,
  type Ctx,
} from "../kit/brush";
import { paintLock } from "../kit/lock";
import { paintPuff } from "../kit/puff";
import { shadePiece } from "../kit/shade";
import { paintStar } from "../kit/star";
import { faceViewAt, vec, VIEWS, type Vec } from "../kit/view";
import type { CragmuffLookId } from "../../boss-cragmuff-art";
import { paintCoat, type Coat } from "./coat";
import { paintCrest } from "./crest";
import { EXPRESSIONS, MOUTHS, paintEyes, paintMouth } from "./face";
import { paintHead, type HeadShape } from "./head";
import { paintHorn, type Coil, type HornShape } from "./horns";
import { paintLeg, type LegShape } from "./legs";
import { rearing } from "./rear";
import { paintRock } from "./rock";
import { paintBursts, paintSeam, type Burst } from "./shards";
import { paintTuft } from "./tuft";
import type { Materials } from "./palette";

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
  /** What breaks out of the coat in the later chapters. */
  bursts?: Burst[];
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

function paintBody(ctx: Ctx, view: number, d: Measures) {
  const V = VIEWS[view],
    m = d.materials;
  paintCoat(ctx, V, d.coat, m);
  paintChestSeam(ctx, view, d.core, m);
}
/** Its chest is hidden from behind. */
const seamSeen = (view: number) => view <= 2;
/** How far the wool round the seam goes with it when it goes cold. */
const COLD = [46, 48];
/** The light of its core between two locks of its chest, seen from ahead. */
function paintChestSeam(ctx: Ctx, view: number, core: Vec, m: Materials) {
  if (!seamSeen(view)) return;
  const at = VIEWS[view].at(core);
  paintSeam(ctx, at.x, at.y, view === 2 ? 0.6 : 1, m, 1, true);
}
/** The same gone out, with the wool round it, to lay over the lit one. */
function paintColdSeam(ctx: Ctx, view: number, d: Measures, dim: Materials) {
  const at = VIEWS[view].at(d.core);
  layer(ctx, 1, (own) => {
    paintCoat(own, VIEWS[view], d.coat, d.materials);
    paintChestSeam(own, view, d.core, dim);
    own.globalCompositeOperation = "destination-in";
    wash(
      own,
      at.x,
      at.y,
      COLD[0],
      COLD[1],
      "rgba(0,0,0,1)",
      "rgba(0,0,0,0)",
      0,
      0.6,
    );
  });
}

/** Seen from ahead, how much higher the tucked forelegs are held. */
const RAISED = 20;
/** Up on its hind legs: the forelegs tucked, the chest and its core shown. */
function paintRearing(ctx: Ctx, view: number, d: Measures) {
  const V = VIEWS[view],
    m = d.materials,
    tilt = rearing(d.hips.BL);
  // From ahead the forelegs are in front of the chest.
  const before = (hip: Hip) => view === 0 && hip[0] === "F";
  const leg = (hip: Hip) => {
    const fore = hip[0] === "F",
      p = V.at(fore ? tilt.at(d.hips[hip]) : d.hips[hip]);
    ctx.save();
    ctx.translate(p.x, p.y - (before(hip) ? RAISED : 0));
    if (fore) {
      // Reaching forward: across the screen from the side, at us from ahead.
      ctx.rotate(-Math.sin(V.yaw) * 1.05);
      ctx.scale(1, 0.86);
    }
    paintLeg(ctx, view, isFar(d, view, hip), d.leg, m);
    ctx.restore();
    return p;
  };
  const byDepth = [...HIPS].sort(
    (a, b) => V.at(d.hips[a]).z - V.at(d.hips[b]).z,
  );
  byDepth.filter((hip) => !before(hip)).forEach(leg);
  paintCoat(ctx, V, d.coat, m, tilt);
  for (const hip of byDepth.filter(before)) {
    const p = leg(hip);
    for (const side of [-1, 1])
      paintLock(
        ctx,
        {
          at: { x: p.x + side * 5, y: p.y - RAISED - 17 },
          angle: Math.PI / 2 - side * 0.35,
          length: 30,
          width: 25,
          curl: -side * 0.5,
          light: p.x < 0 ? 0.62 : 0.42,
        },
        m.fleece,
        m.shade,
      );
  }
  if (view > 2) return;
  const at = V.at(tilt.at(d.core));
  paintSeam(ctx, at.x, at.y, view === 2 ? 0.6 : 1, m, 1, true);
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
/**
 * Half of the fleece curtain over the core, drawn aside to open. The rig
 * slides both the same way in every view; `turn` (0 from ahead, 1 from the
 * side) brings them in to where the chest really ends.
 */
function paintFlap(ctx: Ctx, side: -1 | 1, turn: number, m: Materials) {
  const narrow = 1 - 0.52 * turn,
    inward = side > 0 ? -2.5 * turn : -2 * turn;
  for (const [x, y, lean, light] of [
    [5, -15, 0.75, 0.66],
    [2, -9, 0.35, 0.56],
    [4, 1, 0.62, 0.46],
  ])
    paintLock(
      ctx,
      {
        at: { x: side * x * narrow + inward, y },
        angle: Math.PI / 2 - side * lean * narrow,
        length: 27,
        width: 17 * narrow,
        curl: -side * 0.75,
        light: light - side * 0.07,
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
  /** Up on its hind legs, for a moment at a time. */
  rearing: 0.78,
  legs: 1.05,
  leg: 1.2,
  head: 1.2,
  face: 1.58,
  horn: 1,
  dim: 0.45,
  loose: 1.25,
  tuft: 1.1,
  core: 1.8,
  glow: 0.8,
  over: 0.8,
  crest: 1.1,
  small: 1.4,
};

/** Ascendant, it is a chapter ahead: the magma shows from the first. */
export function cragmuffPieces(
  d: Measures,
  look: CragmuffLookId = "raid",
): PieceSpec[] {
  const m = d.materials,
    out: PieceSpec[] = [],
    outline = { color: m.line, width: LINE },
    faces = d.faceYaw.map(faceViewAt),
    ascendant = look === "ascendant",
    dim = { ...m, amber: m.dim };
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
    add(`bodyR_${v}`, [-190, -290, 210, 80], QUALITY.rearing, (c) =>
      paintRearing(c, v, d),
    );
    if (d.bursts)
      for (const phase of ascendant ? [1, 2, 3] : [2, 3])
        add(
          `over_${v}_${phase}`,
          [-190, -290, 190, 60],
          QUALITY.over,
          (c) =>
            paintBursts(
              c,
              VIEWS[v],
              d.coat,
              d.bursts!,
              phase + (ascendant ? 1 : 0),
              m,
              phase === 3,
            ),
          false,
        );
    if (seamSeen(v)) {
      const { x, y } = VIEWS[v].at(d.core);
      add(
        `cored_${v}`,
        [x - COLD[0], y - COLD[1], x + COLD[0], y + COLD[1]],
        QUALITY.body,
        (c) => paintColdSeam(c, v, d, dim),
        false,
      );
    }
    // It falls only in the last chapter: there the crystals go dark.
    if (d.bursts)
      add(
        `overd_${v}_3`,
        [-190, -290, 190, 60],
        QUALITY.dim,
        (c) =>
          paintBursts(
            c,
            VIEWS[v],
            d.coat,
            // The seams just go out: the wool below has none.
            d.bursts!.filter((b) => b.crystal),
            3,
            dim,
          ),
        false,
      );
    if (ascendant)
      add(`crest_${v}`, [-90, -140, 90, 20], QUALITY.crest, (c) =>
        paintCrest(c, faces[v], d.head, m),
      );
    if (ascendant)
      add(`crestd_${v}`, [-90, -140, 90, 20], QUALITY.dim, (c) =>
        paintCrest(c, faces[v], d.head, dim),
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
    add(`tuft_${v}`, [-90, -90, 90, 80], QUALITY.tuft, (c) =>
      paintTuft(c, faces[v], m, d.tuft),
    );
    // Furious, it stands up with the hackles.
    add(`tuft_${v}_3`, [-90, -110, 90, 80], QUALITY.tuft, (c) =>
      paintTuft(c, faces[v], m, d.tuft, true),
    );
    if (v > 1)
      add(`tail_${v}`, [-60, -50, 60, 70], QUALITY.loose, (c) =>
        paintTail(c, v, d),
      );
    for (const phase of [1, 2, 3] as const)
      for (const part of ["back", "front"] as const) {
        const coils = d.coils[v][part];
        if (!coils.length) continue;
        const name = part === "back" ? "hornsB" : "hornsF";
        const horns = (lit: Materials, cracked: 0 | 1 | 2) => (c: Ctx) => {
          for (const coil of coils)
            paintHorn(c, coil, d.horn, lit, d.grow[phase - 1], cracked);
        };
        // The far horn, behind the head and the near one.
        const under =
          part === "back"
            ? [
                `head_${v}`,
                ...(d.coils[v].front.length ? [`hornsF_${v}_${phase}`] : []),
              ]
            : undefined;
        const box: PieceSpec["box"] = [-200, -190, 200, 170];
        add(
          `${name}_${v}_${phase}`,
          box,
          QUALITY.horn,
          horns(m, (phase - 1) as 0 | 1 | 2),
          true,
          under,
        );
        // Its light gone out: laid over the lit one as it fades.
        add(
          `${name}d_${v}_${phase}`,
          box,
          QUALITY.dim,
          horns(dim, 0),
          true,
          under,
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
      paintFlap(c, -1, Math.sin(VIEWS[v].yaw), m),
    );
    add(`flap_${v}_R`, [-50, -50, 50, 50], QUALITY.loose, (c) =>
      paintFlap(c, 1, Math.sin(VIEWS[v].yaw), m),
    );
  }
  add("gem_open", [-24, -26, 24, 26], QUALITY.core, (c) => paintCore(c, m));
  for (const glow of ["amber", "hot"] as const)
    add(
      `glow_${glow}`,
      [-34, -34, 34, 34],
      QUALITY.glow,
      (c) => paintGlow(c, m.glow[glow]),
      false,
    );
  add(
    "steam",
    [-20, -20, 20, 20],
    QUALITY.glow,
    (c) => paintPuff(c, ...m.steam),
    false,
  );
  add(
    "ember",
    [-7, -7, 7, 7],
    QUALITY.small,
    (c) => {
      wash(c, 0, 0, 6, 6, alpha(m.ember[1], 0.7), alpha(m.ember[1], 0));
      dot(c, 0, 0, 1.7, 1.7, m.ember[2]);
    },
    false,
  );
  for (const n of [0, 1, 2, 3])
    add(`rock_${n}`, [-20, -20, 20, 20], QUALITY.small, (c) =>
      paintRock(c, n, m),
    );
  add("star", [-15, -15, 15, 15], QUALITY.small, (c) => paintStar(c, m.star));
  out.push(shadePiece("#030a18"));
  return out;
}
