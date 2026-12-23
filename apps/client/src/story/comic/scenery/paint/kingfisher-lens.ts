/**
 * One pane of the Sun Atrium's great window through Halcyra's lens (chapter
 * 5, the page plan's `the-kingfisher`; backdrops/promenade.ts lays it over
 * the boulevard out of focus): a kingfisher in leaded glass, which is
 * Halcyra, with the light behind it.
 */
import { FRAME } from "../vale-frame";
import {
  bloom,
  castShade,
  css,
  fbm,
  grain,
  hash01,
  hex,
  mix,
  pen,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { brass } from "./brass";
import { PROM } from "./promenade-palette";
import { TAU, glint } from "./promenade-props";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { rod } from "./gardens-build";

type Spot = readonly [number, number];
/** The lens in the frame: low, so words fit over it. */
const LENS = { x: 2130, y: 590, r: 408, ring: 44 } as const;
/** Where the light behind the glass is strongest: behind its head. */
const SUN: Spot = [6, -84];

const LEAD: RGB = hex("#4a3427");
const GLASS = {
  blue: hex("#4f74e8"),
  blueLit: hex("#8fb2ff"),
  navy: hex("#2c3f94"),
  belly: hex("#ef7a3c"),
  cheek: hex("#f7f1e4"),
  blush: hex("#f293a8"),
  beak: hex("#bfe4f7"),
  branch: hex("#b9824a"),
  leaf: hex("#7db564"),
  water: [hex("#8fd3e0"), hex("#5fb4d0"), hex("#4594bd")],
  rays: [hex("#ffe9a8"), hex("#ffd0a0"), hex("#fff3cf"), hex("#f9c4bd")],
} as const;

/** A piece of glass: streaked, brighter toward the sun behind it, leaded. */
function piece(c: Ctx, path: (c: Ctx) => void, col: RGB, lead = 6) {
  path(c);
  grain(c, { x: -430, y: -430, w: 860, h: 860 }, 2, (x, y) => {
    const far = Math.hypot(x - SUN[0], y - SUN[1]) / 420;
    const streak = (fbm(x / 60 + y / 210, y / 26, 23, 3) - 0.5) * 0.34;
    const seed = fbm(x / 7, y / 7, 29, 2) > 0.74 ? 0.12 : 0;
    const lit = Math.max(0, 0.42 - far * 0.42);
    return tone(mix(col, PROM.white, lit), streak + seed - far * 0.12);
  });
  path(c);
  leading(c, lead);
}
/** The lead between two pieces: dark, a hair of light along its ridge. */
function leading(c: Ctx, w: number) {
  c.lineJoin = "round";
  rod(c, w, css(LEAD));
  rod(c, w * 0.26, css(mix(LEAD, PROM.goldLit, 0.5), 0.8));
}
const shape = (pts: readonly Spot[]) => (c: Ctx) => trace(c, pts);

/** Rays of pale glass out of the sun, each cut once across. */
function rays(c: Ctx) {
  const n = 20;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + 0.07,
      b = ((i + 1) / n) * TAU + 0.07,
      cut = 190 + hash01(i, 3) * 90;
    const at = (t: number, q: number): Spot => [
      SUN[0] + Math.cos(t) * q,
      SUN[1] + Math.sin(t) * q,
    ];
    const col = GLASS.rays[i % GLASS.rays.length]!;
    piece(c, shape([at(a, 20), at(a, cut), at(b, cut), at(b, 20)]), col, 5);
    piece(
      c,
      shape([at(a, cut), at(a, 620), at(b, 620), at(b, cut)]),
      tone(col, -0.12),
      5,
    );
  }
}

/** The pond along the foot, in three ripples. */
function water(c: Ctx) {
  GLASS.water.forEach((col, i) => {
    const y = 236 + i * 54;
    piece(
      c,
      (g) => {
        g.beginPath();
        g.moveTo(-430, y);
        for (let k = 0; k < 5; k++)
          g.quadraticCurveTo(
            -430 + (k + 0.5) * 172,
            y + (k % 2 ? 26 : -26),
            -430 + (k + 1) * 172,
            y,
          );
        g.lineTo(430, 430);
        g.lineTo(-430, 430);
        g.closePath();
      },
      col,
    );
  });
}

