/**
 * Inside the Sun Atrium, from its doors (sun-atrium.ts), as it really
 * looks once the Glare is gone: deep shade between the columns, green
 * palms, night over the glass roof, and the sunburst window glowing.
 */
import { ATRIUM_BOXES } from "../sun-atrium-places";
import { FRAME } from "../vale-frame";
import {
  blob,
  castShade,
  clamp01,
  css,
  fbm,
  hash01,
  mix,
  rng,
  texture,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { eveningSky, stars } from "./promenade-ends";
import { beam, glassVault } from "./promenade-glass";
import { ionicColumn, marbleBlock, marbleFloor } from "./promenade-marble";
import { GRAYS, PROM } from "./promenade-palette";
import { flowerHeap, pottedPalm } from "./promenade-planting";
import { TAU, crystalStatue, fountain } from "./promenade-props";
import {
  face,
  groundAt,
  inkAt,
  scaleAt,
  see,
  stand,
  viewFrom,
} from "./promenade-view";

/** Air in the hall: its far corners go to warm dusk, not to haze. */
const HALL = viewFrom(1800, { haze: [70, 50, 66], half: 2300, glare: false });
const PLAN = {
  back: 2700,
  columns: 1240,
  tall: 860,
  wall: 2050,
  runway: 420,
  rows: [1060, 1560, 2060, 2560],
} as const;
/** The window, in ground units on the back wall. */
const SUN = { up: 235, r: 960 } as const;
/** Colored glass, deeper than the court's pale prism tints. */
const PANES: readonly RGB[] = [
  [236, 92, 84],
  [244, 142, 62],
  [250, 200, 78],
  [122, 188, 98],
  [72, 172, 194],
  [96, 122, 214],
  [172, 102, 202],
];

export function atriumHall(c: Ctx) {
  const v = HALL;
  eveningSky(
    c,
    FRAME.h,
    [
      [0, PROM.nightHigh],
      [0.6, PROM.nightLow],
      [1, PROM.nightLow],
    ],
    { col: PROM.duskMid, much: 0.2, seed: 63 },
  );
  stars(c, { n: 230, to: 330, seed: 65, a: 0.9 });
  sideWalls(c);
  backWall(c);
  marbleFloor(c, v, {
    runway: PLAN.runway,
    slab: 210,
    edge: PLAN.wall + 40,
    from: v.horizon + 234 * scaleAt(PLAN.back) - 1,
    // The window's light lies on the polish before it.
    shine: (x, d) =>
      0.34 *
      clamp01(1 - Math.hypot(x / 900, (PLAN.back - d) / 1100)) *
      (0.7 + fbm(x / 120, d / 260, 67, 2) * 0.6),
  });
  shades(c);
  glassVault(
    c,
    v,
    {
      span: PLAN.columns,
      foot: PLAN.tall + 90,
      rise: 560,
      ribs: [...PLAN.rows, 620],
    },
    PROM.nightLow,
  );
  furnish(c);
  lightAndDark(c);
}

/** The aisles past the columns: tall blind arches in warm marble. */
function sideWalls(c: Ctx) {
  const v = HALL;
  for (const side of [-1, 1]) {
    const x = side * PLAN.wall;
    face(
      c,
      v,
      [
        [x, 0, 480],
        [x, 1300, 480],
        [x, 1300, PLAN.back],
        [x, 0, PLAN.back],
      ],
      mix(PROM.marbleShade, PROM.bronzeDeep, 0.42),
      0,
    );
    for (let i = 0; i < 4; i++) {
      const d0 = 720 + i * 500,
        d1 = d0 + 340;
      const arch = Array.from(
        { length: 21 },
        (_, k): [number, number, number] => {
          const t = k / 20;
          return [
            x,
            620 + Math.sin(Math.PI * t) * 170,
            d0 + (d1 - d0) * (0.5 - 0.5 * Math.cos(Math.PI * t)),
          ];
        },
      );
      const pts: [number, number, number][] = [
        [x, 40, d0],
        ...arch,
        [x, 40, d1],
      ];
      face(c, v, pts, mix(PROM.bronzeDeep, [44, 30, 46], 0.55), 2);
    }
    for (const up of [40, 900])
      face(
        c,
        v,
        [
          [x, up, 480],
          [x, up + 26, 480],
          [x, up + 26, PLAN.back],
          [x, up, PLAN.back],
        ],
        mix(PROM.gold, PROM.bronzeDeep, 0.4),
        1.2,
      );
  }
}

/** The end wall and its sunburst of stained glass. */
function backWall(c: Ctx) {
  const v = HALL,
    d = PLAN.back,
    s = scaleAt(d);
  const [x0, y0] = see(v, -PLAN.wall - 60, 1500, d),
    [x1, y1] = see(v, PLAN.wall + 60, 0, d);
  // The gable over the wall is glass and night: the wall stops at a cornice.
  trace(c, [
    [x0, y1 + 2],
    [x0, see(v, 0, 980, d)[1]],
    ...Array.from({ length: 31 }, (_, i): [number, number] =>
      see(
        v,
        -Math.cos((Math.PI * i) / 30) * (PLAN.columns + 60),
        980 + Math.sin((Math.PI * i) / 30) * 560,
        d,
      ),
    ),
    [x1, see(v, 0, 980, d)[1]],
    [x1, y1 + 2],
  ]);
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, css(mix(PROM.marbleShade, [70, 50, 66], 0.5)));
  g.addColorStop(1, css(mix(PROM.marbleMid, [96, 62, 62], 0.42)));
  c.fillStyle = g;
  c.fill();
  inkAt(c, 1, 2.2);
  const [cx, cy] = see(v, 0, SUN.up, d);
  const r = SUN.r * s;
  // A deep marble reveal, a gilt ring, then the glass.
  half(c, cx, cy, r + 34, mix(PROM.marble, [120, 80, 74], 0.3));
  half(c, cx, cy, r + 14, PROM.gold);
  half(c, cx, cy, r, PROM.bronzeDeep);
  const rings = [
    [0.27, 0.5],
    [0.515, 0.75],
    [0.765, 0.985],
  ] as const;
  rings.forEach(([q0, q1], ring) => {
    const n = 14 * (ring + 1) * (ring === 2 ? 2 / 3 : 1);
    for (let i = 0; i < n; i++) {
      const a = Math.PI + (i / n) * Math.PI,
        b = a + Math.PI / n;
      c.beginPath();
      c.arc(cx, cy, r * q1, a + 0.008, b - 0.008);
      c.arc(cx, cy, r * q0, b - 0.012, a + 0.012, true);
      c.closePath();
      // Bands of the rainbow outward, each ray a shade of its own.
      const own = hash01(i * 1.3, ring + 5);
      const at = ((i + 0.5) / n) * PANES.length;
      const hue = PANES[(Math.floor(at) + ring * 2) % PANES.length];
      const glow = c.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
      glow.addColorStop(0, css(mix(hue, PROM.goldLit, 0.72)));
      glow.addColorStop(0.6, css(tone(hue, 0.18 + own * 0.2)));
      glow.addColorStop(1, css(tone(hue, own * 0.16 - 0.04)));
      c.fillStyle = glow;
      c.fill();
      inkAt(c, 1, 2.1, 0.85);
    }
  });
  half(c, cx, cy, r * 0.25, [255, 238, 178]);
  half(c, cx, cy, r * 0.15, PROM.white);
  c.fillStyle = css(PROM.gold);
  c.fillRect(cx - r - 34, cy, (r + 34) * 2, 10);
  c.beginPath();
  c.rect(cx - r - 34, cy, (r + 34) * 2, 10);
  inkAt(c, 1, 1.6);
  // The dado under it, in long blocks.
  for (let i = -6; i < 6; i++) {
    c.save();
    c.translate(cx + (i + 0.5) * 118, y1);
    marbleBlock(c, 1, (col) => mix(col, [96, 62, 62], 0.36), {
      x: 0,
      y: 0,
      w: 118,
      h: y1 - cy - 11,
      top: 0,
      seed: 600 + i,
    });
    c.restore();
  }
}
function half(c: Ctx, x: number, y: number, r: number, col: RGB) {
  c.beginPath();
  c.arc(x, y, r, Math.PI, 0);
  c.closePath();
  c.fillStyle = css(col);
  c.fill();
  inkAt(c, 1, 2);
}

