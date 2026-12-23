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
  shade: 0xd9c9a4,
  base: 0xf7ecd2,
  /** In the fighter's own shadow. */
  dark: 0xb9ae9f,
};
type Metal = typeof BRASS;

/** The big wheel: its body, how far its teeth stand out, how thick it is. */
const WHEEL = { r: 49, tooth: 5.5, teeth: 16, thick: 6 };
const DIAL = 38;
/** How far out the fighter's own shadow lies on it. */
const STAND = 24;
/** The small cogs: the middle of the rim they roll on, and their own size. */
const COG = { out: 46, r: 9.5, tooth: 3.6, teeth: 8, half: 3.2 };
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
    n: to === undefined ? 24 : 8,
  });
/** The wheel's round body, seen under the near edge, up to the dark line its
 *  teeth stand on. */
function body(g: G, s: AuraStage) {
  const { r, thick } = WHEEL,
    side = (h: number) => line((a) => spot(s, a, r, h), 0, Math.PI, 12);
  floorShade(s, r + WHEEL.tooth, 0.42);
  strip(g, side(-2.4), side(-0.6), BRASS.ink);
  strip(g, side(-0.8), side(thick), BRASS.deep);
  ring(g, s, [r - 1, r + 1.1, BRASS.ink]);
}
function wheel(s: AuraStage, turn: number) {
  const g = s.back,
    { r, thick } = WHEEL;
  still(g, s, "gear body", body);
  for (const tooth of teeth(WHEEL.teeth, r, WHEEL.tooth, turn)) {
    const mid = (tooth[1].a + tooth[2].a) / 2,
      /** Its outline, `grow` past it. */
      grown = (h: number, grow: number) =>
        tooth.map((p, i) =>
          spot(
            s,
            p.a + (i < 2 ? -grow : grow) / r,
            p.r + (i % 3 ? grow : 0),
            h,
          ),
        );
    const [, p, q] = tooth;
    if (nearness(mid) > 0.1) {
      // Its end, and the dark round it.
      const end = (h: number, grow: number) => [
        spot(s, p.a - grow / r, p.r + grow, h),
        spot(s, q.a + grow / r, q.r + grow, h),
      ];
      strip(g, end(-2, 0.6), end(-0.4, 0.6), BRASS.ink);
      strip(g, end(-0.4, 0), end(thick, 0), BRASS.shade);
    }
    shape(g, grown(thick, 1.2), BRASS.ink);
    shape(g, grown(thick, 0), BRASS.base);
  }
  still(g, s, "gear face", face);
}

/** The body's face, light on its far left and shade on its near right, and
 *  the dial set in it. */
function face(g: G, s: AuraStage) {
  const { r, thick: h } = WHEEL;
  ring(g, s, [DIAL, r - 0.2, BRASS.base]);
  ring(g, s, [44.5, 48.5, BRASS.lit, 0.92 * Math.PI, 1.62 * Math.PI]);
  ring(g, s, [41, 48.5, BRASS.shade, -0.12 * Math.PI, 0.5 * Math.PI]);
  flatRing(g, s, [STAND, DIAL], h, ENAMEL.base);
  shape(
    g,
    loop(s, () => STAND, 24, h),
    ENAMEL.dark,
  );
  // Sunk in the brass: its far edge throws a line of shade on it.
  const sunk = (down: number) =>
    line(
      (a) => {
        const p = spot(s, a, DIAL, h);
        return { x: p.x, y: p.y + down * nearness(a) };
      },
      Math.PI,
      TAU,
      12,
    );
  strip(g, sunk(0), sunk(-2.6), ENAMEL.shade);
  flatRing(g, s, [DIAL - 0.6, DIAL + 1.6], h, ENAMEL.ink);
  // Twelve hours, the quarters broad.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU,
      quarter = i % 3 === 0,
      wide = (quarter ? 2.6 : 1.3) / DIAL,
      from = quarter ? 25 : 29;
    shape(
      g,
      [
        spot(s, a - wide * 1.3, from, h),
        spot(s, a - wide, 35, h),
        spot(s, a + wide, 35, h),
        spot(s, a + wide * 1.3, from, h),
      ],
      ENAMEL.ink,
    );
  }
}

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
  shape(
    s.back,
    pts.map((q) => ({ x: q.x + 0.8, y: q.y + 1.6 })),
    ENAMEL.shade,
  );
  shape(s.back, pts, 0x263a63);
}

/** A cog as cut from a sheet, round its axle: worked out once, then only
 *  turned and stood up. `grow` past its outline: 0 its metal, more its ink. */
