// Fawnfare's body: where its legs, body, neck, head, ears and antler are in
// each view and each growth stage the story uses, and the order the parts
// are drawn in. Its dressing (dress.ts, option C "Chime") gives its palette,
// ears, the fork, the ruff of leaves, spots and tail. Moved unchanged from
// the approved design study (claude/story-fawnfare 92fa758,
// scripts/story/fawnfare/anatomy.ts), less the grown stage, which the story
// doesn't use.
//
// The art box is the champions' (creature-design.ts): 200 units wide, the
// creature centred on x = 100, its hooves on the ground at y = 169. Side
// views are drawn facing left; the right view is the left one mirrored.
//
// Draw order, by what is nearer the camera (CLAUDE.md, "Layer each piece by
// where it really is in each view"):
// - front: the hind legs, the forelegs (their tops tuck under the chest),
//   the body, the ruff at the neck, the ears and the fork (its root tucks
//   under the head's outline, never a cut base sitting on it), the head,
//   the face;
// - side: the far legs, the far ear, the tail, the neck (its root tucks
//   under the body's edge), the near legs (their tops under the chest and
//   the thigh), the body, the ruff, the fork, the head, the face, the near
//   ear;
// - back: the forelegs (far), the fork, the head, the ears, the hind legs
//   (their tops under the thighs), the body, then the ruff and the tail,
//   which are on the back and so drawn over the head.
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
  FORELEG,
  HINDLEG,
  highlight,
  leg,
  line,
  n,
  path,
  type FawnPalette,
  type Fills,
  type Layer,
  type LegWidths,
} from "./kit";

export type View = "down" | "left" | "up";
/** Newborn (the finale) and after "DO!" (the Plaza follower). */
export type Stage = "newborn" | "tuned";

/** A growth stage's proportions, in art units. */
export interface Geometry {
  /** Leg length, hoof to where it meets the body. */
  L: number;
  /** Body: half height, half width from the front, half length from the side. */
  B: number;
  Bf: number;
  Bx: number;
  /** Head half width and half height. */
  hrx: number;
  hry: number;
  neck: number;
  /** Eye size against a champion's (1 = a champion's eye on this head). */
  eyeS: number;
  /** How wobbly the legs are (knock knees): 1 newborn, 0 steady. */
  wob: number;
  legW: number;
}
export const STAGES: Record<Stage, Geometry> = {
  // A champion's head is about 48 units across the face at battle size
  // (creature-design.ts, head rx 41 at the face scale 1.17): the newborn's
  // is near it, so it stands as tall as a champion.
  newborn: {
    L: 22,
    B: 22,
    Bf: 27,
    Bx: 34,
    hrx: 41,
    hry: 35,
    neck: 0,
    eyeS: 1.04,
    wob: 1,
    legW: 6.4,
  },
  tuned: {
    L: 25,
    B: 22,
    Bf: 27,
    Bx: 35,
    hrx: 40,
    hry: 34,
    neck: 3,
    eyeS: 1,
    wob: 0.2,
    legW: 6.8,
  },
};
export const HOOF_Y = 169;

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
  legTop: number;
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
 * A neck from the body's point `a` (half width `wa`) to the head's point
 * `b` (half width `wb`), its sides gently bowed: a filled shape, so the
 * body's gradient spreads over it.
 */
function neckShape(
  a: [number, number],
  b: [number, number],
  wa: number,
  wb: number,
  fill: string,
) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len,
    ny = dx / len;
  const P = (p: [number, number], w: number, s: number) =>
    `${n(p[0] + nx * w * s)} ${n(p[1] + ny * w * s)}`;
  const m: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const wm = (wa + wb) / 2 - 1;
  return path(
    `M${P(a, wa, 1)}Q${P(m, wm, 1)} ${P(b, wb, 1)}L${P(b, wb, -1)}Q${P(m, wm, -1)} ${P(a, wa, -1)}Z`,
    fill,
  );
}

/**
 * The body from the side, facing left, as one shape: chest, back, a rounded
 * rump that flows down into the near thigh, the thigh's lower edge (the
 * hind leg comes out from under it), the belly. The haunch is part of the
 * body, never a ball stuck on: the outline is only where the haunch makes
 * the silhouette, and inside there is one short, soft crease.
 */
