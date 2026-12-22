/**
 * Inside the Observatory (chapter 4, panel 7): a tall round room of the
 * Cloud Deck's marble under the plum dome, its slit open to the stars, and
 * the great telescope on its pier, turned up to the left on the moon as it
 * is from outside (heights-dome.ts). A wooden stand lifts whoever looks
 * through it. The sky in the slit is a picture of its own, farther off.
 */
import { FRAME } from "../vale-frame";
import { bloom, css, hash01, ink, mix, pen, type Ctx } from "./brush";
import { lancet, telescopeTube, type TubePart } from "./heights-dome";
import { duskShade, form, groundShade, solid } from "./heights-form";
import { HEIGHTS, type HeightsLight } from "./heights-light";
import { crescentMoon, dome, starField, type Moon } from "./heights-sky";

const { w: W, h: H } = FRAME;
type Pt = [number, number];

/** The room's middle; the ring the dome turns on, and the floor's far edge. */
const MID = 1800;
/** (The eye is low: the ring sags toward the far wall, the floor rises.) */
const ringY = (x: number) => 432 - ((x - MID) / 1000) ** 2 * 90;
const floorY = (x: number) => 742 + ((x - MID) / 1000) ** 2 * 46;

const MOON_CLOSE: Moon = { x: 1012, y: 172, r: 62 };

/** What the slit opens on: high sky, thick with stars, and the moon, close. */
export function slitSky(c: Ctx, light: HeightsLight) {
  const high: HeightsLight = {
    ...light,
    // Looking up: only the top of the evening, no sunset in it.
    sky: [
      [0, light.sky[0][1]],
      [0.6, light.sky[1][1]],
      [1, light.sky[2][1]],
    ],
    glowAt: [-0.3, 1.2],
  };
  dome(c, high);
  starField(c, high, MOON_CLOSE);
  crescentMoon(c, high, MOON_CLOSE);
}

/** A meridian of the dome, from the ring at `x` up toward its crown. */
const meridian = (x: number, steps = 24): Pt[] =>
  Array.from({ length: steps + 1 }, (_, i): Pt => {
    const t = i / steps;
    // The dome leans in slowly at first, then fast: a quarter turn.
    const lean = 1 - Math.cos(t * 0.95);
    return [x + (MID - x) * lean * 1.5, ringY(x) * (1 - t) - 40 * t];
  });

/** The slit's two edges, on the ring. */
const SLIT = [660, 1500] as const;

function domeInside(c: Ctx, light: HeightsLight) {
  const [a, b] = SLIT.map((x) => meridian(x));
  const open = [...a, ...[...b].reverse()];
  const shell = (p: Ctx) => {
    p.beginPath();
    p.rect(0, 0, W, 520);
    open.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    p.closePath();
  };
  c.save();
  shell(c);
  c.clip("evenodd");
  form(
    c,
    (p) => {
      p.beginPath();
      p.rect(0, 0, W, 520);
    },
    { x: 0, y: 0, w: W, h: 520 },
    mix(HEIGHTS.plumDeep, HEIGHTS.plum, 0.35),
    light,
    { grain: 0.35, line: 0, seed: 61, round: 0.5 },
  );
  // Darker up into the crown, a little evening off the slit's edges.
  const g = c.createLinearGradient(0, 0, 0, 440);
  g.addColorStop(0, css(HEIGHTS.plumDeep, 0.75));
  g.addColorStop(1, css(HEIGHTS.plumDeep, 0));
  c.fillStyle = g;
  c.fillRect(0, 0, W, 520);
  bloom(c, SLIT[1] + 60, 250, 420, 330, light.sky[2][1], 0.3);
  // Gilded ribs, and small gold stars between them.
  for (let x = -200; x <= W + 200; x += 200) {
    if (x > SLIT[0] - 60 && x < SLIT[1] + 60) continue;
    const rib = meridian(x);
    for (const [w, col, al] of [
      [7, HEIGHTS.plumDeep, 0.8],
      [4, HEIGHTS.gold, 0.85],
    ] as const) {
      c.beginPath();
      rib.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
      c.lineWidth = pen(w);
      c.strokeStyle = css(col, al);
      c.stroke();
    }
  }
  for (let i = 0; i < 90; i++) {
    const x = hash01(i, 71) * W,
      y = hash01(i, 72) * 380;
    c.beginPath();
    c.arc(x, y, 1.6 + hash01(i, 73) * 2, 0, Math.PI * 2);
    c.fillStyle = css(HEIGHTS.goldLit, 0.6);
    c.fill();
  }
  c.restore();
  // The slit's gilded frame: its two shutters' edges.
  for (const [edge, out] of [
    [a, -1],
    [b, 1],
  ] as const)
    solid(
      c,
      [...edge, ...[...edge].reverse().map(([x, y]): Pt => [x + out * 24, y])],
      HEIGHTS.gold,
      light,
      { grain: 0.3, line: 2.2, round: 0.5, seed: 62 },
    );
}