const PALMS: readonly (readonly [number, number, number])[] = [
  [-1010, 1330, 540],
  [1010, 1330, 540],
  [-1000, 2330, 520],
  [1000, 2330, 520],
];
const STATUE_AT: readonly (readonly [number, number])[] = [
  [-960, 1830],
  [960, 1830],
];
const FOUNTAIN_AT: readonly (readonly [number, number])[] = [
  [-1560, 1500],
  [1560, 1500],
];

/** Long shade thrown toward the eye by what stands before the window. */
function shades(c: Ctx) {
  const v = HALL;
  castShade(
    c,
    (g) => {
      const long = (x: number, d: number, r: number) => {
        // Away from the window's foot, out along the floor.
        const lean = (x / (PLAN.back - d + 500)) * 420;
        trace(g, [
          see(v, x - r, 0, d),
          see(v, x + r, 0, d),
          see(v, x + r * 1.5 + lean, 0, Math.max(540, d - 420)),
          see(v, x - r * 1.5 + lean, 0, Math.max(540, d - 420)),
        ]);
        g.fill();
      };
      for (const d of PLAN.rows)
        for (const k of [-1, 1]) long(k * PLAN.columns, d, 84);
      for (const [x, d] of PALMS) long(x, d, 64);
      for (const [x, d] of STATUE_AT) long(x, d, 70);
      for (const [x, d] of FOUNTAIN_AT) long(x, d, 170);
    },
    14,
  );
}

