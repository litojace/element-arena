import { mix } from "../fx-timing";
import {
  arc,
  disc,
  limb,
  roundOff,
  solidShape,
  TAU,
  turned,
  type G,
  type Pt,
} from "../signature/shapes";

/**
 * The Golden Buffalo itself (golden-buffalo.ts plays it): a water buffalo
 * from its side, its face turned to the player, horns like a moon lying on
 * its back, the sun of the Đông Sơn drums on its flank.
 */
const GOLD = {
  ink: 0x5a2c08,
  base: 0xf2b43a,
  lit: 0xffe594,
  shade: 0xcf8426,
  far: 0xb06a1e,
};
const HORN = { ink: 0x4a2a12, base: 0xfff0cc, shade: 0xd9b27a };
const HOOF = 0x5b3418;
const SILK = { ink: 0x5a0f14, base: 0xd8342f, lit: 0xff7a5a };
const BELL = { ink: 0x3d2a10, base: 0xb98a34, lit: 0xf6dc8a };

/** Where a point of the buffalo is on the screen, and how long a unit is. */
export interface Body {
  at: (x: number, y: number) => Pt;
  u: number;
}
/** How it stands at a moment. */
export interface Pose {
  /** Where in its gallop it is (radians), and how much of one it does. */
  gait: number;
  run: number;
  /** How high its near forefoot is held (0 to 1). */
  paw: number;
  /** How far its head is turned down (radians; up is negative). */
  toss: number;
  /** How bright the drum's sun on its flank burns (0 to 1). */
  glow: number;
}

/** Hip to hoof: `x` where it hangs, `y` where it leaves the body. */
interface Leg {
  x: number;
  y: number;
  /** Its place in the gallop. */
  beat: number;
  far: boolean;
}
const LEGS: Leg[] = [
  { x: -58, y: -44, beat: 2.6, far: true },
  { x: 32, y: -42, beat: 0.4, far: true },
  { x: -76, y: -46, beat: 3.4, far: false },
  { x: 50, y: -44, beat: 1.2, far: false },
];

function leg(g: G, b: Body, l: Leg, { gait, run, paw }: Pose) {
  const swing = Math.sin(gait + l.beat) * run,
    lift =
      Math.max(0, Math.cos(gait + l.beat)) * 13 * run +
      (!l.far && l.x > 0 ? 17 * paw : 0),
    foot = { x: l.x + 24 * swing + 0.4 * lift, y: -lift - (l.far ? 4 : 0) },
    knee = {
      x: mix(l.x, foot.x, 0.55) + 0.45 * lift,
      y: mix(l.y, foot.y, 0.55),
    },
    p = ({ x, y }: Pt) => b.at(x, y);
  solidShape(
    g,
    limb(
      [p(l), p(knee), p({ x: foot.x, y: foot.y - 5 })],
      (k) => mix(12, 6.6, Math.min(1, k * 1.4)) * b.u,
      8,
    ),
    l.far ? GOLD.far : GOLD.base,
    GOLD.ink,
    1.8 * b.u,
  );
  solidShape(
    g,
    [
      p({ x: foot.x - 7, y: foot.y - 8 }),
      p({ x: foot.x + 7, y: foot.y - 8 }),
      p({ x: foot.x + 9.5, y: foot.y }),
      p({ x: foot.x - 8, y: foot.y }),
    ],
    HOOF,
    GOLD.ink,
    1.4 * b.u,
  );
}

const TRUNK: Pt[] = [
  { x: -96, y: -66 },
  { x: -84, y: -84 },
  { x: -52, y: -89 },
  { x: -14, y: -85 },
  { x: 24, y: -95 },
  { x: 52, y: -90 },
  { x: 74, y: -74 },
  { x: 70, y: -46 },
  { x: 46, y: -33 },
  { x: 0, y: -28 },
  { x: -48, y: -32 },
  { x: -88, y: -42 },
];

function trunk(g: G, b: Body, plain: boolean) {
  const p = (q: Pt) => b.at(q.x, q.y),
    shape = (pts: Pt[]) => roundOff(pts, plain ? 2 : 4).map(p);
  solidShape(g, shape(TRUNK), GOLD.base, GOLD.ink, 2 * b.u);
  // The belly's shade, and the light along its back.
  g.fillStyle(GOLD.shade).fillPoints(
    shape([
      { x: -93, y: -52 },
      { x: -50, y: -46 },
      { x: 0, y: -42 },
      { x: 44, y: -48 },
      { x: 70, y: -58 },
      { x: 67, y: -46 },
      { x: 45, y: -34 },
      { x: 0, y: -29.4 },
      { x: -47, y: -33.4 },
      { x: -86, y: -43 },
    ]),
    true,
  );
  g.fillStyle(GOLD.lit).fillPoints(
    shape([
      { x: -86, y: -76 },
      { x: -78, y: -83 },
      { x: -50, y: -87 },
      { x: -14, y: -83 },
      { x: 24, y: -92.6 },
      { x: 50, y: -88 },
      { x: 40, y: -84 },
      { x: 20, y: -86 },
      { x: -14, y: -77 },
      { x: -52, y: -81 },
    ]),
    true,
  );
}