/** A band that follows the ring, from `up` above it to `down` under it. */
const ringBand = (up: number, down: number): Pt[] => {
  const xs = Array.from({ length: 37 }, (_, i) => i * 100);
  return [
    ...xs.map((x): Pt => [x, ringY(x) - up]),
    ...xs.reverse().map((x): Pt => [x, ringY(x) + down]),
  ];
};

function wall(c: Ctx, light: HeightsLight) {
  const xs = Array.from({ length: 37 }, (_, i) => i * 100);
  solid(
    c,
    [
      ...xs.map((x): Pt => [x, ringY(x)]),
      ...[...xs].reverse().map((x): Pt => [x, floorY(x) + 6]),
    ],
    mix(HEIGHTS.marble, HEIGHTS.marbleShade, 0.55),
    light,
    {
      grain: 0.2,
      line: 0,
      seed: 63,
      round: 0.6,
      pattern: (p) => {
        const rows = 6;
        for (let i = 1; i < rows; i++) {
          const at = (x: number) =>
            ringY(x) + ((floorY(x) - ringY(x)) * i) / rows;
          p.beginPath();
          xs.forEach((x, k) => (k ? p.lineTo(x, at(x)) : p.moveTo(x, at(x))));
          ink(p, 1.6, 0.26);
          for (let x = (i % 2) * 70; x < W; x += 140) {
            const j = x + (hash01(i, x) - 0.5) * 26;
            p.beginPath();
            p.moveTo(j, at(j));
            p.lineTo(j, at(j) - (floorY(j) - ringY(j)) / rows);
            ink(p, 1.3, 0.2);
          }
        }
        // The dome's own shade on the top of the wall.
        const g = p.createLinearGradient(0, 380, 0, 560);
        g.addColorStop(0, css(HEIGHTS.plumDeep, 0.55));
        g.addColorStop(1, css(HEIGHTS.plumDeep, 0));
        p.fillStyle = g;
        p.fillRect(0, 300, W, 300);
      },
    },
  );
  for (const x of [1130, 2580]) lancet(c, x, 566, 62, light);
  chart(c, 880, 508, light);
  solid(c, ringBand(18, 20), HEIGHTS.gold, light, {
    grain: 0.3,
    line: 2.2,
    round: 0.4,
    seed: 64,
  });
}

/** A star chart on plum cloth, hung from the ring by a rod. */
function chart(c: Ctx, x: number, y: number, light: HeightsLight) {
  const w = 128,
    h = 168;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(x + s * (w / 2 - 6), y);
    c.lineTo(x, ringY(x) + 16);
    ink(c, 1.8, 0.6);
  }
  solid(
    c,
    [
      [x - w / 2, y],
      [x + w / 2, y],
      [x + w / 2, y + h - 14],
      [x, y + h],
      [x - w / 2, y + h - 14],
    ],
    HEIGHTS.plumDeep,
    light,
    { grain: 0.5, line: 2, round: 0.5, seed: x },
  );
  const stars = Array.from({ length: 7 }, (_, i): Pt => [
    x - w * 0.34 + (w * 0.68 * i) / 6,
    y + 34 + hash01(i, x) * (h - 78),
  ]);
  c.beginPath();
  stars.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
  c.lineWidth = pen(1.6);
  c.strokeStyle = css(HEIGHTS.gold, 0.6);
  c.stroke();
  for (const [px, py] of stars) {
    c.beginPath();
    c.arc(px, py, 3.6, 0, Math.PI * 2);
    c.fillStyle = css(HEIGHTS.goldLit);
    c.fill();
  }
  solid(
    c,
    [
      [x - w / 2 - 12, y - 6],
      [x + w / 2 + 12, y - 6],
      [x + w / 2 + 12, y + 5],
      [x - w / 2 - 12, y + 5],
    ],
    HEIGHTS.gold,
    light,
    { line: 1.8, grain: 0.2, round: 0.4 },
  );
}

