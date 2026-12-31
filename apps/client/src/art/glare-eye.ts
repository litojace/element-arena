/**
 * Glare's eye (owner, 24 Nov 2026: the old flat ring above the shell was
 * hard to see and often sat under the boss bar): a pearl eye in a disc of
 * dark cut glass with a gilt rim, like Prismell's own shell and window. It
 * opens over the wind-up, its gilt rays grow, a ring fills clockwise, and
 * the last third it pulses pink: look away before it is wide open.
 */
import type Phaser from "phaser";
import { GLARE_LATE } from "../../../../packages/shared/src/raid-prismatail";
import {
  GILT,
  LEAD,
  type Material,
  type Point,
  type Quad,
  facingSun,
  fillFacet,
  tone,
} from "./cut-facets";

type G = Phaser.GameObjects.Graphics;
const TAU = Math.PI * 2;
/** The disc's half width and height, and its rim. */
const DISC = { x: 92, y: 56, rim: 9 } as const;
const NIGHT: Material = { shade: 0x17122a, body: 0x2c2549, shine: 0x6a62a0 };
const PEARL: Material = { shade: 0xb9a9b4, body: 0xfff6e6, shine: 0xffffff };
const AMBER: Material = { shade: 0x8f4a0c, body: 0xf5a225, shine: 0xffe59a };
const ROSE: Material = { shade: 0x9c2747, body: 0xff6f8f, shine: 0xffd0da };
const PUPIL = 0x24163a;
/** The eye's half width, and its half height wide open. */
const LIDS = { x: 70, y: 39, slices: 16 } as const;
const RAYS = 14;

export function drawGlareEye(
  g: G,
  x: number,
  y: number,
  progress: number,
  time: number,
) {
  const late = progress > GLARE_LATE;
  // Under 3 a second, for players sensitive to flashing light.
  const pulse = late ? 0.5 + 0.5 * Math.sin(time * 16) : 0;
  const lids = late ? ROSE : GILT;
  const round = (angle: number, rx: number, ry: number): Point => [
    x + Math.cos(angle) * rx,
    y + Math.sin(angle) * ry,
  ];
  drawRays(g, round, progress, pulse);
  drawDisc(g, round);
  drawTimer(g, round, progress, late);
  const half = LIDS.y * (0.3 + 0.7 * progress);
  drawPearl(g, x, y, half, lids);
  drawIris(g, round, Math.min(27, half - 3), progress, pulse);
}

type Round = (angle: number, rx: number, ry: number) => Point;

/** Gilt spikes, each a lit side and a shaded one, longer as it opens. */
function drawRays(g: G, round: Round, progress: number, pulse: number) {
  const reach = 1.08 + progress * 0.34 + pulse * 0.08,
    alpha = 0.45 + progress * 0.55;
  for (let i = 0; i < RAYS; i++) {
    const a = ((i + 0.5) / RAYS) * TAU,
      wide = 0.075;
    const tip = round(a, DISC.x * reach, DISC.y * reach * 1.12),
      foot = round(a, DISC.x, DISC.y);
    for (const side of [-1, 1]) {
      const edge = round(a + side * wide, DISC.x, DISC.y);
      const lean = facingSun(-Math.sin(a) * side, Math.cos(a) * side);
      const color = tone(GILT, lean * 0.9 + 0.1);
      fillFacet(g, [foot, edge, tip, tip], [color, color], alpha);
    }
  }
}

/** Dark cut glass in a gilt rim. */
function drawDisc(g: G, round: Round) {
  const parts = 32,
    { rim } = DISC;
  const [cx, cy] = [round(0, 0, 0)[0], round(0, 0, 0)[1]];
  g.fillStyle(LEAD, 1).fillEllipse(cx, cy, (DISC.x + 3) * 2, (DISC.y + 3) * 2);
  const ring = (
    k: number,
    r0: number,
    r1: number,
    m: Material,
    facing: number,
  ) => {
    const from = (k / parts) * TAU,
      to = ((k + 1) / parts) * TAU;
    const at: Quad = [
      round(from, DISC.x - r0, DISC.y - r0),
      round(to, DISC.x - r0, DISC.y - r0),
      round(to, DISC.x - r1, DISC.y - r1),
      round(from, DISC.x - r1, DISC.y - r1),
    ];
    const color = tone(m, facing);
    fillFacet(g, at, [color, color], 1);
  };
  for (let k = 0; k < parts; k++) {
    const mid = ((k + 0.5) / parts) * TAU,
      out = facingSun(Math.cos(mid), Math.sin(mid));
    ring(k, 0, rim * 0.55, GILT, out);
    ring(k, rim * 0.55, rim, GILT, -out);
    // The glass slopes down to the eye: its far side takes the light.
    ring(k, rim + 1.5, rim + 13, NIGHT, -out * 0.9);
    ring(k, rim + 13, DISC.y, NIGHT, (k % 2 ? 0.16 : -0.3) - out * 0.3);
  }
}

