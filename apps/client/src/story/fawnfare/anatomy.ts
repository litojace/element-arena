// Fawnfare's body, neck and head: their drawing in each view and each stage
// the story uses, and the order the parts lie in. Its legs are bones of their
// own (limb-art.ts) on the skeleton every view shares (body-plan.ts); its
// dressing (dress.ts, option C "Chime") gives its palette, ears, the fork,
// the ruff of leaves, spots and tail. The head and the face are the design
// the owner approved on 18 Dec 2026; the body, the neck and the legs were
// drawn again on 2 Jan 2027, over a jointed model ("vẽ lại nai con trong
// truyện để fix posture và cử chỉ hành động dáng vẻ").
//
// The art box is the champions' (creature-design.ts): 200 units wide, the
// creature centred on x = 100, its hooves on the ground at y = 169. Side
// views are drawn facing left; the right view is the left one mirrored.
//
// Every part is drawn where it is at rest, and placement.ts moves it. Each
// view lists its parts from far to near (CLAUDE.md, "Layer each piece by
// where it really is in each view").
import { CHAMPION_OUTLINE } from "../../art-outline";
import { GROUND_Y, SIDE_MIDDLE } from "./body-plan";
import {
  browIn,
  eyeIn,
  FACES,
  mouthIn,
  profileMouthIn,
  type Expression,
} from "./face";
import {
  bare,
  ell,
  gradients,
  highlight,
  line,
  n,
  path,
  type FawnPalette,
  type Fills,
  type Layer,
} from "./kit";
import { legPart, type LegName } from "./legs";

export type View = "down" | "left" | "up";
/** Newborn (the finale) and after "DO!" (the Plaza follower). */
export type Stage = "newborn" | "tuned";

/** A growth stage's proportions, in art units. */
export interface Geometry {
  /** How much higher it stands than a newborn. */
  taller: number;
  /** Body: half height, half width from the front, half length from the side. */
  B: number;
  Bf: number;
  Bx: number;
  /** Head half width and half height, and its middle's height in the box. */
  hrx: number;
  hry: number;
  hy: number;
  /** Eye size against a champion's (1 = a champion's eye on this head). */
  eyeS: number;
}
export const STAGES: Record<Stage, Geometry> = {
  // A champion's head is about 48 units across the face at battle size
  // (creature-design.ts, head rx 41 at the face scale 1.17): the newborn's
  // is near it, so it stands as tall as a champion.
  newborn: {
    taller: 0,
    B: 13.5,
    Bf: 22,
    Bx: 33,
    hrx: 41,
    hry: 35,
    hy: 76,
    eyeS: 1.04,
  },
  tuned: {
    taller: 3,
    B: 13.5,
    Bf: 22,
    Bx: 33.5,
    hrx: 40,
    hry: 34,
    hy: 71,
    eyeS: 1,
  },
};
export const HOOF_Y = GROUND_Y;
/** The body's middle over the ground, a newborn's. */
const BODY_HEIGHT = 41;
/** How far before the body's middle its head is carried, seen from the side:
 *  its weight over the forelegs, its muzzle before them. */
const HEAD_FORWARD = 22;

/** Everything an option's dressing needs to place itself. */
export interface Ctx {
  p: FawnPalette;
  f: Fills;
  g: Geometry;
  stage: Stage;
  view: View;
  /** Body centre y; head centre x and y; the side view's body centre x. */
  cy: number;
  hx: number;
  hy: number;
  cx: number;
  /** Head scale against the newborn's (x and y). */
  u: number;
  v: number;
}

/** One design option's dressing of the shared body. */
export interface Dress {
  palette: FawnPalette;
  /** An ear from its root (x, y), pointing at angle `a` (deg). */
  ear(
    c: Ctx,
    x: number,
    y: number,
    a: number,
    len: number,
    side: "near" | "far" | "back",
  ): string;
  /** The fork, from its root in the middle of the brow. */
  antler(c: Ctx, x: number, y: number): string;
  /** A mark on the face (the tuning fork), in the head's layer. */
  faceMark(c: Ctx): string;
  coat(c: Ctx): string;
  spots(c: Ctx): string;
  tail(c: Ctx): string;
}

/**
 * The neck from the side, from its root in the shoulders up to the head: wide
 * at the chest, slim under the jaw, its root round, so it stays in the
 * shoulders however far it turns. `less` draws it that much
 * narrower, for its color over the body (`neckColor`).
 */