function floor(c: Ctx, light: HeightsLight) {
  const xs = Array.from({ length: 37 }, (_, i) => i * 100);
  solid(
    c,
    [...xs.map((x): Pt => [x, floorY(x)]), [W, H], [0, H]],
    mix(HEIGHTS.marbleShade, HEIGHTS.plum, 0.45),
    light,
    {
      grain: 0.4,
      line: 2.2,
      round: 0.4,
      seed: 66,
      pattern: (p) => {
        // Flags that run to the room's far side.
        for (let k = -16; k <= 16; k++) {
          p.beginPath();
          p.moveTo(MID + k * 96, 740);
          p.lineTo(MID + k * 190, H + 4);
          ink(p, 1.6, 0.3);
        }
        for (const d of [30, 74]) {
          p.beginPath();
          xs.forEach((x, i) => {
            const y = floorY(x) + d;
            if (i) p.lineTo(x, y);
            else p.moveTo(x, y);
          });
          ink(p, 1.6, 0.3);
        }
      },
    },
  );
}

/** Where the tube turns on its pier, and the way it points. */
const PIVOT = { x: 1700, y: 312 };
const AIM = Math.PI + 0.2;
const TUBE: readonly TubePart[] = [
  { from: 60, to: 500, r0: 62, r1: 80 },
  { from: 470, to: 540, r0: 92, r1: 92, gold: true },
  { from: -200, to: 100, r0: 46, r1: 56 },
  { from: 70, to: 112, r0: 70, r1: 70, gold: true },
  { from: -262, to: -190, r0: 24, r1: 24 },
  { from: -214, to: -186, r0: 54, r1: 54, gold: true },
  // The eyepiece, brass.
  { from: -300, to: -256, r0: 30, r1: 26, gold: true },
];

function pier(c: Ctx, light: HeightsLight) {
  const { x, y } = PIVOT;
  // Marble foot, shaft, and the gold fork that holds the tube.
  const block = (w0: number, w1: number, y0: number, y1: number, s: number) =>
    solid(
      c,
      [
        [x - w0 / 2, y0],
        [x + w0 / 2, y0],
        [x + w1 / 2, y1],
        [x - w1 / 2, y1],
      ],
      HEIGHTS.marble,
      light,
      { grain: 0.4, line: 2.4, seed: s },
    );
  block(150, 176, y + 176, 790, 67);
  block(236, 236, 778, 812, 68);
  block(290, 290, 806, 846, 69);
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - 92, y + 184);
      p.lineTo(x + 92, y + 184);
      p.lineTo(x + 40, y + 70);
      p.lineTo(x + 30, y - 4);
      p.arc(x, y, 30, 0, Math.PI, true);
      p.lineTo(x - 40, y + 70);
      p.closePath();
    },
    { x: x - 92, y: y - 30, w: 184, h: 214 },
    HEIGHTS.gold,
    light,
    { grain: 0.3, line: 2.4 },
  );
  c.beginPath();
  c.arc(x, y, 15, 0, Math.PI * 2);
  c.fillStyle = css(HEIGHTS.goldDeep);
  c.fill();
  ink(c, 2, 0.8);
}

/** The stand by the eyepiece: its deck's front edge, and its steps down. */
export const STAND = { x0: 1950, x1: 2300, y: 512 } as const;

function stand(c: Ctx, light: HeightsLight) {
  const { x0, x1, y } = STAND;
  const beam = (pts: Pt[], seed: number, col = HEIGHTS.wood) =>
    solid(c, pts, col, light, {
      wood: Math.abs(pts[0][0] - pts[1][0]) < 30 ? "upright" : 0,
      grain: 0.8,
      line: 2.2,
      lineAlpha: 0.85,
      seed,
    });
  const post = (x: number, top: number, foot: number, w: number, s: number) =>
    beam(
      [
        [x - w / 2, top],
        [x + w / 2, top],
        [x + w / 2, foot],
        [x - w / 2, foot],
      ],
      s,
      HEIGHTS.woodDeep,
    );
  // Its back legs, a cross brace, its front legs.
  post(x0 + 44, y, 790, 16, 71);
  post(x1 - 44, y, 790, 16, 72);
  for (const [a, b] of [
    [x0 + 20, x1 - 24],
    [x1 - 24, x0 + 20],
  ])
    beam(
      [
        [a, y + 60],
        [a, y + 76],
        [b, 806],
        [b, 790],
      ],
      a,
      HEIGHTS.wood,
    );
  post(x0 + 18, y + 10, 836, 22, 73);
  post(x1 - 22, y + 10, 836, 22, 74);
  // A rail along its back, on three posts.
  for (const x of [x0 + 150, x0 + 246, x1 - 12])
    post(x, y - 118, y - 20, 14, x);
  beam(
    [
      [x0 + 140, y - 126],
      [x1, y - 126],
      [x1, y - 108],
      [x0 + 140, y - 108],
    ],
    75,
    HEIGHTS.woodLit,
  );
  // The deck: its top seen thin from down here, and its front board.
  beam(
    [
      [x0 + 26, y - 22],
      [x1 - 14, y - 22],
      [x1 + 6, y],
      [x0 - 6, y],
    ],
    76,
    HEIGHTS.woodLit,
  );
  beam(
    [
      [x0 - 6, y],
      [x1 + 6, y],
      [x1 + 6, y + 26],
      [x0 - 6, y + 26],
    ],
    77,
  );
  // Steps down its right end, on two rails.
  const run = 190,
    drop = 836 - y;
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.6) / 7;
    const sx = x1 + 2 + run * t,
      sy = y + drop * t;
    beam(
      [
        [sx - 34, sy - 8],
        [sx + 34, sy - 8],
        [sx + 40, sy + 8],
        [sx - 28, sy + 8],
      ],
      80 + i,
      HEIGHTS.woodLit,
    );
  }
  for (const off of [-34, 34])
    beam(
      [
        [x1 + off + 0, y + 4],
        [x1 + off + 18, y + 4],
        [x1 + off + 18 + run, 838],
        [x1 + off + run, 838],
      ],
      90 + off,
    );
}

