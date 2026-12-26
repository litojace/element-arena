import { mix } from "../fx-timing";
import { faded } from "../signature/pens";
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
import { GOLD, HAIR, SILK, type Body, type Pose } from "./buffalo-tones";

/**
 * The Golden Buffalo's body (golden-buffalo.ts plays it): a water buffalo
 * from its side, deep in the belly, the sun of the Đông Sơn drums on its
 * flank.
 */
const HOOF = 0x5b3418;
const BELL = { ink: 0x3d2a10, base: 0xb98a34, lit: 0xf6dc8a };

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
  { x: 55, y: -46, beat: 1.2, far: false },
];

const NEAR_FORE = LEGS[3];

function leg(g: G, b: Body, l: Leg, { gait, run, paw }: Pose) {
  const swing = Math.sin(gait + l.beat) * run,
    lift = Math.max(0, Math.cos(gait + l.beat)) * 13 * run,
    // The near foreleg is held out to stamp, the knee high.
    held = !l.far && l.x > 0 ? paw : 0,
    foot = {
      x: l.x + 24 * swing + 0.4 * lift + 32 * held,
      y: -lift - (l.far ? 4 : 0) - 15 * held,
    },
    knee = {
      x: mix(l.x, foot.x, 0.55) + 0.45 * lift + 4 * held,
      y: mix(l.y, foot.y, 0.55) - 9 * held,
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
  { x: 70, y: -44 },
  { x: 46, y: -28 },
  { x: 0, y: -21 },
  { x: -48, y: -25 },
  { x: -88, y: -40 },
];

function trunk(g: G, b: Body, plain: boolean) {
  const p = (q: Pt) => b.at(q.x, q.y),
    shape = (pts: Pt[]) => roundOff(pts, plain ? 2 : 4).map(p);
  solidShape(g, shape(TRUNK), GOLD.base, GOLD.ink, 2 * b.u);
  // The belly's shade, and the light along its back.
  g.fillStyle(GOLD.shade).fillPoints(
    shape([
      { x: -93, y: -50 },
      { x: -50, y: -41 },
      { x: 0, y: -36 },
      { x: 44, y: -43 },
      { x: 70, y: -57 },
      { x: 67, y: -44 },
      { x: 45, y: -29 },
      { x: 0, y: -22.4 },
      { x: -47, y: -26.4 },
      { x: -86, y: -41 },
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
    [q(-2, -3), q(-6, 6), q(-1, 16), q(5, 7), q(2, -3)],
    HAIR,
    GOLD.ink,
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

/** The near foreleg as it is held out: over the chest and the bell, its
 *  shoulder one with the body. */
function stampingLeg(g: G, b: Body, pose: Pose) {
  if (pose.paw < 0.02) return;
  const pen = faded(g, Math.min(1, pose.paw * 5)),
    joint = b.at(NEAR_FORE.x + 1, NEAR_FORE.y - 1);
  leg(pen, b, NEAR_FORE, pose);
  disc(pen.fillStyle(GOLD.base), joint.x, joint.y, 13.4 * b.u);
}

/** All of it but its head, which hangs over what grows at its feet
 *  (buffalo-head.ts). */
export function drawBuffaloBody(g: G, b: Body, pose: Pose, plain: boolean) {
  tail(g, b, pose);
  for (const l of LEGS) leg(g, b, l, pose);
  trunk(g, b, plain);
  saddle(g, b, plain);
  sunMark(g, b, pose.glow, plain);
  collar(g, b, pose.gait, pose.run);
  stampingLeg(g, b, pose);
}
