/**
 * Before the Sun Atrium's doors, on the first real evening (chapter 5's
 * goodbyes and its group photo; backdrops/atrium-front.ts): its steps, its
 * porch and dome square on. The sun is setting behind us, down the
 * boulevard: its last gold lies on the marble while the sky over the dome
 * is dark already, and the lamps have just been lit.
 *
 * - `atrium-front-sky`: the eastern sky, opaque;
 * - `atrium-front`: the Atrium and the round court before it;
 * - `atrium-front-rainbow`: Prismell's rainbow over the court, for the photo.
 */
import { FRAME } from "../vale-frame";
import { bloom, castShade, clamp01, css, mix, trace, type Ctx } from "./brush";
import {
  ATRIUM,
  atriumFront,
  clouds,
  eveningSky,
  stars,
} from "./promenade-ends";
import { marbleFloor } from "./promenade-marble";
import { RAINBOW, rainbowArch } from "./prism-rainbow";
import { PROM } from "./promenade-palette";
import { cypress, hedgeFill, pottedPalm } from "./promenade-planting";
import {
  LAMP_GLOBE,
  crystalStatue,
  lampGlobe,
  lampPost,
} from "./promenade-props";
import { scaleAt, see, stand, viewFrom } from "./promenade-view";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const V = viewFrom(1800, {
  haze: mix(PROM.duskMid, PROM.duskLow, 0.4),
  half: 9000,
  glare: false,
});
/** The Atrium's foot in the frame, and its size there. */
const FRONT = { y: 606, k: 0.95 } as const;
/** The court, in ground units: how far off the steps are, and its edge. */
const COURT = { steps: 1310, edge: 4200, runway: 420 } as const;

const LAMPS: readonly (readonly [number, number])[] = [
  [-900, 1120],
  [900, 1120],
];
const PALMS: readonly (readonly [number, number, number])[] = [
  [-640, 1290, 420],
  [640, 1290, 420],
];
const STATUES: readonly (readonly [number, number])[] = [
  [-1290, 1240],
  [1290, 1240],
];
/** Cypresses behind the hedge: across, away, tall. */
const TREES: readonly (readonly [number, number, number])[] = [
  [-1960, 1720, 560],
  [-1690, 1760, 470],
  [-1420, 1800, 520],
  [1420, 1800, 520],
  [1690, 1760, 470],
  [1960, 1720, 560],
];

function sky(c: Ctx) {
  eveningSky(
    c,
    FRAME.h,
    [
      [0, PROM.nightHigh],
      [0.2, PROM.duskHigh],
      [0.45, PROM.duskMid],
      [0.62, mix(PROM.duskMid, PROM.duskLow, 0.7)],
      [1, PROM.duskLow],
    ],
    { col: PROM.duskLow, much: 0.34, seed: 91 },
  );
  stars(c, { n: 210, to: 330, seed: 93, a: 0.85 });
  // Clouds in the east take the last light full in the face.
  clouds(
    c,
    [
      [420, 430, 0.9],
      [1010, 330, 0.6],
      [2560, 350, 0.7],
      [3220, 440, 1],
    ],
    {
      lit: [255, 190, 160],
      shade: [176, 112, 150],
      belly: [112, 78, 140],
    },
  );
}

/** Low clipped hedge along the court's far side, open at the steps. */
function hedges(c: Ctx) {
  for (const side of [-1, 1]) {
    for (const [near, far] of [
      [690, 1900],
      [1900, 3300],
    ] as const) {
      const from = side * near,
        to = side * far,
        d = 1560;
      const [x0, y0] = see(V, from, 0, d),
        [x1] = see(V, to, 0, d);
      const top = y0 - 118 * scaleAt(d);
      hedgeFill(c, 1, (col) => col, {
        pts: [
          [x0, y0],
          [x0, top],
          [x1, top],
          [x1, y0],
        ],
        side: -side,
        seed: 95 + side + near,
        leaf: 9,
      });
    }
  }
}

/** The soft shade each thing stands in: the light is all round, and low. */
function shades(c: Ctx) {
  castShade(
    c,
    (g) => {
      const under = (x: number, d: number, r: number) => {
        const s = scaleAt(d),
          [px, py] = see(V, x, 0, d);
        g.beginPath();
        g.ellipse(px, py + 3, r * s, r * s * 0.17, 0, 0, Math.PI * 2);
        g.fill();
      };
      for (const [x, d] of LAMPS) under(x, d, 62);
      for (const [x, d] of PALMS) under(x, d, 84);
      for (const [x, d] of STATUES) under(x, d, 120);
      const wide = (ATRIUM.w / 2 + 40) * FRONT.k;
      g.fillRect(1800 - wide, FRONT.y + 56, wide * 2, 14);
    },
    8,
  );
}