/** Columns, palms, statues, fountains and hanging baskets, far to near. */
function furnish(c: Ctx) {
  const v = HALL;
  const things: { d: number; draw(): void }[] = [];
  const put = (d: number, draw: () => void) => things.push({ d, draw });
  for (const side of [-1, 1] as const) {
    put(PLAN.rows[0] + 1, () =>
      beam(c, v, {
        x: side * PLAN.columns,
        up: PLAN.tall,
        h: 90,
        near: 620,
        far: PLAN.back,
      }),
    );
    PLAN.rows.forEach((d, i) =>
      put(d, () =>
        stand(c, v, side * PLAN.columns, d, (s, haze) =>
          ionicColumn(c, s, haze, {
            h: PLAN.tall,
            r: 60,
            side: -side,
            seed: 71 + i * 2 + side,
          }),
        ),
      ),
    );
    for (const d of [1310, 1810, 2310])
      put(d - 1, () =>
        stand(c, v, side * PLAN.columns, d, (s, haze) =>
          basketOnChain(c, s, haze, d),
        ),
      );
  }
  PALMS.forEach(([x, d, h], i) =>
    put(d, () =>
      stand(c, v, x, d, (s, haze) =>
        pottedPalm(c, s, haze, {
          h,
          side: -Math.sign(x),
          tan: false,
          seed: 81 + i,
        }),
      ),
    ),
  );
  STATUE_AT.forEach(([x, d], i) =>
    put(d, () =>
      stand(c, v, x, d, (s, haze) =>
        crystalStatue(c, s, haze, {
          side: -Math.sign(x),
          seed: 91 + i,
          tint: i * 3,
        }),
      ),
    ),
  );
  FOUNTAIN_AT.forEach(([x, d], i) =>
    put(d, () =>
      stand(c, v, x, d, (s, haze) =>
        fountain(c, s, haze, { side: -Math.sign(x), seed: 95 + i }),
      ),
    ),
  );
  things.sort((a, b) => b.d - a.d).forEach(({ draw }) => draw());
}
/** Flowers in a gilt bowl, hung from the beam between two columns. */
function basketOnChain(
  c: Ctx,
  s: number,
  haze: (col: RGB) => RGB,
  seed: number,
) {
  const y = -PLAN.tall + 250;
  for (const k of [-1, 0, 1]) {
    c.beginPath();
    c.moveTo(0, -PLAN.tall);
    c.lineTo(k * 44, y);
    inkAt(c, s, 1.8, 0.7);
  }
  flowerHeap(c, s, haze, { x: 0, y: y + 12, w: 150, h: 70, n: 44, seed });
  c.beginPath();
  c.moveTo(-54, y);
  c.quadraticCurveTo(-44, y + 56, 0, y + 58);
  c.quadraticCurveTo(44, y + 56, 54, y);
  c.closePath();
  c.fillStyle = css(haze(PROM.gold));
  c.fill();
  inkAt(c, s, 2);
}