function branch(c: Ctx) {
  piece(
    c,
    (g) => {
      g.beginPath();
      g.moveTo(-430, 206);
      g.quadraticCurveTo(-160, 158, 90, 178);
      g.quadraticCurveTo(190, 186, 262, 148);
      g.quadraticCurveTo(204, 214, 88, 212);
      g.quadraticCurveTo(-170, 200, -430, 248);
      g.closePath();
    },
    GLASS.branch,
  );
  for (const [x, y, turn] of [
    [262, 140, -0.7],
    [206, 170, 0.5],
    [-226, 172, -2.3],
  ] as const) {
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(34, -28, 78, 0);
    c.quadraticCurveTo(34, 28, 0, 0);
    c.closePath();
    const g = c.createLinearGradient(0, -20, 0, 20);
    g.addColorStop(0, css(mix(GLASS.leaf, PROM.white, 0.4)));
    g.addColorStop(1, css(GLASS.leaf));
    c.fillStyle = g;
    c.fill();
    leading(c, 5);
    c.restore();
  }
}

/** One of the crest's vanes: its foot's two ends, its tip, and how far each
 *  side swells out on the way there. */
interface Vane {
  foot: readonly [Spot, Spot];
  tip: Spot;
  swell: readonly [Spot, Spot];
}
const CREST: readonly Vane[] = [
  {
    foot: [
      [-10, -160],
      [62, -150],
    ],
    tip: [22, -292],
    swell: [
      [-34, -218],
      [62, -214],
    ],
  },
  {
    foot: [
      [-58, -120],
      [24, -160],
    ],
    tip: [-72, -284],
    swell: [
      [-104, -206],
      [2, -226],
    ],
  },
  {
    foot: [
      [-82, -70],
      [-28, -150],
    ],
    tip: [-168, -222],
    swell: [
      [-142, -122],
      [-76, -200],
    ],
  },
];

/** Broad glass, a lead rib up its middle and two pale spots beside it. */
function crestVane(c: Ctx, { foot: [a, b], tip, swell: [left, right] }: Vane) {
  piece(
    c,
    (g) => {
      g.beginPath();
      g.moveTo(...a);
      g.quadraticCurveTo(...left, ...tip);
      g.quadraticCurveTo(...right, ...b);
      g.closePath();
    },
    GLASS.blueLit,
    5,
  );
  const root: Spot = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const along = (t: number, aside: number): Spot => [
    root[0] + (tip[0] - root[0]) * t - (tip[1] - root[1]) * aside,
    root[1] + (tip[1] - root[1]) * t + (tip[0] - root[0]) * aside,
  ];
  c.beginPath();
  c.moveTo(...root);
  c.lineTo(...along(0.86, 0));
  leading(c, 3.5);
  for (const [t, aside] of [
    [0.44, 0.13],
    [0.6, -0.1],
  ] as const) {
    c.beginPath();
    c.arc(...along(t, aside), 6.5, 0, TAU);
    c.fillStyle = css(mix(GLASS.beak, PROM.white, 0.35));
    c.fill();
  }
}