/** A silk cloth over its back, gold at the hem. */
function saddle(g: G, b: Body, plain: boolean) {
  const p = (x: number, y: number) => b.at(x, y),
    hem = [p(28, -58), p(14, -53), p(-4, -51), p(-22, -52), p(-34, -57)];
  solidShape(
    g,
    [p(-30, -87.6), p(-14, -86), p(6, -90), p(24, -95), ...hem],
    SILK.base,
    SILK.ink,
    1.4 * b.u,
  );
  g.lineStyle(4.4 * b.u, SILK.ink).strokePoints(hem);
  g.lineStyle(2.6 * b.u, 0xffcf4a).strokePoints(hem);
  if (plain) return;
  g.fillStyle(SILK.lit).fillPoints(
    [p(-27, -86), p(-14, -84), p(6, -88), p(22, -92), p(22, -88), p(5, -83)],
    true,
  );
}

/** The drum's sun on its flank: rings, and fourteen rays. */
function sunMark(g: G, b: Body, glow: number, plain: boolean) {
  const c = b.at(-62, -61),
    r = 17 * b.u,
    ring = (k: number) => arc(c, r * k, r * k, 0, TAU, plain ? 18 : 28);
  if (glow > 0)
    for (const k of plain ? [1.6] : [1.9, 1.6, 1.35]) {
      g.fillStyle(0xfff1b0, 0.16 * glow);
      disc(g, c.x, c.y, r * k);
    }
  g.lineStyle(1.7 * b.u, GOLD.ink, 0.85).strokePoints(ring(1));
  g.lineStyle(1.2 * b.u, GOLD.ink, 0.7).strokePoints(ring(0.78));
  const rays = plain ? 8 : 14;
  g.fillStyle(glow > 0.5 ? 0xfffbe0 : SILK.base);
  g.fillPoints(
    Array.from({ length: rays * 2 }, (_, i) => {
      const a = (i / (rays * 2)) * TAU,
        d = r * (i % 2 ? 0.3 : 0.7);
      return { x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d };
    }),
    true,
  );
}

function tail(g: G, b: Body, { gait, run, toss }: Pose) {
  const s = 8 * Math.sin(gait * 0.8 + toss * 4),
    p = (x: number, y: number) => b.at(x, y),
    line = [
      p(-90, -76),
      p(-102 - 8 * run, -70 - 12 * run),
      p(-106 - 12 * run, -52 - 24 * run + s * 0.3),
      p(-104 - 16 * run + s * 0.5, -36 - 34 * run + s),
    ];
  solidShape(
    g,
    limb(line, (k) => mix(3, 1.8, k) * b.u, 9),
    GOLD.shade,
    GOLD.ink,
    1.4 * b.u,
  );
  const q = turned(line[3], (-s * Math.PI) / 60 + 1.1 * run, b.u);
  solidShape(
    g,
    [q(-2, -2), q(-5, 6), q(-1, 15), q(4, 7), q(2, -2)],
    SILK.base,
    SILK.ink,
    1.2 * b.u,
  );
}

/** Its red silk collar and the bronze bell whose sound it ran to. */
function collar(g: G, b: Body, gait: number, run: number) {
  const p = (x: number, y: number) => b.at(x, y),
    band = [p(48, -90), p(46, -66), p(56, -42), p(66, -34)];
  solidShape(
    g,
    limb(band, () => 3.6 * b.u, 10),
    SILK.base,
    SILK.ink,
    1.3 * b.u,
  );
  const q = turned(p(66, -36), 0.5 * run * Math.sin(gait * 1.3), b.u);
  solidShape(
    g,
    [q(-4, 0), q(4, 0), q(6, 9), q(9, 15), q(-9, 15), q(-6, 9)],
    BELL.base,
    BELL.ink,
    1.4 * b.u,
  );
  g.fillStyle(BELL.lit).fillPoints(
    [q(-2.6, 1.4), q(0, 1.4), q(-1, 9), q(-5, 13.6)],
    true,
  );
  const clap = q(0, 17);
  disc(g.fillStyle(BELL.ink), clap.x, clap.y, 2.6 * b.u);
}