/** The window's glow on the air, and the near corners left in shade. */
function lightAndDark(c: Ctx) {
  const [cx, cy] = see(HALL, 0, SUN.up + 260, PLAN.back);
  const dark = c.createRadialGradient(cx, cy + 90, 420, cx, cy + 90, 1900);
  dark.addColorStop(0, "rgba(34,20,44,0)");
  dark.addColorStop(0.5, "rgba(34,20,44,0.26)");
  dark.addColorStop(1, "rgba(26,16,40,0.6)");
  c.fillStyle = dark;
  c.fillRect(0, 0, FRAME.w, FRAME.h);
  c.save();
  c.globalCompositeOperation = "lighter";
  blob(c, cx, cy, 760, 420, [255, 176, 96], 0.2);
  // Soft shafts leaving the window, spreading to us.
  const r = rng(97);
  for (let i = 0; i < 9; i++) {
    const a = ((i + 0.5) / 9 - 0.5) * 2.3 + (r() - 0.5) * 0.1;
    const wide = 60 + r() * 70;
    const ex = cx + Math.sin(a) * 1100,
      ey = cy + 210 + Math.cos(a) * 330;
    const g = c.createLinearGradient(cx, cy, ex, ey);
    const hue = PANES[(i * 3) % PANES.length];
    g.addColorStop(0, css(mix(hue, PROM.goldLit, 0.6), 0.11));
    g.addColorStop(1, css(hue, 0));
    trace(c, [
      [cx + Math.sin(a) * 90 - wide * 0.2, cy],
      [cx + Math.sin(a) * 90 + wide * 0.2, cy],
      [ex + wide, ey],
      [ex - wide, ey],
    ]);
    c.fillStyle = g;
    c.fill();
  }
  c.restore();
}

/**
 * Prismell's own rainbow, thrown by the window across the whole floor:
 * seven grays, pearl to stone, in arcs round the window's foot.
 */
export function grayRainbow(c: Ctx) {
  const v = HALL;
  const from = v.horizon + 234 * scaleAt(PLAN.back);
  const inner = 830,
    band = 172;
  texture(c, 0, from, FRAME.w, FRAME.h - from, 1.6, (px, py) => {
    const { x, d } = groundAt(v, px, py);
    const r = Math.hypot(x * 0.8, PLAN.back - d);
    const b = (r - inner) / band;
    if (b < 0 || b >= GRAYS.length) return [0, 0, 0, 0];
    const i = Math.floor(b),
      f = b - i;
    const col = mix(
      GRAYS[i],
      GRAYS[Math.min(GRAYS.length - 1, i + 1)],
      clamp01((f - 0.84) / 0.16) * 0.6,
    );
    const rim = clamp01(Math.min(b, GRAYS.length - b) * 2.6);
    const shimmer = 0.9 + (fbm(x / 90, d / 70, 99, 3) - 0.5) * 0.34;
    const side = clamp01((PLAN.wall - Math.abs(x)) / 260);
    return [...tone(col, (shimmer - 0.9) * 0.5), 255 * 0.76 * rim * side] as [
      number,
      number,
      number,
      number,
    ];
  });
  cutOut(c, furnish);
}
/** Take what `draw` paints out of the picture: it stands before it. */
function cutOut(c: Ctx, draw: (cut: Ctx) => void) {
  const { width, height, ownerDocument } = c.canvas;
  const canvas = ownerDocument.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const cut = canvas.getContext("2d");
  if (!cut) throw new Error(`cutOut: no 2D context at ${width}×${height}`);
  cut.setTransform(c.getTransform());
  draw(cut);
  c.save();
  c.resetTransform();
  c.globalCompositeOperation = "destination-out";
  c.drawImage(canvas, 0, 0);
  c.restore();
}
/** The same light in the air, for in front of the cast: barely there. */
export function grayRainbowAir(c: Ctx) {
  const cx = 1800,
    cy = 1010,
    outer = 1290,
    band = 62;
  texture(c, 0, 0, FRAME.w, FRAME.h, 6, (px, py) => {
    const b = (outer - Math.hypot((px - cx) * 0.72, (py - cy) * 1.3)) / band;
    if (b < 0 || b >= GRAYS.length) return [0, 0, 0, 0];
    const i = Math.floor(b);
    const rim = clamp01(Math.min(b, GRAYS.length - b) * 0.9);
    const ends = clamp01((FRAME.h - py) / 260) * clamp01(py / 60);
    return [
      ...mix(GRAYS[i], GRAYS[Math.min(GRAYS.length - 1, i + 1)], b - i),
      255 * 0.3 * rim * ends,
    ] as [number, number, number, number];
  });
}

