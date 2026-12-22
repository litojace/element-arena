/**
 * Inkwell Gardens whole, from the water (docs/story/chapter-3.md on
 * claude/story-design, panels 1 and 13): the jetty, the quay, then the hill
 * (gardens-hill.ts) climbing by the teahouse and the hedge maze to the
 * Lantern Yard's wall under the moon. Every lantern stands out in the dark
 * in the unlit picture; the lamplight pictures light the ones near the
 * water, half way and at the Yard, so they can catch near to far.
 */
import { FRAME } from "../vale-frame";
import { clamp01, css, mix, rng, type Ctx } from "./brush";
import { CREST, POND, QUAY, across, at, ground, shore } from "./gardens-hill";
import { bridge, teahouse, yardWall } from "./gardens-houses";
import { jetty, onWater } from "./gardens-jetty";
import type { Depth, Garden } from "./gardens-lamps";
import { glowPoint } from "./gardens-lanterns";
import { MAZE, hedge } from "./gardens-maze";
import { GARDEN } from "./gardens-palette";
import { Planting } from "./gardens-planting";
import { CHERRY, EVERGREEN, MAPLE, lilies } from "./gardens-plants";
import {
  crescentMoon,
  farHills,
  mist,
  moonClouds,
  nightSky,
} from "./gardens-sky";
import { paintLamplight, paintMoonlit, type NightScene } from "./night";

const { w: W, h: H } = FRAME;

/** The Yard's wall, the teahouse, the maze and the bridge on the pond. */
function buildings(c: Ctx, on: Planting, lamps: Garden) {
  on.add(
    CREST,
    () => yardWall(c, lamps),
    (s) => s.fillRect(W * 0.24, at(0, CREST)[1] - 2, W * 0.45, 16),
  );
  on.add(
    1.44,
    () => teahouse(c, lamps),
    (s) => {
      const y = at(0, 1.44)[1];
      s.beginPath();
      s.moveTo(W * 0.14, y - 10);
      s.lineTo(W * 0.355, y - 10);
      s.lineTo(W * 0.375, y + 26);
      s.lineTo(W * 0.15, y + 20);
      s.closePath();
      s.fill();
    },
  );
  MAZE.forEach((h, i) => on.hedge(h, () => hedge(c, h, 100 + i * 11, lamps)));
  on.add(1.36, () => {
    const [x, y] = at(POND.x, POND.z);
    lilies(c, x + 40, y - 26, 190, 18, 12, 21, 15);
    lilies(c, x - 60, y + 40, 200, 12, 10, 22, 17);
  });
  on.add(1.3, () => bridge(c));
}

/** Its lanterns: where (part of the width, depth) and how tall. */
const LANTERNS: readonly (readonly [number, number, number])[] = [
  [0.39, 1.06, 150],
  [0.5, 1.06, 150],
  [0.7, 1.07, 145],
  [0.905, 1.06, 150],
  [0.09, 1.07, 150],
  [0.352, 1.38, 140],
  [0.448, 1.42, 140],
  [0.378, 1.78, 135],
  [0.462, 1.86, 135],
  [0.88, 1.5, 135],
  [0.7, 1.62, 130],
  [0.385, 2.18, 130],
  [0.12, 1.8, 130],
];

function planting(on: Planting) {
  LANTERNS.forEach(([part, z, h], i) => on.lantern(part, z, h, i + 1));

  on.cat(0.462, 1.24, 160, 1, 1);
  on.cat(0.682, 1.27, 155, 2, -1);
  on.cat(0.36, 1.98, 160, 3, -1);
  on.cat(0.69, 2.1, 165, 4, 1);
  on.cat(0.265, 1.12, 150, 5, 1);

  on.tree(0.055, 1.2, 400, 1, CHERRY, 1);
  on.tree(0.115, 1.6, 370, 2, MAPLE, -1);
  on.tree(0.03, 1.75, 390, 3, EVERGREEN, 1);
  on.tree(0.19, 2.05, 330, 4, CHERRY, 1);
  on.tree(0.945, 1.22, 410, 5, MAPLE, -1);
  on.tree(0.89, 1.72, 380, 6, CHERRY, 1);
  on.tree(0.975, 1.8, 390, 7, EVERGREEN, -1);
  on.tree(0.79, 1.95, 340, 8, CHERRY, -1);
  on.tree(0.735, 2.25, 330, 9, EVERGREEN, 1);
  on.tree(0.86, 2.3, 330, 10, MAPLE, 1);

  on.string([0.15, 1.08], [0.222, 1.08], 330, 4, 1, "near");
  on.string([0.222, 1.08], [0.345, 1.1], 330, 5, 2, "near");
  on.string([0.72, 1.12], [0.825, 1.12], 205, 4, 3, "near");
  on.string([0.825, 1.12], [0.93, 1.14], 205, 4, 4, "near");
  on.string([0.33, 1.6], [0.385, 1.62], 190, 2, 5, "middle");
  on.string([0.7, 1.9], [0.8, 1.9], 190, 4, 6, "middle");

  on.flowerBed(0.31, 1.22, 120, 1);
  on.flowerBed(0.585, 1.21, 130, 2);
  on.flowerBed(0.41, 1.95, 90, 3);

  on.crestShrubs(0.235, 0.675);
  // None inside the maze.
  on.undergrowth(
    (part, z) => part > 0.465 && part < 0.69 && z > 1.28 && z < 2.2,
  );
  on.pondStones();
}