/** The face, turned to the player. */
function head(g: G, b: Body, { toss }: Pose, plain: boolean) {
  // It drops its head to swing it: the horns stay under the rider's bar.
  const p = turned(b.at(93, -59 + 38 * Math.abs(toss)), toss, b.u),
    both = (draw: (x: (v: number) => number) => void) => {
      for (const way of [-1, 1]) draw((v) => v * way);
    };
  // Ears, under the horns.
  both((x) => {
    solidShape(
      g,
      roundOff(
        [p(x(15), -6), p(x(28), -9), p(x(37), -2), p(x(27), 4), p(x(16), 2)],
        3,
      ),
      GOLD.shade,
      GOLD.ink,
      1.5 * b.u,
    );
  });
  // The horns: out, up, and in again.
  both((x) => {
    const line = [
      p(x(7), -14),
      p(x(27), -15),
      p(x(43), -24),
      p(x(45), -37),
      p(x(35), -45),
    ];
    solidShape(
      g,
      limb(line, (k) => mix(7.4, 0.5, k ** 1.3) * b.u, plain ? 9 : 14),
      HORN.base,
      HORN.ink,
      1.8 * b.u,
    );
    if (plain) return;
    for (const k of [0.22, 0.36, 0.5, 0.64]) {
      const c = limb(line, (q) => mix(7.4, 0.5, q ** 1.3) * b.u, 50),
        i = Math.round(k * 50);
      g.lineStyle(1.1 * b.u, HORN.shade).strokePoints([c[i], c[101 - i]]);
    }
  });
  solidShape(
    g,
    roundOff(
      [
        p(-16, -17),
        p(0, -20),
        p(16, -17),
        p(20, -2),
        p(14, 14),
        p(16, 27),
        p(0, 34),
        p(-16, 27),
        p(-14, 14),
        p(-20, -2),
      ],
      plain ? 2 : 4,
    ),
    GOLD.base,
    GOLD.ink,
    1.9 * b.u,
  );
  // Light on its brow, a tuft between the horns.
  g.fillStyle(GOLD.lit).fillPoints(
    roundOff(
      [p(-10, -13), p(0, -16), p(9, -13), p(4, 2), p(0, 13), p(-5, 2)],
      3,
    ),
    true,
  );
  solidShape(
    g,
    [
      p(-8, -19),
      p(-4, -11),
      p(-1, -15),
      p(3, -8),
      p(5, -15),
      p(9, -18),
      p(0, -22),
    ],
    SILK.base,
    SILK.ink,
    1.1 * b.u,
  );
  // The muzzle, its nostrils and a gold ring.
  solidShape(
    g,
    roundOff(
      [p(-14, 18), p(0, 14), p(14, 18), p(15, 27), p(0, 33), p(-15, 27)],
      plain ? 2 : 4,
    ),
    0xffe2b4,
    GOLD.ink,
    1.2 * b.u,
  );
  g.fillStyle(GOLD.ink);
  both((x) => {
    const n = p(x(6), 20.5);
    g.fillEllipse(n.x, n.y, 4.6 * b.u, 3.6 * b.u, 10);
  });
  g.lineStyle(3.4 * b.u, GOLD.ink).strokePoints(
    arc(p(0, 24), 5 * b.u, 5.4 * b.u, 0.1, Math.PI - 0.1, 9),
  );
  g.lineStyle(1.7 * b.u, 0xffd23c).strokePoints(
    arc(p(0, 24), 5 * b.u, 5.4 * b.u, 0.1, Math.PI - 0.1, 9),
  );
  // Eyes that mean it, under a set brow.
  both((x) => {
    const e = p(x(10.5), 3);
    g.fillStyle(0x2a1206).fillEllipse(e.x, e.y, 8.4 * b.u, 9.6 * b.u, 16);
    const w = p(x(10.5) - 1.6, 1);
    disc(g.fillStyle(0xffffff), w.x, w.y, 1.9 * b.u);
    solidShape(
      g,
      [p(x(4), -1), p(x(16), -7), p(x(17), -4), p(x(5), 2)],
      GOLD.ink,
      GOLD.ink,
      0.6 * b.u,
    );
  });
}

export function drawBuffalo(g: G, b: Body, pose: Pose, plain: boolean) {
  tail(g, b, pose);
  for (const l of LEGS) leg(g, b, l, pose);
  trunk(g, b, plain);
  saddle(g, b, plain);
  sunMark(g, b, pose.glow, plain);
  collar(g, b, pose.gait, pose.run);
  head(g, b, pose, plain);
}