function sideBody(c: Ctx) {
  const { g, cx, cy } = c;
  const X = g.Bx,
    Y = g.B;
  const P = (x: number, y: number) => `${n(cx + x * X)} ${n(cy + y * Y)}`;
  const outline =
    `M${P(-1, 0.05)}` +
    `C${P(-1, -0.75)} ${P(-0.5, -0.95)} ${P(0.1, -0.93)}` +
    `C${P(0.5, -0.92)} ${P(0.85, -0.85)} ${P(1, -0.45)}` +
    `C${P(1.12, -0.1)} ${P(1.1, 0.55)} ${P(0.88, 0.95)}` +
    `C${P(0.75, 1.12)} ${P(0.5, 1.1)} ${P(0.38, 0.88)}` +
    `C${P(0.1, 0.98)} ${P(-0.4, 0.98)} ${P(-0.7, 0.82)}` +
    `C${P(-0.92, 0.65)} ${P(-1, 0.35)} ${P(-1, 0.05)}Z`;
  const crease = line(
    `M${P(0.3, 0.12)}Q${P(0.27, 0.55)} ${P(0.38, 0.86)}`,
    c.p.dark,
    1.3,
    0.28,
  );
  return { outline, crease };
}

/**
 * The rump from behind, as one shape: the back, both thighs bulging out at
 * the sides, their lower edges (the hind legs come out from under them) and
 * a soft cleft between them, where the far forelegs show.
 */
function backRump(c: Ctx) {
  const { g, cy } = c;
  const W = g.Bf,
    Y = g.B;
  const P = (x: number, y: number) => `${n(100 + x * W)} ${n(cy + y * Y)}`;
  const outline =
    `M${P(-0.9, -0.55)}` +
    `C${P(-0.6, -1.05)} ${P(0.6, -1.05)} ${P(0.9, -0.55)}` +
    `C${P(1.12, -0.15)} ${P(1.1, 0.65)} ${P(0.85, 1)}` +
    `C${P(0.68, 1.2)} ${P(0.3, 1.15)} ${P(0.18, 0.92)}` +
    `Q${P(0.05, 0.62)} ${P(0, 0.58)}` +
    `Q${P(-0.05, 0.62)} ${P(-0.18, 0.92)}` +
    `C${P(-0.3, 1.15)} ${P(-0.68, 1.2)} ${P(-0.85, 1)}` +
    `C${P(-1.1, 0.65)} ${P(-1.12, -0.15)} ${P(-0.9, -0.55)}Z`;
  const cleft = line(`M${P(0, -0.2)}L${P(0, 0.56)}`, c.p.dark, 1.3, 0.28);
  return { outline, cleft };
}

const hoof = (x: number, y: number, w: number, fill: string, edge: string) =>
  path(
    `M${n(x - w * 0.72)} ${n(y - 4)}L${n(x + w * 0.72)} ${n(y - 4)}Q${n(x + w * 0.98)} ${n(y + 1)} ${n(x + w * 0.74)} ${n(y + 2.2)}L${n(x - w * 0.74)} ${n(y + 2.2)}Q${n(x - w * 0.98)} ${n(y + 1)} ${n(x - w * 0.72)} ${n(y - 4)}Z`,
    fill,
  ) +
  line(`M${n(x)} ${n(y - 3)}V${n(y + 1.6)}`, edge, 1, 0.5) +
  line(`M${n(x - w * 0.5)} ${n(y - 2.4)}h${n(w * 0.25)}`, "#ffffff", 1.1, 0.45);

function context(dress: Dress, stage: Stage, view: View, prefix: string): Ctx {
  const g = STAGES[stage];
  const p = dress.palette;
  const f = gradients(prefix, p);
  const cy = HOOF_Y - g.L - 0.6 * g.B;
  const hy = cy - g.B - 0.9 * g.hry - g.neck;
  const cx = 100 + 16;
  const u = g.hrx / 34,
    v = g.hry / 29;
  const hx = view === "left" ? cx - g.Bx * 1.08 - g.neck * 0.45 : 100;
  return { p, f, g, stage, view, cy, hx, hy, cx, u, v, legTop: cy + 0.6 * g.B };
}

