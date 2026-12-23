import {
  flatRing,
  floorShade,
  glint,
  layerAt,
  line,
  loop,
  nearness,
  passing,
  shape,
  spot,
  strip,
  TAU,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";
import { still } from "./still-part";

/**
 * Gear (Epic): a clock lies on the floor, its rim a toothed brass wheel, and
 * three small cogs stand on the rim and roll round it, as pinions do on a
 * crown wheel. The fighter stands on the dial; the hands turn under it.
 */
const BRASS = {
  ink: 0x4d2a0a,
  deep: 0x8f5518,
  shade: 0xc08428,
  base: 0xecb545,
  lit: 0xffeaa6,
};
const COPPER = {
  ink: 0x4a1f12,
  deep: 0x7d3520,
  shade: 0xa94f2d,
  base: 0xd9774a,
  lit: 0xffbd92,
};
const ENAMEL = {
  ink: 0x3b2a1e,
  base: 0xf7ecd2,
  /** In the fighter's own shadow. */
  dark: 0xb9ae9f,
};
type Metal = typeof BRASS;

/** The big wheel: its body, how far its teeth stand out (one for each hour),
 *  how thick it is. */
const WHEEL = { r: 49, tooth: 5.8, teeth: 12, thick: 6 };
const DIAL = 38;
/** How far out the fighter's own shadow lies on it. */
const STAND = 24;
/** The small cogs: the middle of the rim they roll on, and their own size. */
const COG = { out: 46, r: 9.5, tooth: 3.6, teeth: 6, half: 3.2 };
/** Each cog's metal; the copper one tells them apart as they go round. */
const COGS: Metal[] = [BRASS, COPPER, BRASS];

/** A wheel's teeth, from where each leaves the rim round its top and back:
 *  a tooth narrows outward. `r` out, `turn` round. */
const teeth = (n: number, r: number, tooth: number, turn: number) =>
  Array.from({ length: n }, (_, i) =>
    (
      [
        [-0.27, -0.6],
        [-0.17, tooth],
        [0.17, tooth],
        [0.27, -0.6],
      ] as const
    ).map(([k, out]) => ({ a: turn + ((i + k) / n) * TAU, r: r + out })),
  );

type Ring = [r0: number, r1: number, color: number, from?: number, to?: number];
const ring = (g: G, s: AuraStage, [r0, r1, color, from, to]: Ring) =>
  flatRing(g, s, [r0, r1], WHEEL.thick, color, {
    from,
    to,
    n: to === undefined ? 16 : 4,
  });
/** The wheel's round body, seen under the near edge. */
const body = still((g, s) => {
  const { r, thick } = WHEEL,
    side = (h: number) => line((a) => spot(s, a, r, h), 0, Math.PI, 9);
  floorShade(s, r + WHEEL.tooth, 0.42);
  strip(g, side(-1), side(thick), BRASS.deep);
});
/** A flat thing cut out once, then only turned: round its middle, `x` and `y`
 *  before the floor flattens it. */
const at = (a: number, r: number): Pt => ({
  x: Math.cos(a) * r,
  y: Math.sin(a) * r,
});
/** Each of the wheel's teeth: its metal, its ink, and the dark line round the
 *  rim from it to the next. */
const TEETH = teeth(WHEEL.teeth, WHEEL.r, WHEEL.tooth, 0).map((tooth) => {
  const { r, teeth: n } = WHEEL,
    grown = (by: number) =>
      tooth.map((p, i) =>
        at(p.a + (i < 2 ? -by : by) / r, p.r + (i % 3 ? by : 0)),
      ),
    gap = (out: number) =>
      [tooth[2].a, tooth[1].a + TAU / n].map((a) => at(a, r + out));
  return {
    metal: grown(0),
    ink: grown(1.2),
    inner: gap(-1.4),
    outer: gap(1.3),
  };
});
function wheel(s: AuraStage, turn: number) {
  const g = s.back,
    [c, n] = [Math.cos(turn), Math.sin(turn)],
    /** Turned and laid down, `h` over the floor. */
    laid =
      (h: number) =>
      (p: Pt): Pt => ({
        x: s.x + p.x * c - p.y * n,
        y: s.y + (p.x * n + p.y * c) * s.flat - h,
      }),
    top = laid(WHEEL.thick),
    foot = laid(-1);
  body(g, s);
  for (const { metal, ink, inner, outer } of TEETH) {
    const end = metal.slice(1, 3),
      face = metal.map(top);
    // Its end, where it points at the camera.
    if ((end[0].x + end[1].x) * n + (end[0].y + end[1].y) * c > 10)
      strip(g, end.map(foot), face.slice(1, 3), BRASS.shade);
    strip(g, inner.map(top), outer.map(top), BRASS.ink);
    shape(g, ink.map(top), BRASS.ink);
    shape(g, face, BRASS.base);
  }
  face(g, s);
}

/** The body's face, light on its far left and shade on its near right, and
 *  the dial set in it. */
const face = still((g, s) => {
  const { r, thick: h } = WHEEL;
  ring(g, s, [DIAL, r - 0.2, BRASS.base]);
  ring(g, s, [44.5, 48.5, BRASS.lit, 0.92 * Math.PI, 1.62 * Math.PI]);
  ring(g, s, [41, 48.5, BRASS.shade, -0.12 * Math.PI, 0.5 * Math.PI]);
  // Its edge lies under the dark ring below.
  flatRing(g, s, [STAND, DIAL + 1], h, ENAMEL.base, { n: 14 });
  shape(
    g,
    loop(s, () => STAND, 14, h),
    ENAMEL.dark,
  );
  flatRing(g, s, [DIAL - 0.6, DIAL + 1.6], h, ENAMEL.ink, { n: 16 });
  // Twelve hours: the quarters broad bars, the rest darts.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU,
      quarter = i % 3 === 0,
      wide = (quarter ? 2.6 : 2) / DIAL,
      outer = [a - wide, a + wide].map((k) => spot(s, k, 35, h));
    shape(
      g,
      quarter
        ? [
            ...outer,
            spot(s, a + wide * 1.3, 25, h),
            spot(s, a - wide * 1.3, 25, h),
          ]
        : [...outer, spot(s, a, 28, h)],
      ENAMEL.ink,
    );
  }
});