function neckShape(
  root: [number, number],
  top: [number, number],
  less: number,
) {
  const dx = top[0] - root[0],
    dy = top[1] - root[1],
    long = Math.hypot(dx, dy);
  const ux = dx / long,
    uy = dy / long;
  // (along the neck from its root, across it toward the nape)
  const P = (along: number, across: number) => {
    const w = across - Math.sign(across) * less;
    return `${n(root[0] + ux * along - uy * w)} ${n(root[1] + uy * along + ux * w)}`;
  };
  return (
    `M${P(-4, -7)}C${P(1, -11)} ${P(long * 0.45, -9)} ${P(long, -8.6)}` +
    `L${P(long, 8.4)}` +
    `C${P(long * 0.55, 8.4)} ${P(9, 10.5)} ${P(0, 14)}` +
    `Q${P(-7, 4)} ${P(-4, -7)}Z`
  );
}

/**
 * The body from the side, facing left, as one shape: a deep chest between
 * the forelegs, the back, a rounded croup, the haunch flowing down into the
 * near thigh (the hind leg comes out from under it), and a belly tucked up
 * before it. The haunch is part of the body, never a ball stuck on: inside
 * there is one short, soft crease.
 */
function sideBody(c: Ctx) {
  const { g, cx, cy } = c;
  const k = g.Bx / 33;
  const P = (x: number, y: number) => `${n(cx + x * k)} ${n(cy + y)}`;
  const outline =
    `M${P(-34, 0.5)}` +
    `C${P(-34, -9)} ${P(-28, -13.5)} ${P(-17, -13.5)}` +
    `C${P(-5, -13.5)} ${P(5, -15.5)} ${P(16, -15.5)}` +
    `C${P(27, -15.5)} ${P(33, -11)} ${P(33.5, -3)}` +
    `C${P(34, 5)} ${P(31.5, 11.5)} ${P(25, 14.5)}` +
    `C${P(19, 17)} ${P(11, 15.5)} ${P(7.5, 10.5)}` +
    `C${P(-1, 11)} ${P(-9, 13.2)} ${P(-18, 13.2)}` +
    `C${P(-28, 13.2)} ${P(-34, 8)} ${P(-34, 0.5)}Z`;
  const crease = line(
    `M${P(7.5, -1)}Q${P(4.5, 5)} ${P(7.6, 10)}`,
    c.p.dark,
    1.3,
    0.28,
  );
  return { outline, crease };
}

/**
 * The rump from behind, as one shape: the back, both thighs at the sides,
 * their lower edges (the hind legs come out from under them) and a soft
 * cleft between them, where the far forelegs show.
 */
function backRump(c: Ctx) {
  const { g, cy } = c;
  const W = g.Bf * 1.06,
    Y = g.B * 1.18;
  const P = (x: number, y: number) => `${n(100 + x * W)} ${n(cy + y * Y)}`;
  const outline =
    `M${P(-0.9, -0.5)}` +
    `C${P(-0.62, -1.1)} ${P(0.62, -1.1)} ${P(0.9, -0.5)}` +
    `C${P(1.1, -0.1)} ${P(1.08, 0.6)} ${P(0.9, 0.95)}` +
    `C${P(0.74, 1.22)} ${P(0.34, 1.18)} ${P(0.18, 0.88)}` +
    `Q${P(0.05, 0.6)} ${P(0, 0.56)}` +
    `Q${P(-0.05, 0.6)} ${P(-0.18, 0.88)}` +
    `C${P(-0.34, 1.18)} ${P(-0.74, 1.22)} ${P(-0.9, 0.95)}` +
    `C${P(-1.08, 0.6)} ${P(-1.1, -0.1)} ${P(-0.9, -0.5)}Z`;
  const cleft = line(`M${P(0, -0.2)}L${P(0, 0.54)}`, c.p.dark, 1.3, 0.28);
  return { outline, cleft };
}

/** Where its body and head are in a view, and its fills. */
export function context(
  dress: Dress,
  stage: Stage,
  view: View,
  prefix: string,
): Ctx {
  const g = STAGES[stage];
  const p = dress.palette;
  const f = gradients(prefix, p);
  const cy = HOOF_Y - BODY_HEIGHT - g.taller;
  const cx = SIDE_MIDDLE;
  const u = g.hrx / 34,
    v = g.hry / 29;
  const hx = view === "left" ? cx - HEAD_FORWARD : 100;
  return { p, f, g, stage, view, cy, hx, hy: g.hy, cx, u, v };
}