/** The wind-up, filling clockwise round the rim. */
function drawTimer(g: G, round: Round, progress: number, late: boolean) {
  const parts = 48,
    r = DISC.rim / 2;
  for (let k = 0; k < parts; k++) {
    const from = k / parts;
    if (from >= progress) break;
    const to = Math.min(progress, (k + 1) / parts);
    const [a, b] = [from, to].map((t) => t * TAU - Math.PI / 2) as [
      number,
      number,
    ];
    const at: Quad = [
      round(a, DISC.x - r + 3, DISC.y - r + 3),
      round(b, DISC.x - r + 3, DISC.y - r + 3),
      round(b, DISC.x - r - 3, DISC.y - r - 3),
      round(a, DISC.x - r - 3, DISC.y - r - 3),
    ];
    const color = late ? ROSE.shine : GILT.shine;
    fillFacet(g, at, [color, color], 1);
  }
}

/** The white of the eye, a ball in the shade of its upper lid, and both lids. */
function drawPearl(g: G, x: number, y: number, half: number, lids: Material) {
  const { slices } = LIDS;
  const edge = (i: number, grow: number) => {
    const t = -1 + (2 * i) / slices;
    return {
      x: x + t * (LIDS.x + grow),
      h: (1 - t * t) * (half + grow) + grow * 0.35,
    };
  };
  const band = (
    grow: number,
    from: number,
    to: number,
    color: (side: number) => number,
  ) => {
    for (let i = 0; i < slices; i++) {
      const [l, r] = [edge(i, grow), edge(i + 1, grow)];
      const c = color((i + 0.5) / slices);
      fillFacet(
        g,
        [
          [l.x, y + l.h * from],
          [r.x, y + r.h * from],
          [r.x, y + r.h * to],
          [l.x, y + l.h * to],
        ],
        [c, c],
        1,
      );
    }
  };
  band(8, -1, 1, () => LEAD);
  band(5.5, -1, 0, (s) => tone(lids, 0.75 - s * 0.5));
  band(5.5, 0, 1, (s) => tone(lids, -0.25 - s * 0.5));
  // Down the ball: the lid's shadow, then light, then its turning away.
  const rows = [-0.95, -0.2, 0.35, 0.1, -0.35];
  rows.forEach((facing, i) =>
    band(0, -1 + (2 * i) / rows.length, -1 + (2 * (i + 1)) / rows.length, (s) =>
      tone(PEARL, facing - Math.abs(s - 0.5) * 0.9),
    ),
  );
}

/** An amber iris cut like a gem, a pupil that shrinks in the light, two glints. */
function drawIris(
  g: G,
  round: Round,
  r: number,
  progress: number,
  pulse: number,
) {
  if (r <= 4) return;
  const [cx, cy] = round(0, 0, 0);
  g.fillStyle(PUPIL, 1).fillCircle(cx, cy, r + 2);
  const cuts = 12,
    inner = r * 0.62;
  for (let k = 0; k < cuts; k++) {
    const from = (k / cuts) * TAU,
      to = ((k + 1) / cuts) * TAU,
      mid = (from + to) / 2;
    const out = facingSun(Math.cos(mid), Math.sin(mid));
    const [rim, cup] = [tone(AMBER, out * 0.9), tone(AMBER, 0.15 - out * 0.8)];
    const [a, b, c, d] = [
      round(from, r, r),
      round(to, r, r),
      round(to, inner, inner),
      round(from, inner, inner),
    ];
    fillFacet(g, [a, b, c, d], [rim, rim], 1);
    fillFacet(g, [d, c, [cx, cy], [cx, cy]], [cup, cup], 1);
  }
  const pupil = r * (0.5 - 0.16 * progress);
  g.fillStyle(PUPIL, 1).fillCircle(cx, cy, pupil);
  g.fillStyle(0xffffff, 0.35 * pulse).fillCircle(cx, cy, pupil * 0.7);
  g.fillStyle(0xffffff, 0.95).fillCircle(cx - r * 0.36, cy - r * 0.4, r * 0.2);
  g.fillStyle(0xffffff, 0.6).fillCircle(cx + r * 0.38, cy + r * 0.4, r * 0.1);
}