function hand(s: AuraStage, a: number, long: number, half: number) {
  const h = WHEEL.thick + 0.6,
    side = a + Math.PI / 2,
    p = (r: number, w: number): Pt => {
      const q = spot(s, a, r, h);
      return {
        x: q.x + Math.cos(side) * w,
        y: q.y + Math.sin(side) * w * s.flat,
      };
    },
    pts = [
      p(0, -half * 0.6),
      p(long * 0.72, -half),
      p(long, 0),
      p(long * 0.72, half),
      p(0, half * 0.6),
    ];
  shape(s.back, pts, 0x263a63);
}

/** A small cog's face, round its axle; `grow` past it for its ink. */
const cut = (grow: number) => {
  const { r, tooth, teeth: n } = COG,
    rim = teeth(n, r, tooth, 0);
  return {
    /** Its round body: a corner under each tooth, so its edge is hidden. */
    disc: rim.map(([, p, q]) => at((p.a + q.a) / 2, r + grow)),
    teeth: rim.map((t) =>
      t.map((p, i) =>
        at(p.a + ((i < 2 ? -1 : 1) * grow) / r, p.r + (i % 3 ? grow : 0)),
      ),
    ),
  };
};
const METAL = cut(0),
  INK = cut(1.4);
/** Light on the upper half of a face, shade low down: from `from` round. */
const crescent = (from: number, k0: number, k1: number) =>
  [k1, k0].map((k) => line((b) => at(b, COG.r * k), from, from + 2.4, 3));
const LIT = crescent(0.9, 0.72, 0.98),
  SHADED = crescent(3.9, 0.66, 0.98);
const hub = (k: number, n: number) =>
  Array.from({ length: n }, (_, i) => at((i / n) * TAU, COG.r * k));
// Five holes would be specks: one dark hub with a bright axle.
const HUB = hub(0.48, 5),
  AXLE = hub(0.28, 4);