/** The bird, sitting on the branch and looking right, as Halcyra does. */
function kingfisher(c: Ctx) {
  // Tail and feet first, then the body, the wing, the head over them.
  piece(
    c,
    shape([
      [-58, 110],
      [-22, 150],
      [-92, 252],
      [-128, 226],
    ]),
    GLASS.navy,
  );
  for (const x of [-4, 38])
    piece(
      c,
      shape([
        [x - 9, 146],
        [x + 11, 146],
        [x + 16, 184],
        [x - 14, 184],
      ]),
      GLASS.belly,
      4,
    );
  piece(
    c,
    (g) => {
      g.beginPath();
      g.moveTo(-44, 6);
      g.quadraticCurveTo(-86, 70, -56, 124);
      g.quadraticCurveTo(-12, 172, 44, 150);
      g.quadraticCurveTo(92, 118, 70, 10);
      g.closePath();
    },
    GLASS.belly,
  );
  // The wing, in three feathers.
  for (const [i, col] of [GLASS.navy, GLASS.blue, GLASS.blueLit].entries()) {
    const drop = 150 - i * 40;
    piece(
      c,
      (g) => {
        g.beginPath();
        g.moveTo(-40, 0);
        g.quadraticCurveTo(-104 + i * 14, 50, -84 + i * 10, drop);
        g.quadraticCurveTo(-20 + i * 4, drop - 24, 14 - i * 8, 8);
        g.closePath();
      },
      col,
      5,
    );
  }
  // The crest, standing up and back: the far vane first.
  for (const vane of CREST) crestVane(c, vane);
  const head = (g: Ctx) => {
    g.beginPath();
    g.arc(6, -86, 96, 0, TAU);
  };
  piece(c, head, GLASS.blue);
  // The white of its cheek, under the eye.
  piece(
    c,
    (g) => {
      g.beginPath();
      g.moveTo(98, -62);
      g.quadraticCurveTo(58, -44, 34, -34);
      g.quadraticCurveTo(38, 0, 36, 5);
      g.quadraticCurveTo(84, -10, 98, -62);
      g.closePath();
    },
    GLASS.cheek,
    5,
  );
  piece(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(8, -34, 21, 14, 0.1, 0, TAU);
    },
    GLASS.blush,
    4,
  );
  beak(c);
  eye(c);
  // The jewel on its brow.
  piece(
    c,
    shape([
      [32, -166],
      [46, -146],
      [32, -126],
      [18, -146],
    ]),
    GLASS.beak,
    4,
  );
}

/** Crystal, cut along its middle, and polished. */
function beak(c: Ctx) {
  piece(
    c,
    shape([
      [94, -106],
      [262, -76],
      [98, -82],
    ]),
    mix(GLASS.beak, PROM.white, 0.5),
    5,
  );
  piece(
    c,
    shape([
      [98, -82],
      [262, -76],
      [96, -56],
    ]),
    tone(GLASS.beak, -0.14),
    5,
  );
}

function eye(c: Ctx) {
  c.beginPath();
  c.ellipse(52, -92, 25, 30, 0, 0, TAU);
  const g = c.createLinearGradient(0, -122, 0, -62);
  g.addColorStop(0, css(hex("#1c2450")));
  g.addColorStop(1, css(hex("#3f63c8")));
  c.fillStyle = g;
  c.fill();
  leading(c, 5);
  for (const [x, y, r] of [
    [60, -102, 9],
    [45, -80, 4.5],
  ] as const) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fillStyle = css(PROM.white);
    c.fill();
  }
}

/** The window's gilt bars either side of the pane, its neighbors past them. */
function neighbors(c: Ctx) {
  for (const [k, col] of [
    [-1, hex("#f2a45c")],
    [1, hex("#6fc48a")],
  ] as const) {
    const top: Spot = [k * 352, -440],
      foot: Spot = [k * 300, 440];
    for (let i = 0; i < 7; i++) {
      const y = -440 + i * 126,
        edge = (t: number) => top[0] + ((foot[0] - top[0]) * (t + 440)) / 880;
      for (const [pts, light] of [
        [
          [
            [edge(y), y],
            [k * 470, y],
            [edge(y + 126), y + 126],
          ],
          0.34,
        ],
        [
          [
            [k * 470, y],
            [k * 470, y + 126],
            [edge(y + 126), y + 126],
          ],
          -0.12,
        ],
      ] as const) {
        trace(c, pts);
        c.fillStyle = css(tone(col, light));
        c.fill();
        c.lineWidth = pen(1.2);
        c.strokeStyle = css(mix(col, PROM.white, 0.6), 0.8);
        c.stroke();
      }
    }
    const half = 13;
    for (const [from, to, light] of [
      [-half, 0, 0.6],
      [0, half, -0.3],
    ] as const) {
      trace(c, [
        [top[0] + from, top[1]],
        [top[0] + to, top[1]],
        [foot[0] + to, foot[1]],
        [foot[0] + from, foot[1]],
      ]);
      c.fillStyle = css(brass(light));
      c.fill();
    }
    trace(c, [
      [top[0] - half, top[1]],
      [top[0] + half, top[1]],
      [foot[0] + half, foot[1]],
      [foot[0] - half, foot[1]],
    ]);
    c.lineWidth = pen(2.4);
    c.strokeStyle = css(LEAD, 0.85);
    c.stroke();
  }
}