/** The neck's two ends in a view: in the shoulders, in the head. */
export const neckEnds = (
  c: Ctx,
): { root: [number, number]; top: [number, number] } =>
  c.view === "left"
    ? {
        root: [c.cx - 17, c.cy - 2],
        top: [c.hx + 6 * c.u, c.hy + 14 * c.v],
      }
    : {
        root: [100, c.cy - c.g.B * 0.2],
        top: [100, c.hy + c.g.hry * 0.85],
      };

/** Half the neck's width seen from in front or behind, at its two ends. */
const STRAIGHT = { top: 9, root: 12.5 };
/** The neck from in front or behind: between the shoulders and the head,
 *  which both cover its ends. */
function straightNeck(c: Ctx) {
  const { root, top } = neckEnds(c);
  const shape =
    `M${n(100 - STRAIGHT.top)} ${n(top[1] - 3)}` +
    `C${n(100 - STRAIGHT.top)} ${n((root[1] + top[1]) / 2)} ${n(100 - STRAIGHT.top - 1)} ${n(root[1] - 4)} ${n(100 - STRAIGHT.root)} ${n(root[1])}` +
    `L${n(100 + STRAIGHT.root)} ${n(root[1])}` +
    `C${n(100 + STRAIGHT.top + 1)} ${n(root[1] - 4)} ${n(100 + STRAIGHT.top)} ${n((root[1] + top[1]) / 2)} ${n(100 + STRAIGHT.top)} ${n(top[1] - 3)}Z`;
  return path(shape, c.f.neckUnder) + bare(path(shape, c.f.neck));
}

/** An ear's root and the way it points on a calm face (degrees). */
export interface EarSpec {
  at: [number, number];
  angle: number;
}
/** Its ears in a view, by their part names. */
export function earSpecs(c: Ctx): Record<string, EarSpec> {
  const { g, hx, hy, u, v, view } = c;
  if (view === "left")
    return {
      earFar: { at: [hx + 6 * u, hy - 20 * v], angle: -38 },
      earNear: { at: [hx + 13 * u, hy - 13 * v], angle: -14 },
    };
  const back = view === "up";
  const out = g.hrx * (back ? 0.76 : 0.78),
    up = g.hry * (back ? 0.36 : 0.32),
    lift = back ? 10 : 8;
  return {
    earL: { at: [100 - out, hy - up], angle: 180 + lift },
    earR: { at: [100 + out, hy - up], angle: -lift },
  };
}

/** Where the fork grows from, in the middle of its brow, in each view. */
export function forkRoot(c: Ctx): [number, number] {
  const { g, hx, hy, u, v, view } = c;
  if (view === "left") return [hx - 7 * u, hy - 27 * v];
  return [100, hy - g.hry * (view === "down" ? 0.86 : 0.84)];
}

/** Where a leg goes among the parts: its bones are pieces.ts's. */
const leg = (name: LegName): Layer => [legPart(name), ""];

/** Its ears, each from its own root on a calm face: the rig turns them. */
const ears = (
  d: Dress,
  c: Ctx,
  side: "near" | "far" | "back",
  len = 1,
  only = Object.keys(earSpecs(c)),
) =>
  only.map((name): Layer => {
    const { at, angle } = earSpecs(c)[name];
    return [name, d.ear(c, at[0], at[1], angle, c.g.hrx * 0.86 * len, side)];
  });

/** How much deeper its chest is than its body's middle. */
const CHEST = 1.17;