/** A cog standing on the rim at `a`, its axle toward the fighter. */
function cog(g: G, s: AuraStage, a: number, spin: number, m: Metal) {
  const { r, tooth, out } = COG,
    [ca, sa] = [Math.cos(a), Math.sin(a)],
    [cs, ss] = [Math.cos(spin), Math.sin(spin)],
    // The face turned to the camera: outside in front, inside at the back.
    half = sa > 0 ? COG.half : -COG.half,
    o = spot(s, a, out + half, WHEEL.thick + r + tooth * 0.4),
    /** From the near face to the far one. */
    deep = { x: -2 * half * ca, y: -2 * half * sa * s.flat },
    /** A place on the near face, stood up. */
    stand = (p: Pt): Pt => ({
      x: o.x - sa * p.x,
      y: o.y + ca * p.x * s.flat - p.y,
    }),
    turned = (p: Pt): Pt =>
      stand({ x: p.x * cs - p.y * ss, y: p.x * ss + p.y * cs }),
    far = (p: Pt): Pt => ({ x: p.x + deep.x, y: p.y + deep.y });
  /** A side of it, from one corner of the near face to the next, if it is
   *  turned to the camera. */
  const side = (p: Pt, q: Pt, tone: number) => {
    const facing = (p.x - q.x) * deep.y - (p.y - q.y) * deep.x;
    if (facing * sa > 0) strip(g, [p, q], [far(p), far(q)], tone);
  };
  const ends = (by: number) => [r + by, -r - by].map((y) => stand({ x: 0, y }));
  const flat = (of: typeof INK, tone: number) => {
    shape(g, of.disc.map(turned), tone);
    for (const tooth of of.teeth) shape(g, tooth.map(turned), tone);
  };
  // Its thickness: the barrel, then each tooth's flanks and top.
  const [ink, metal] = [ends(1.4), ends(0)];
  strip(g, ink, ink.map(far), m.ink);
  strip(g, metal, metal.map(far), m.deep);
  for (const tooth of METAL.teeth) {
    const [p0, p1, p2, p3] = tooth.map(turned);
    side(p0, p1, m.deep);
    side(p2, p3, m.deep);
    side(p1, p2, m.shade);
  }
  flat(INK, m.ink);
  flat(METAL, m.base);
  // The light stays where it is while the cog turns.
  const onFace = ([one, other]: Pt[][], tone: number) =>
    strip(g, one.map(stand), other.map(stand), tone);
  // At the back its inside faces us, away from the light.
  if (sa > 0) onFace(LIT, m.lit);
  onFace(SHADED, m.shade);
  shape(g, HUB.map(turned), m.ink);
  shape(g, AXLE.map(turned), m.lit);
}

/** The menus look along the floor, where a clock lying flat would be a line:
 *  it leans toward them enough to show its face. */
const LEAST_FLAT = 0.32;

export function drawGear(stage: AuraStage) {
  const s = { ...stage, flat: Math.max(stage.flat, LEAST_FLAT) };
  const turn = turnAt(s);
  // The cogs go round one way; the wheel they roll on creeps the other.
  const creep = -turn / 4;
  wheel(s, creep);
  hand(s, turn * 2 - 0.5, 33, 2.2);
  hand(s, turn / 2 + 2.4, 24, 3);
  const places = COGS.map((m, i) => ({
    m,
    a: turn + (i / COGS.length) * TAU + 0.6,
  }));
  // The farthest first.
  for (const { m, a } of places.sort((p, q) => nearness(p.a) - nearness(q.a)))
    // It rolls: as much rim passes under it as it has teeth to give.
    cog(layerAt(s, a), s, a, ((a - creep) * COG.out) / COG.r, m);
  if (s.lavish && !s.reduced)
    // A gleam runs along the rim under the light.
    glint(
      s.back,
      spot(s, (1.06 + 0.4 * ((s.t / 4200) % 1)) * Math.PI, 47, WHEEL.thick),
      9,
      passing(s.t / 4200 + 0.5, 0.3),
    );
}