/** The lens's ring and handle, and what thick crystal does at its edge. */
function ring(c: Ctx) {
  const { r, ring: wide } = LENS;
  const circle = (q: number) => {
    c.beginPath();
    c.arc(0, 0, q, 0, TAU);
  };
  // Light split where the crystal is thick.
  PROM.prism.forEach((col, i) => {
    circle(r - 5 - i * 6);
    rod(c, 7, css(col, 0.42));
  });
  // A curved shine across its upper left.
  c.beginPath();
  c.arc(0, 0, r * 0.86, Math.PI * 1.07, Math.PI * 1.36);
  c.lineCap = "round";
  const shine = css(PROM.white, 0.62);
  rod(c, 24, shine);
  c.beginPath();
  c.arc(0, 0, r * 0.86, Math.PI * 1.41, Math.PI * 1.45);
  rod(c, 24, shine);
  c.lineCap = "butt";
  c.beginPath();
  c.arc(0, 0, r + wide, 0, TAU);
  c.arc(0, 0, r, 0, TAU, true);
  const g = c.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, css(brass(0.95)));
  g.addColorStop(0.35, css(brass(0.2)));
  g.addColorStop(0.6, css(brass(0.6)));
  g.addColorStop(1, css(brass(-0.7)));
  c.fillStyle = g;
  c.fill("evenodd");
  for (const q of [r + wide, r]) {
    circle(q);
    c.lineWidth = pen(4);
    c.strokeStyle = css(PROM.bronzeDeep, 0.9);
    c.stroke();
  }
  circle(r + wide * 0.62);
  c.lineWidth = pen(3);
  c.strokeStyle = css(PROM.goldLit, 0.9);
  c.stroke();
}

/** The handle, away to the lower right. */
function handle(c: Ctx) {
  c.save();
  c.rotate(0.62);
  c.beginPath();
  c.roundRect(LENS.r + 30, -29, 420, 58, 24);
  const g = c.createLinearGradient(0, -29, 0, 29);
  g.addColorStop(0, css(brass(0.9)));
  g.addColorStop(0.5, css(brass(0.1)));
  g.addColorStop(1, css(brass(-0.8)));
  c.fillStyle = g;
  c.fill();
  c.lineWidth = pen(4);
  c.strokeStyle = css(PROM.bronzeDeep, 0.9);
  c.stroke();
  c.restore();
}

function paint(c: Ctx) {
  const { x, y, r } = LENS;
  c.save();
  c.translate(x, y);
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.arc(18, 24, r + LENS.ring, 0, TAU);
      g.fill();
    },
    26,
  );
  handle(c);
  c.save();
  c.beginPath();
  c.arc(0, 0, r + 4, 0, TAU);
  c.clip();
  rays(c);
  water(c);
  branch(c);
  kingfisher(c);
  neighbors(c);
  // The light through it, over lead and all.
  bloom(c, SUN[0], SUN[1], 380, 380, [255, 244, 206], 0.34);
  c.restore();
  ring(c);
  c.restore();
  glint(c, x - 250, y - 300, 40);
}

export const KINGFISHER_LENS_SET: ScenerySet = {
  id: "kingfisher-lens",
  pictures: {
    "kingfisher-lens": { w: FRAME.w, h: FRAME.h, scale: DEN_SCALE, paint },
  },
};