/** An armillary sphere on a small round table, by the wall. */
function armillary(c: Ctx, x: number, foot: number, light: HeightsLight) {
  solid(
    c,
    [
      [x - 9, foot - 120],
      [x + 9, foot - 120],
      [x + 14, foot],
      [x - 14, foot],
    ],
    HEIGHTS.woodDeep,
    light,
    { wood: "upright", line: 2 },
  );
  form(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(x, foot - 122, 76, 13, 0, 0, Math.PI * 2);
    },
    { x: x - 76, y: foot - 135, w: 152, h: 26 },
    HEIGHTS.wood,
    light,
    { line: 2.2, wood: 0 },
  );
  const cy = foot - 206;
  solid(
    c,
    [
      [x - 6, cy + 56],
      [x + 6, cy + 56],
      [x + 26, foot - 122],
      [x - 26, foot - 122],
    ],
    HEIGHTS.gold,
    light,
    { line: 2 },
  );
  form(
    c,
    (p) => {
      p.beginPath();
      p.arc(x, cy, 17, 0, Math.PI * 2);
    },
    { x: x - 17, y: cy - 17, w: 34, h: 34 },
    HEIGHTS.cloth.sky,
    light,
    { line: 2 },
  );
  for (const [rx, turn] of [
    [58, 0],
    [20, 0.4],
    [58 * 0.42, -0.9],
  ]) {
    for (const [w, col] of [
      [8, HEIGHTS.woodDeep],
      [4.6, HEIGHTS.gold],
    ] as const) {
      c.beginPath();
      c.ellipse(x, cy, rx, 58, turn, 0, Math.PI * 2);
      c.lineWidth = pen(w);
      c.strokeStyle = css(col);
      c.stroke();
    }
  }
}

/** Where the Professor nods off: a round rug at the pier's foot. */
const RUG = { x: 1372, y: 838, rx: 210, ry: 34 };

function rug(c: Ctx, light: HeightsLight) {
  const { x, y, rx, ry } = RUG;
  const ring = (k: number) => (p: Ctx) => {
    p.beginPath();
    p.ellipse(x, y, rx * k, ry * k, 0, 0, Math.PI * 2);
  };
  const box = { x: x - rx, y: y - ry, w: rx * 2, h: ry * 2 };
  form(c, ring(1), box, HEIGHTS.cloth.lilac, light, { line: 2.2, seed: 81 });
  form(c, ring(0.8), box, HEIGHTS.cream, light, { line: 0, seed: 82 });
  form(c, ring(0.7), box, HEIGHTS.cloth.rose, light, { line: 0, seed: 83 });
}

export function observatoryRoom(c: Ctx, light: HeightsLight) {
  domeInside(c, light);
  wall(c, light);
  floor(c, light);
  duskShade(
    c,
    (s) => {
      groundShade(s, PIVOT.x, 846, 290, 190, light);
      groundShade(s, STAND.x0 + 18, 836, 40, 120, light);
      groundShade(s, STAND.x1 - 22, 836, 40, 120, light);
      groundShade(s, 2760, 832, 40, 90, light);
      // The tall telescope's own, faint on the wall behind it.
      s.beginPath();
      s.ellipse(PIVOT.x + 330, 470, 330, 60, AIM - Math.PI, 0, Math.PI * 2);
      s.fill();
    },
    12,
  );
  rug(c, light);
  armillary(c, 2760, 832, light);
  stand(c, light);
  pier(c, light);
  for (const part of TUBE) telescopeTube(c, PIVOT.x, PIVOT.y, AIM, part, light);
}