/** The front (facing the camera). */
function front(d: Dress, c: Ctx, expression: Expression): Layer[] {
  const face = FACES[expression];
  const { p, f, g, cy, hy } = c;
  const body =
    ell(100, cy, g.Bf, g.B * CHEST, f.body) +
    bare(ell(100, cy + g.B * 0.34, g.Bf * 0.56, g.B * 0.66, f.cream)) +
    d.spots(c) +
    highlight(100 - g.Bf * 0.72, cy - g.B * 0.58, g.Bf * 0.5);
  const nose = hy + g.hry * 0.5;
  const head =
    ell(100, hy, g.hrx, g.hry, f.face) +
    ell(100, hy + g.hry * 0.6, g.hrx * 0.46, g.hry * 0.4, f.cream) +
    d.faceMark(c) +
    ell(100, nose, 4.8 * c.u + 0.6, 3.4 * c.v + 0.4, "#3a2a22") +
    bare(ell(98.4, nose - 1, 1.6, 0.9, "#ffffff", ' opacity=".6"')) +
    highlight(100 - g.hrx * 0.7, hy - g.hry * 0.42, 15 * c.u);
  const ex = g.hrx * 0.5,
    ew = 10.4 * g.eyeS * c.u,
    eh = 12.6 * g.eyeS * c.v;
  const eyes =
    eyeIn(face, 100 - ex, hy + 1, ew, eh, p.glow, 1) +
    eyeIn(face, 100 + ex, hy + 1, ew, eh, p.glow, -1);
  const brows =
    browIn(face, 100 - ex, hy + 1, ew, eh, 1, p.dark) +
    browIn(face, 100 + ex, hy + 1, ew, eh, -1, p.dark);
  const cheeks = [-1, 1]
    .map((s) =>
      bare(
        ell(
          100 + s * g.hrx * 0.62,
          hy + g.hry * 0.42,
          6.6 * c.u,
          3.9 * c.v,
          "#ff8fb0",
          ` opacity="${face.blush}"`,
        ),
      ),
    )
    .join("");
  const mouth = mouthIn(face, 100, nose + 2.6, c.u * 1.25, p.dark);
  const root = forkRoot(c);
  const antlers = d.antler(c, root[0], root[1]);
  return [
    leg("hindR"),
    leg("hindL"),
    // The forelegs' tops tuck under the chest: the body is drawn over them.
    leg("foreR"),
    leg("foreL"),
    ["neck", straightNeck(c)],
    ["body", body],
    ["coat", d.coat(c)],
    ...ears(d, c, "near"),
    ["antlers", antlers],
    ["head", head],
    ["cheeks", cheeks],
    ["mouth", mouth],
    ["eyes", eyes],
    ["brows", brows],
  ];
}

/** The head's profile outline, facing left, round a centre (hx, hy). */
function profileHead(c: Ctx) {
  const { hx, hy, u, v } = c;
  const P = (x: number, y: number) => `${n(hx + x * u)} ${n(hy + y * v)}`;
  return (
    `M${P(16, 24)}C${P(34, 10)} ${P(30, -26)} ${P(2, -29)}` +
    `C${P(-18, -30)} ${P(-30, -16)} ${P(-33, -2)}` +
    `C${P(-36, 6)} ${P(-44, 7)} ${P(-46, 13)}` +
    `C${P(-48, 21)} ${P(-40, 27)} ${P(-30, 26)}` +
    `C${P(-18, 30)} ${P(4, 30)} ${P(16, 24)}Z`
  );
}

/** The side, facing left. */
function side(d: Dress, c: Ctx, expression: Expression): Layer[] {
  const face = FACES[expression];
  const { p, f, g, cy, cx, hx, hy, u, v } = c;
  const sb = sideBody(c);
  const body =
    path(sb.outline, f.body) +
    bare(ell(cx - 12, cy + g.B * 0.6, g.Bx * 0.5, g.B * 0.27, f.cream)) +
    sb.crease +
    d.spots(c) +
    highlight(cx - g.Bx * 0.6, cy - g.B * 0.62, g.Bx * 0.45) +
    // A soft light on the haunch's round, in the body's own shading.
    `<path d="M${n(cx + g.Bx * 0.52)} ${n(cy - g.B * 0.58)}Q${n(cx + g.Bx * 0.8)} ${n(cy - g.B * 0.62)} ${n(cx + g.Bx * 0.92)} ${n(cy - g.B * 0.3)}" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".35" fill="none"/>`;
  const { root: shoulders, top } = neckEnds(c);
  const neck = path(neckShape(shoulders, top, 0), f.neckUnder);
  // The same neck's color over the body, so it grows out of the shoulders:
  // at its root it has gone, and the shoulder's own color shows.
  const neckColor = bare(
    path(neckShape(shoulders, top, CHAMPION_OUTLINE / 2), f.neck),
  );
  const outline = profileHead(c);
  const nose: [number, number] = [hx - 45 * u, hy + 12.5 * v];
  const head =
    path(outline, f.face) +
    bare(
      path(
        `M${n(hx - 24 * u)} ${n(hy + 5 * v)}Q${n(hx - 36 * u)} ${n(hy + 5 * v)} ${n(hx - 45 * u)} ${n(hy + 12 * v)}Q${n(hx - 47 * u)} ${n(hy + 24 * v)} ${n(hx - 30 * u)} ${n(hy + 26 * v)}Q${n(hx - 18 * u)} ${n(hy + 28 * v)} ${n(hx - 14 * u)} ${n(hy + 20 * v)}Q${n(hx - 16 * u)} ${n(hy + 9 * v)} ${n(hx - 24 * u)} ${n(hy + 5 * v)}Z`,
        f.cream,
      ),
    ) +
    d.faceMark(c) +
    path(outline, "none") +
    ell(nose[0], nose[1], 3.6 * u + 0.4, 3.6 * v + 0.3, "#3a2a22") +
    highlight(hx - 14 * u, hy - 20 * v, 14 * u);
  const ew = 8.6 * g.eyeS * u,
    eh = 12.6 * g.eyeS * v;
  const eyeSvg = eyeIn(face, hx - 15 * u, hy + 1, ew, eh, p.glow, -1);
  const brow = browIn(face, hx - 15 * u, hy + 1, ew, eh, -1, p.dark);
  const cheek = bare(
    ell(
      hx - 10 * u,
      hy + 15 * v,
      6 * u,
      3.6 * v,
      "#ff8fb0",
      ` opacity="${face.blush}"`,
    ),
  );
  const mouth = profileMouthIn(face, hx - 41 * u, hy + 20.5 * v, u, p.dark);
  const root = forkRoot(c);
  const nearAntler = d.antler(c, root[0], root[1]);
  return [
    leg("hindR"),
    leg("foreR"),
    ...ears(d, c, "far", 0.94, ["earFar"]),
    ["tail", d.tail(c)],
    ["neck", neck],
    // The near legs' tops tuck under the chest and the thigh.
    leg("foreL"),
    leg("hindL"),
    ["body", body],
    ["neckColor", neckColor],
    ["coat", d.coat(c)],
    ["antlers", nearAntler],
    ["head", head],
    ["cheeks", cheek],
    ["mouth", mouth],
    ...ears(d, c, "near", 1, ["earNear"]),
    ["eyes", eyeSvg],
    ["brows", brow],
  ];
}

