import {
  floorShade,
  glint,
  layerAt,
  loop,
  nearness,
  passing,
  shape,
  spot,
  spotShade,
  standingShade,
  TAU,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";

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
const ENAMEL = { ink: 0x3b2a1e, shade: 0xd9c9a4, base: 0xf7ecd2 };
type Metal = typeof BRASS;

/** The big wheel: its body, how far its teeth stand out, how thick it is. */
const WHEEL = { r: 49, tooth: 5.5, teeth: 16, thick: 6 };
const DIAL = 38;
/** The small cogs: the middle of the rim they roll on, and their own size. */
const COG = { out: 46, r: 9.5, tooth: 3.6, teeth: 8, half: 3.2 };
/** Each cog's metal; the copper one tells them apart as they go round. */
const COGS: Metal[] = [BRASS, COPPER, BRASS];

/** The outline of a wheel: `r` out, teeth of `tooth`, `turn` round. */
function teeth(n: number, r: number, tooth: number, turn: number) {
  const pts: { a: number; r: number }[] = [];
  const step = TAU / n;
  for (let i = 0; i < n; i++)
    // Up its flank, along its top, down again: a tooth narrows outward.
    for (const [k, out] of [
      [-0.27, 0],
      [-0.17, 1],
      [0.17, 1],
      [0.27, 0],
    ])
      pts.push({ a: turn + (i + k) * step, r: r + out * tooth });
  return pts;
}

function wheel(s: AuraStage, turn: number) {
  const g = s.back,
    rim = teeth(WHEEL.teeth, WHEEL.r, WHEEL.tooth, turn),
    at = (h: number, grow = 0) => rim.map((p) => spot(s, p.a, p.r + grow, h));
  floorShade(s, WHEEL.r + WHEEL.tooth, 0.42);
  // Its side, seen under the near edge, then its face.
  shape(g, at(-1, 1.6), BRASS.ink);
  shape(g, at(0.5), BRASS.deep);
  // The near teeth's own ends catch some light: the gaps stay dark.
  for (let i = 0; i < WHEEL.teeth; i++) {
    const [p, q] = [rim[i * 4 + 1], rim[i * 4 + 2]];
    if (nearness((p.a + q.a) / 2) < 0.1) continue;
    shape(
      g,
      [
        spot(s, p.a, p.r, 0.5),
        spot(s, q.a, q.r, 0.5),
        spot(s, q.a, q.r, WHEEL.thick),
        spot(s, p.a, p.r, WHEEL.thick),
      ],
      BRASS.shade,
    );
  }
  shape(g, at(WHEEL.thick - 0.4, 0.8), BRASS.ink);
  shape(g, at(WHEEL.thick), BRASS.base);
  // Light on the far left of the rim, shade on the near right.
  const arc = (r0: number, r1: number, a0: number, a1: number, n = 12) => [
    ...Array.from({ length: n + 1 }, (_, i) =>
      spot(s, a0 + ((a1 - a0) * i) / n, r1, WHEEL.thick),
    ),
    ...Array.from({ length: n + 1 }, (_, i) =>
      spot(s, a1 - ((a1 - a0) * i) / n, r0, WHEEL.thick),
    ),
  ];
  shape(g, arc(44.5, 48.5, 0.92 * Math.PI, 1.62 * Math.PI), BRASS.lit);
  shape(g, arc(41, 48.5, -0.12 * Math.PI, 0.5 * Math.PI), BRASS.shade);
}

function dial(s: AuraStage) {
  const g = s.back,
    h = WHEEL.thick;
  // Sunk in the brass: its far edge throws a line of shade on it.
  shape(
    g,
    loop(s, () => DIAL + 2, 28, h),
    BRASS.ink,
  );
  shape(
    g,
    loop(s, () => DIAL, 28, h),
    ENAMEL.shade,
  );
  shape(
    g,
    loop(s, () => DIAL - 1, 28, h).map((p) => ({ x: p.x, y: p.y + 1.4 })),
    ENAMEL.base,
  );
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

/** A cog standing on the rim at `a`, its axle toward the fighter. */
function cog(g: G, s: AuraStage, a: number, spin: number, m: Metal) {
  const { r, tooth, half } = COG,
    up = WHEEL.thick + r + tooth * 0.4,
    // On its face: `q` out from the axle at `b`; `d` along the axle.
    at = (b: number, q: number, d: number): Pt => {
      const along = Math.cos(b) * q,
        p = spot(s, a, COG.out + d, up + Math.sin(b) * q);
      return {
        x: p.x - Math.sin(a) * along,
        y: p.y + Math.cos(a) * along * s.flat,
      };
    },
    // The face turned to the camera: outside in front, inside at the back.
    face = nearness(a) > 0 ? half : -half,
    rim = teeth(COG.teeth, r, tooth, spin),
    wheelAt = (d: number, grow = 0) => rim.map((p) => at(p.a, p.r + grow, d)),
    disc = (q: number, d: number, n = 12) =>
      Array.from({ length: n }, (_, i) => at((i / n) * TAU, q, d));
  spotShade(g, s, spot(s, a, COG.out, WHEEL.thick), 20, 0.35);
  // Its thickness: the barrel between the two faces, and each tooth's top,
  // which is most of what shows when it is seen edge-on.
  const barrel = (grow: number, tone: number) => {
    const d = face * (1 + grow * 0.12),
      up = Math.PI / 2,
      q = r + grow;
    shape(
      g,
      [at(up, q, -d), at(up, q, d), at(-up, q, d), at(-up, q, -d)],
      tone,
    );
    for (let i = 0; i < COG.teeth; i++) {
      const [b0, b1] = [rim[i * 4 + 1].a, rim[i * 4 + 2].a],
        top = r + tooth + grow,
        more = grow * 0.07;
      shape(
        g,
        [
          at(b0 - more, top, -d),
          at(b1 + more, top, -d),
          at(b1 + more, top, d),
          at(b0 - more, top, d),
        ],
        tone,
      );
    }
  };
  // Seen square on, the barrel hides behind the face.
  const side = Math.abs(Math.cos(a)) > 0.35;
  shape(g, wheelAt(-face, 1.4), m.ink);
  if (side) barrel(1.4, m.ink);
  shape(g, wheelAt(face, 1.4), m.ink);
  shape(g, wheelAt(-face), m.deep);
  if (side) barrel(0, m.deep);
  shape(g, wheelAt(face), m.base);
  // Light on the upper half of the face, shade low down.
  const crescent = (from: number, q0: number, q1: number) => [
    ...Array.from({ length: 7 }, (_, i) => at(from + (i / 6) * 2.4, q1, face)),
    ...Array.from({ length: 7 }, (_, i) =>
      at(from + 2.4 - (i / 6) * 2.4, q0, face),
    ),
  ];
  shape(g, crescent(0.9, r * 0.72, r * 0.98), m.lit);
  shape(g, crescent(3.9, r * 0.66, r * 0.98), m.shade);
  // Five holes would be specks: one dark hub with a bright axle.
  shape(g, disc(r * 0.46, face), m.ink);
  shape(g, disc(r * 0.26, face, 8), m.lit);
}

export function drawGear(s: AuraStage) {
  const turn = turnAt(s);
  // The cogs go round one way; the wheel they roll on creeps the other.
  const creep = -turn / 4;
  wheel(s, creep);
  dial(s);
  hand(s, turn * 2 - 0.5, 33, 2.2);
  hand(s, turn / 2 + 2.4, 24, 3);
  standingShade(s, 60, 0.36);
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