/**
 * Glim, the kid who still glows a little, on the path to the teahouse: in
 * the dark, the only warm thing in the picture.
 */
function glim(on: Planting, lamps: Garden) {
  const z = 1.22;
  const [x, y] = at(across(0.363, z), z);
  on.add(z, () =>
    lamps.add("always", {
      ...glowPoint(x, y - 13, 13, 0.55),
      reach: 150,
      pool: { x, y, rx: 120, ry: 30 },
      halo: 120,
    }),
  );
}

function daylight(c: Ctx, lamps: Garden) {
  ground(c);
  const on = new Planting(c, lamps);
  buildings(c, on, lamps);
  planting(on);
  glim(on, lamps);
  on.paint();
  shore(c);
  jetty(c);
}

const MOON_AT = { x: W * 0.375, y: H * 0.19, r: 36 };

/** The moon over the hill: brighter up on the crest and by the water. */
const SCENE: NightScene<Depth | "always"> = {
  w: W,
  h: H,
  daylight,
  always: ["always"],
  moon: (x, y) =>
    1.02 -
    0.2 * clamp01(Math.abs(x - MOON_AT.x) / (W * 0.6)) -
    0.12 * clamp01((y - H * 0.55) / (H * 0.5)),
};

/** Far: the sky, the moon, the hills beyond the Yard. */
export function wideFar(c: Ctx) {
  nightSky(c, H * 0.36, 3);
  moonClouds(
    c,
    [
      [W * 0.12, H * 0.17, 46],
      [W * 0.27, H * 0.24, 34],
      [W * 0.56, H * 0.16, 42],
      [W * 0.74, H * 0.21, 50],
      [W * 0.93, H * 0.14, 38],
    ],
    60,
  );
  crescentMoon(c, MOON_AT.x, MOON_AT.y, MOON_AT.r);
  farHills(c, H * 0.33, 5);
  mist(c, H * 0.36, 60, 0.5, 11);
}

/** One glint on the lake: a flat streak of light. */
function glint(c: Ctx, x: number, y: number, wide: number, light: string) {
  c.fillStyle = light;
  c.beginPath();
  c.ellipse(x, y, wide, 1.7, 0, 0, Math.PI * 2);
  c.fill();
}

/** The gardens by moonlight, every lantern out, the moon on the water. */
export function wideUnlit(c: Ctx) {
  paintMoonlit(c, SCENE);
  const r = rng(5);
  onWater(c, () => {
    for (let i = 0; i < 80; i++) {
      const t = r(),
        x = MOON_AT.x + (r() - 0.5) * (70 + t * 90),
        light = css(GARDEN.moon, 0.5 * (0.4 + r() * 0.6));
      glint(c, x, H * (0.905 + t * 0.09), 8 + r() * 20, light);
    }
  });
}

/** Only what the lamps of one depth add (night.ts), and their gleam on the lake. */
export const wideLit = (depth: Depth) => (c: Ctx) => {
  const lamps = paintLamplight(c, SCENE, depth);
  // Farther ones are hidden from the water by the quay.
  if (depth !== "near") return;
  const lip = at(0, QUAY)[1];
  const r = rng(33);
  onWater(c, () => {
    for (const { x, y, power } of lamps) {
      // Straight under the lamp, as far down as it stands up from the water.
      const deep = lip + (lip - y) * 0.86;
      for (let i = 0; i < 46 * power; i++) {
        const t = r() * 2 - 1,
          fade = 1 - Math.abs(t),
          gy = deep + t * 74;
        if (gy < lip + 48 || gy > H) continue;
        const wide = (fade * 26 * power + 5) * (0.4 + r() * 0.6);
        const light = css(
          mix(GARDEN.amber, GARDEN.flame, r() * 0.5),
          0.5 * fade * (0.4 + r() * 0.6),
        );
        glint(c, x + (r() - 0.5) * 22, gy, wide, light);
      }
    }
  });
};