/** The back (walking away). */
function back(d: Dress, c: Ctx): Layer[] {
  const { p, f, g, cy, hy } = c;
  const head =
    ell(100, hy, g.hrx, g.hry, f.face) +
    // The crown's whorl, where the fur turns: the back of a head that
    // isn't bare.
    line(
      `M${n(100 - 3 * c.u)} ${n(hy - g.hry * 0.52)}q${n(4 * c.u)} ${n(-4 * c.v)} ${n(7 * c.u)} ${n(0.5 * c.v)}q${n(2 * c.u)} ${n(4 * c.v)} ${n(-3 * c.u)} ${n(5 * c.v)}`,
      p.dark,
      1.5,
      0.4,
    ) +
    line(
      `M${n(100 - 6 * c.u)} ${n(hy + g.hry * 0.55)}q${n(6 * c.u)} ${n(5 * c.v)} ${n(12 * c.u)} 0`,
      p.dark,
      1.4,
      0.35,
    ) +
    highlight(100 - g.hrx * 0.62, hy - g.hry * 0.45, 16 * c.u);
  const root = forkRoot(c);
  const antlers = d.antler(c, root[0], root[1]);
  const br = backRump(c);
  const body =
    path(br.outline, f.body) +
    br.cleft +
    d.spots(c) +
    highlight(100 - g.Bf * 0.78, cy - g.B * 0.55, g.Bf * 0.45);
  const rump = bare(
    path(
      `M100 ${n(cy - g.B * 0.62)}C${n(100 + g.Bf * 0.5)} ${n(cy - g.B * 0.66)} ${n(100 + g.Bf * 0.46)} ${n(cy + g.B * 0.25)} 100 ${n(cy + g.B * 0.5)}C${n(100 - g.Bf * 0.46)} ${n(cy + g.B * 0.25)} ${n(100 - g.Bf * 0.5)} ${n(cy - g.B * 0.66)} 100 ${n(cy - g.B * 0.62)}Z`,
      f.cream,
    ),
  );
  return [
    leg("foreL"),
    leg("foreR"),
    ["neck", straightNeck(c)],
    ["antlers", antlers],
    ["head", head],
    ...ears(d, c, "back", 0.9),
    // The hind legs' tops tuck under the thighs of the rump.
    leg("hindL"),
    leg("hindR"),
    ["body", body + rump],
    ["coat", d.coat(c)],
    ["tail", d.tail(c)],
  ];
}

/** The layers of one view of one stage, far to near, as they are at rest. */
export function fawnLayers(
  dress: Dress,
  stage: Stage,
  view: View,
  prefix: string,
  expression: Expression = "calm",
) {
  const c = context(dress, stage, view, prefix);
  const layers =
    view === "down"
      ? front(dress, c, expression)
      : view === "left"
        ? side(dress, c, expression)
        : back(dress, c);
  return { layers, defs: c.f.defs, ctx: c };
}