/** Where the fork grows from, in the middle of its brow, in each view. */
export function forkRoot(c: Ctx): [number, number] {
  const { g, hx, hy, u, v, view } = c;
  if (view === "left") return [hx - 7 * u, hy - 27 * v];
  return [100, hy - g.hry * (view === "down" ? 0.86 : 0.84)];
}

/** One leg: where it is drawn, for the drawing and for the rig's joints. */
export interface LegSpec {
  /** Its top, tucked under the body: the joint it turns about. */
  top: [number, number];
  /** The knee or hock the leg's curve passes through. */
  knee: [number, number];
  /** The hoof's middle x and the ground under it. */
  hoofX: number;
  hoofY: number;
  /** Its width, and how its width runs down it. */
  w: number;
  widths: LegWidths;
  /** A far leg: darker. */
  far: boolean;
}

/**
 * Every leg of a view, by its part name. The far legs' hooves stand a
 * little higher (farther back) so the four never merge; the newborn's
 * knees lean in (`wob`): one smooth curve, never a bend.
 */
export function legSpecs(c: Ctx): Record<string, LegSpec> {
  const { g, cy, cx, legTop, view } = c;
  const knee = legTop + (HOOF_Y - legTop) * 0.5;
  const spec = (
    top: [number, number],
    kn: [number, number],
    hoofX: number,
    hoofY: number,
    w: number,
    widths: LegWidths,
    far: boolean,
  ): LegSpec => ({ top, knee: kn, hoofX, hoofY, w, widths, far });
  if (view === "down") {
    // The hind legs, behind: outside the forelegs, their tops under the
    // body. The forelegs' tops are under the chest.
    const hind = (s: number) => {
      const x = 100 + s * g.Bf * 0.72;
      return spec(
        [x, cy + g.B * 0.2],
        [x + s * 0.6, knee - 1],
        x + s * (0.5 + g.wob * 1.2),
        HOOF_Y - 2.5,
        g.legW * 0.92,
        FORELEG,
        true,
      );
    };
    const fore = (s: number) => {
      const x = 100 + s * g.Bf * 0.36;
      return spec(
        [x, cy + g.B * 0.05],
        [x - s * g.wob * 2.2, knee],
        x + s * g.wob * 0.6,
        HOOF_Y,
        g.legW,
        FORELEG,
        false,
      );
    };
    return {
      legHindL: hind(-1),
      legHindR: hind(1),
      legForeL: fore(-1),
      legForeR: fore(1),
    };
  }
  if (view === "left") {
    const fx = cx - g.Bx * 0.56,
      bx = cx + g.Bx * 0.56;
    const farGround = HOOF_Y - 2;
    return {
      legFarFore: spec(
        [fx + 6, cy + g.B * 0.2],
        [fx + 7 + g.wob * 1.5, knee],
        fx + 5,
        farGround,
        g.legW * 0.92,
        FORELEG,
        true,
      ),
      // A hind leg's hock bows back (to the right, facing left).
      legFarHind: spec(
        [bx - 5, cy + g.B * 0.2],
        [bx - 1, knee],
        bx - 7.5,
        farGround,
        g.legW * 0.92,
        HINDLEG,
        true,
      ),
      // The near legs' tops tuck under the chest and the haunch.
      legNearFore: spec(
        [fx, cy + g.B * 0.15],
        [fx - g.wob * 1.5 + 0.5, knee],
        fx - 1,
        HOOF_Y,
        g.legW,
        FORELEG,
        false,
      ),
      legNearHind: spec(
        [bx, cy + g.B * 0.45],
        [bx + 3.5, knee + 1],
        bx + 1,
        HOOF_Y,
        g.legW,
        HINDLEG,
        false,
      ),
    };
  }
  // From behind: the forelegs are far, between the hind legs and slimmer;
  // the hind legs are near, each tucked under its thigh.
  const fore = (s: number) => {
    const x = 100 + s * g.Bf * 0.2;
    return spec(
      [x, cy + g.B * 0.2],
      [x - s * g.wob * 1.5, knee - 1],
      x + s * g.wob * 0.8,
      HOOF_Y - 2.5,
      g.legW * 0.8,
      FORELEG,
      true,
    );
  };
  const hind = (s: number) => {
    const x = 100 + s * g.Bf * 0.58;
    return spec(
      [x, cy + g.B * 0.5],
      [x + s * 1, knee],
      x - s * (0.5 - g.wob * 1.5),
      HOOF_Y,
      g.legW,
      HINDLEG,
      false,
    );
  };
  return {
    legForeL: fore(-1),
    legForeR: fore(1),
    legHindL: hind(-1),
    legHindR: hind(1),
  };
}