const cut = (grow: number) => {
  const { r, tooth, teeth: n } = COG,
    at = (b: number, q: number): Pt => ({
      x: Math.cos(b) * q,
      y: Math.sin(b) * q,
    }),
    rim = teeth(n, r, tooth, 0);
  return {
    grow,
    /** Its round body, out to its edge from as far in as it shows. */
    edge: line((b) => at(b, r + grow), 0, TAU, 12),
    inner: line((b) => at(b, r - 1), 0, TAU, 12),
    teeth: rim.map((t) =>
      t.map((p, i) =>
        at(p.a + ((i < 2 ? -1 : 1) * grow) / r, p.r + (i % 3 ? grow : 0)),
      ),
    ),
    /** The two ends of each tooth's top. */
    tops: rim.map(([, p, q]) => [
      at(p.a - grow * 0.07, r + tooth + grow),
      at(q.a + grow * 0.07, r + tooth + grow),
    ]),
  };
};
const METAL = cut(0),
  INK = cut(1.4);
/** Light on the upper half of a face, shade low down: from `from` round. */
const crescent = (from: number, k0: number, k1: number) =>
  [k1, k0].map((k) =>
    line(
      (b) => ({ x: Math.cos(b) * COG.r * k, y: Math.sin(b) * COG.r * k }),
      from,
      from + 2.4,
      4,
    ),
  );
const LIT = crescent(0.9, 0.72, 0.98),
  SHADED = crescent(3.9, 0.66, 0.98);
const hub = (k: number, n: number) =>
  Array.from({ length: n }, (_, i) => ({
    x: Math.cos((i / n) * TAU) * COG.r * k,
    y: Math.sin((i / n) * TAU) * COG.r * k,
  }));
// Five holes would be specks: one dark hub with a bright axle.
const HUB = hub(0.46, 8),
  AXLE = hub(0.26, 5);

/** A cog standing on the rim at `a`, its axle toward the fighter. */
function cog(g: G, s: AuraStage, a: number, spin: number, m: Metal) {
  const { r, tooth, half } = COG,
    [ca, sa] = [Math.cos(a), Math.sin(a)],
    [cs, ss] = [Math.cos(spin), Math.sin(spin)],
    up = WHEEL.thick + r + tooth * 0.4,
    /** Stood up `d` along the axle from its middle, turned by its spin. */
    stand = (d: number, turned = true) => {
      const o = spot(s, a, COG.out + d, up),
        [c, n] = turned ? [cs, ss] : [1, 0];
      return (p: Pt): Pt => {
        const along = p.x * c - p.y * n;
        return {
          x: o.x - sa * along,
          y: o.y + ca * along * s.flat - (p.x * n + p.y * c),
        };
      };
    },
    // The face turned to the camera: outside in front, inside at the back.
    face = nearness(a) > 0 ? half : -half;
  const flat = (d: number, of: typeof INK, tone: number) => {
    const at = stand(d);
    // The ink is a rim: the metal covers the rest.
    if (of === INK) strip(g, of.edge.map(at), of.inner.map(at), tone);
    else shape(g, of.edge.slice(1).map(at), tone);
    for (const tooth of of.teeth) shape(g, tooth.map(at), tone);
  };
  // Its thickness: the barrel between the two faces, and each tooth's top,
  // which is most of what shows when it is seen edge-on.
  const barrel = ({ grow, tops }: typeof INK, tone: number) => {
    const d = face * (1 + grow * 0.12),
      ends = [
        { x: 0, y: r + grow },
        { x: 0, y: -r - grow },
      ];
    strip(g, ends.map(stand(-d, false)), ends.map(stand(d, false)), tone);
    const [back, front] = [stand(-d), stand(d)];
    for (const top of tops) strip(g, top.map(back), top.map(front), tone);
  };
  // Seen square on, the face hides the barrel and the back.
  const side = Math.abs(ca) > 0.35;
  if (side) barrel(INK, m.ink);
  flat(face, INK, m.ink);
  if (side) {
    flat(-face, METAL, m.deep);
    barrel(METAL, m.deep);
  }
  flat(face, METAL, m.base);
  // The light stays where it is while the cog turns.
  const at = stand(face, false),
    onFace = ([one, other]: Pt[][], tone: number) =>
      strip(g, one.map(at), other.map(at), tone);
  onFace(LIT, m.lit);
  onFace(SHADED, m.shade);
  shape(g, HUB.map(at), m.ink);
  shape(g, AXLE.map(at), m.lit);
}

export function drawGear(s: AuraStage) {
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