/** Prismell's shine, all the way up: the hall lost in white. */
export function atriumGlare(c: Ctx) {
  c.fillStyle = css(PROM.white, 0.56);
  c.fillRect(0, 0, FRAME.w, FRAME.h);
  const g = c.createRadialGradient(1980, 460, 120, 1980, 460, 1900);
  g.addColorStop(0, css(PROM.white, 0.96));
  g.addColorStop(0.35, css(PROM.glareHaze, 0.66));
  g.addColorStop(1, css(PROM.glareHaze, 0.12));
  c.fillStyle = g;
  c.fillRect(0, 0, FRAME.w, FRAME.h);
}

/** A bronze door leaf's edge, standing open beside the eye. */
export function nearDoor(c: Ctx) {
  const { w, h } = ATRIUM_BOXES.door;
  const leaf: [number, number][] = [
    [0, -10],
    [w - 90, -10],
    [w - 90, h + 10],
    [0, h + 10],
  ];
  trace(c, leaf);
  const g = c.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, css(PROM.bronzeDeep));
  g.addColorStop(0.7, css(tone(PROM.bronze, -0.2)));
  g.addColorStop(1, css(PROM.bronze));
  c.fillStyle = g;
  c.fill();
  inkAt(c, 1.6, 2.6);
  // Its thickness, lit from the hall.
  trace(c, [
    [w - 90, -10],
    [w - 34, -10],
    [w - 34, h + 10],
    [w - 90, h + 10],
  ]);
  const edge = c.createLinearGradient(w - 90, 0, w - 34, 0);
  edge.addColorStop(0, css(PROM.gold));
  edge.addColorStop(0.6, css(PROM.goldLit));
  edge.addColorStop(1, css(PROM.goldShade));
  c.fillStyle = edge;
  c.fill();
  inkAt(c, 1.6, 2.6);
  for (let row = 0; row < 3; row++) {
    const y = 34 + row * 296;
    for (const [inset, k] of [
      [0, -0.24],
      [15, 0.06],
    ] as const) {
      c.beginPath();
      c.rect(22 + inset, y + inset, w - 140 - inset * 2, 256 - inset * 2);
      c.fillStyle = css(tone(PROM.bronze, k - 0.16));
      c.fill();
      inkAt(c, 1.5, 2);
    }
    const mx = 22 + (w - 140) / 2,
      my = y + 128;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      trace(c, [
        [mx + Math.cos(a - 0.14) * 28, my + Math.sin(a - 0.14) * 28],
        [mx + Math.cos(a) * 66, my + Math.sin(a) * 66],
        [mx + Math.cos(a + 0.14) * 28, my + Math.sin(a + 0.14) * 28],
      ]);
      c.fillStyle = css(i % 2 ? PROM.gold : PROM.goldLit);
      c.fill();
      inkAt(c, 1.3, 1.7);
    }
    c.beginPath();
    c.arc(mx, my, 26, 0, TAU);
    c.fillStyle = css(PROM.gold);
    c.fill();
    inkAt(c, 1.4, 2);
  }
  // Studs down the edge.
  for (let y = 60; y < h; y += 110) {
    c.beginPath();
    c.arc(w - 62, y, 9, 0, TAU);
    c.fillStyle = css(PROM.goldShade);
    c.fill();
    inkAt(c, 1.4, 1.8);
  }
}