/**
 * A hind leg folded under the haunch as it sits (side view): from its top
 * under the thigh, the hock back on the ground, the hoof forward and flat.
 * The same leg, drawn bent once, so its hoof never tips.
 */
export function foldedLeg(l: LegSpec, forward: number): LegSpec {
  return {
    ...l,
    knee: [l.top[0] + 6, l.hoofY - 7],
    hoofX: l.top[0] - forward,
  };
}

/** A leg and its hoof; `round` gives it a round shoulder (a raised leg). */
export function drawLeg(c: Ctx, l: LegSpec, round = false) {
  const { p, f } = c;
  return (
    leg(
      l.top,
      l.knee,
      [l.hoofX, l.hoofY - 3],
      l.w,
      l.widths,
      l.far ? f.farLimb : f.limb,
      p.dark,
      round,
    ) + hoof(l.hoofX, l.hoofY, l.w, p.hoof, p.dark)
  );
}

/** The front (facing the camera). */
function front(
  d: Dress,
  c: Ctx,
  expression: Expression,
  o: LayerOptions,
): Layer[] {
  const face = FACES[expression];
  const { p, f, g, cy, hy } = c;
  const legs = legSpecs(c);
  const body =
    ell(100, cy, g.Bf, g.B, f.body) +
    bare(ell(100, cy + g.B * 0.3, g.Bf * 0.56, g.B * 0.58, f.cream)) +
    d.spots(c) +
    highlight(100 - g.Bf * 0.72, cy - g.B * 0.5, g.Bf * 0.5);
  const earLen = g.hrx * 0.86;
  const ears =
    d.ear(
      c,
      100 - g.hrx * 0.78,
      hy - g.hry * 0.32,
      188 + face.ears + (face.earSplit ?? 0),
      earLen,
      "near",
    ) +
    d.ear(
      c,
      100 + g.hrx * 0.78,
      hy - g.hry * 0.32,
      -8 - face.ears,
      earLen,
      "near",
    );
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
  // The head turns about the top of the neck; everything on it turns too.
  const tilt = (svg: string) =>
    face.tilt && o.tilt
      ? `<g transform="rotate(${face.tilt} 100 ${n(hy + g.hry * 0.85)})">${svg}</g>`
      : svg;
  const root = forkRoot(c);
  const antlers = d.antler(c, root[0], root[1]);
  return [
    ["legHindL", drawLeg(c, legs.legHindL)],
    ["legHindR", drawLeg(c, legs.legHindR)],
    // The forelegs' tops tuck under the chest: the body is drawn over them.
    ["legForeL", drawLeg(c, legs.legForeL, o.roundShoulders)],
    ["legForeR", drawLeg(c, legs.legForeR, o.roundShoulders)],
    ["tail", d.tail(c)],
    ["body", body],
    ["coat", d.coat(c)],
    ["ears", tilt(ears)],
    ["antlers", tilt(antlers)],
    ["head", tilt(head)],
    ["cheeks", tilt(cheeks)],
    ["mouth", tilt(mouth)],
    ["eyes", tilt(eyes)],
    ["brows", tilt(brows)],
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
function side(
  d: Dress,
  c: Ctx,
  expression: Expression,
  o: LayerOptions,
): Layer[] {
  const face = FACES[expression];
  const { p, f, g, cy, cx, hx, hy, u, v } = c;
  const legs = legSpecs(c);
  const sb = sideBody(c);
  const body =
    path(sb.outline, f.body) +
    bare(ell(cx - 8, cy + g.B * 0.5, g.Bx * 0.55, g.B * 0.32, f.cream)) +
    sb.crease +
    d.spots(c) +
    highlight(cx - g.Bx * 0.6, cy - g.B * 0.62, g.Bx * 0.45) +
    // A soft light on the haunch's round, in the body's own shading.
    `<path d="M${n(cx + g.Bx * 0.52)} ${n(cy - g.B * 0.58)}Q${n(cx + g.Bx * 0.8)} ${n(cy - g.B * 0.62)} ${n(cx + g.Bx * 0.92)} ${n(cy - g.B * 0.3)}" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".35" fill="none"/>`;
  const neck = neckShape(
    [cx - g.Bx * 0.62, cy - g.B * 0.15],
    [hx + 6 * u, hy + 14 * v],
    g.B * 0.62,
    9 * u,
    f.body,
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
  const earLen = g.hrx * 0.86;
  const nearEar = d.ear(
    c,
    hx + 13 * u,
    hy - 13 * v,
    -14 - face.ears,
    earLen,
    "near",
  );
  const farEar = d.ear(
    c,
    hx + 6 * u,
    hy - 20 * v,
    -38 - face.ears,
    earLen * 0.94,
    "far",
  );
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
    ["legFarHind", drawLeg(c, legs.legFarHind)],
    ["legFarFore", drawLeg(c, legs.legFarFore, o.roundShoulders)],
    ["earFar", farEar],
    ["tail", d.tail(c)],
    ["neck", neck],
    // The near legs' tops tuck under the chest and the thigh.
    ["legNearFore", drawLeg(c, legs.legNearFore, o.roundShoulders)],
    ["legNearHind", drawLeg(c, legs.legNearHind)],
    ["body", body],
    ["coat", d.coat(c)],
    ["antlers", nearAntler],
    ["head", head],
    ["cheeks", cheek],
    ["mouth", mouth],
    ["ear", nearEar],
    ["eyes", eyeSvg],
    ["brows", brow],
  ];
}

/** The back (walking away). */
function back(d: Dress, c: Ctx, expression: Expression): Layer[] {
  const face = FACES[expression];
  const { p, f, g, cy, hy } = c;
  const legs = legSpecs(c);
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
  const earLen = g.hrx * 0.86;
  const ears =
    d.ear(
      c,
      100 - g.hrx * 0.76,
      hy - g.hry * 0.36,
      190 + face.ears,
      earLen * 0.9,
      "back",
    ) +
    d.ear(
      c,
      100 + g.hrx * 0.76,
      hy - g.hry * 0.36,
      -10 - face.ears - (face.earSplit ?? 0),
      earLen * 0.9,
      "back",
    );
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
    ["legForeL", drawLeg(c, legs.legForeL)],
    ["legForeR", drawLeg(c, legs.legForeR)],
    ["antlers", antlers],
    ["head", head],
    ["ears", ears],
    // The hind legs' tops tuck under the thighs of the rump.
    ["legHindL", drawLeg(c, legs.legHindL)],
    ["legHindR", drawLeg(c, legs.legHindR)],
    ["body", body + rump],
    ["coat", d.coat(c)],
    ["tail", d.tail(c)],
  ];
}

/** How a set of layers is drawn for the rig. */
export interface LayerOptions {
  /**
   * The expression's head tilt drawn in (a whole picture). The rig paints
   * its pieces upright and turns the head itself.
   */
  tilt: boolean;
  /** Forelegs with a round shoulder, for a pose that raises them. */
  roundShoulders: boolean;
}
const PICTURE: LayerOptions = { tilt: true, roundShoulders: false };

/** The layers of one view of one stage. */
export function fawnLayers(
  dress: Dress,
  stage: Stage,
  view: View,
  prefix: string,
  expression: Expression = "calm",
  options: Partial<LayerOptions> = {},
) {
  const o = { ...PICTURE, ...options };
  const c = context(dress, stage, view, prefix);
  const layers =
    view === "down"
      ? front(dress, c, expression, o)
      : view === "left"
        ? side(dress, c, expression, o)
        : back(dress, c, expression);
  return { layers, defs: c.f.defs, ctx: c };
}