/** The last of the sun on what is painted: gold low down, violet over it. */
function lastLight(c: Ctx) {
  c.save();
  c.globalCompositeOperation = "source-atop";
  const cool = c.createLinearGradient(0, 0, 0, FRAME.h);
  cool.addColorStop(0, css([74, 58, 134], 0.46));
  cool.addColorStop(0.45, css([116, 72, 132], 0.24));
  cool.addColorStop(0.72, css([110, 66, 122], 0.26));
  cool.addColorStop(1, css([66, 48, 122], 0.44));
  c.fillStyle = cool;
  c.fillRect(0, 0, FRAME.w, FRAME.h);
  const gold = c.createRadialGradient(1800, 520, 60, 1800, 520, 1050);
  gold.addColorStop(0, css([255, 184, 112], 0.4));
  gold.addColorStop(0.55, css([255, 160, 104], 0.2));
  gold.addColorStop(1, css([255, 150, 100], 0));
  c.fillStyle = gold;
  c.fillRect(0, 0, FRAME.w, FRAME.h);
  c.restore();
}

/** Lamps just lit, and the hall's own light through the doors. */
function lights(c: Ctx) {
  for (const [x, d] of LAMPS) {
    const s = scaleAt(d),
      [px, py] = see(V, x, LAMP_GLOBE, d),
      [fx, fy] = see(V, x, 0, d);
    bloom(c, fx, fy + 6, 330 * s, 60 * s, [255, 206, 130], 0.42);
    bloom(c, px, py, 230 * s, 230 * s, [255, 206, 130], 0.42);
    stand(c, V, x, d, (k, haze) => lampGlobe(c, k, haze, -Math.sign(x), true));
  }
  const { h } = ATRIUM.door,
    [x, y] = [1800, FRONT.y];
  const gap = 21 * FRONT.k;
  trace(c, [
    [x - gap, y + 7],
    [x - gap, y - h * FRONT.k - 6],
    [x + gap, y - h * FRONT.k - 6],
    [x + gap, y + 7],
  ]);
  c.fillStyle = css([255, 226, 160]);
  c.fill();
  bloom(c, x, y - h * 0.45, 150, 170, [255, 206, 130], 0.5);
  // It runs down the steps and out over the marble.
  bloom(c, x, y + 78, 250, 34, [255, 210, 140], 0.5);
}

function front(c: Ctx) {
  const things: { d: number; draw(): void }[] = [];
  const put = (d: number, draw: () => void) => things.push({ d, draw });
  marbleFloor(c, V, {
    runway: COURT.runway,
    slab: 210,
    edge: COURT.edge,
    from: V.horizon + 234 * scaleAt(1560),
    shine: (x, d) =>
      0.24 *
      clamp01(1 - Math.abs(x) / 520) *
      clamp01(1 - (COURT.steps - d) / 700),
  });
  TREES.forEach(([x, d, h], i) =>
    put(d, () =>
      stand(c, V, x, d, (s, haze) =>
        cypress(c, s, haze, {
          h,
          side: -Math.sign(x),
          tan: false,
          seed: 101 + i,
        }),
      ),
    ),
  );
  put(1560, () => hedges(c));
  put(COURT.steps + 60, () =>
    atriumFront(c, 1800, FRONT.y, FRONT.k, (col) => col),
  );
  put(COURT.steps + 50, () => shades(c));
  STATUES.forEach(([x, d], i) =>
    put(d, () =>
      stand(c, V, x, d, (s, haze) =>
        crystalStatue(c, s, haze, {
          side: -Math.sign(x),
          seed: 111 + i,
          tint: 2 + i,
        }),
      ),
    ),
  );
  PALMS.forEach(([x, d, h], i) =>
    put(d, () =>
      stand(c, V, x, d, (s, haze) =>
        pottedPalm(c, s, haze, {
          h,
          side: -Math.sign(x),
          tan: false,
          seed: 121 + i,
        }),
      ),
    ),
  );
  LAMPS.forEach(([x, d], i) =>
    put(d, () =>
      stand(c, V, x, d, (s, haze) =>
        lampPost(c, s, haze, { side: -Math.sign(x), on: true, seed: 131 + i }),
      ),
    ),
  );
  things.sort((a, b) => b.d - a.d).forEach(({ draw }) => draw());
  lastLight(c);
  lights(c);
}

/** Over everyone, its feet on the marble at either side of them. */
const rainbow = (c: Ctx) =>
  rainbowArch(
    c,
    {
      x: 1800,
      y: 1080,
      outer: 1050,
      band: 47,
      thick: 0.96,
      feet: { from: 600, to: 800 },
    },
    (i) => RAINBOW[i],
  );

const whole = { w: FRAME.w, h: FRAME.h, scale: DEN_SCALE };
export const ATRIUM_FRONT_SET = {
  id: "atrium-front",
  pictures: {
    "atrium-front-sky": { ...whole, opaque: true, paint: sky },
    "atrium-front": { ...whole, paint: front },
    "atrium-front-rainbow": { ...whole, paint: rainbow },
  },
} satisfies ScenerySet;
