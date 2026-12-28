// Cragmuff: the king up on his hind legs beside the pillar he broke. Its stump
// has the same stone, the same gold disk and its top gone; the top is on his
// head, and he calls it a crown. The stone is still in the air.
//
// Far to near: the sky and its clouds, mesas and an aqueduct, the birds, the
// rows and arches, two pillars still whole, the dust, the
// stump, his shadow on the floor, Cragmuff (far horn, body with its two raised
// forelegs, hind legs, head, crown, topknot, near horn, near ear, as his rig
// lays them), the stones in the air nearest us, sparks of dust.
import type { Picture, Poster, Stood, Vec } from "../../poster";
import { birds } from "./birds";
import { dust } from "./dust";
import { SUNNY, breathe, type Breath } from "../breath";
import { DUST_WAVE, SUNBURST, THUNDERHEAD, type Sky } from "./skies";
import { grass } from "./grass";
import { LIT, THROWN, sceneUnder } from "./scene";

/** The middle between his hind hooves on his cutout, and how far the near one comes toward us. */
const FOOT = { down: 0.965, deep: 1.5 };
/** The hoof the floor split under, from his own middle. */
const STAMP = [-0.75, -0.7] as const;
/** His nostrils on his cutout, across and down it, the far one first, and the breath he snorts out of them. */
const NOSTRILS: [number, number][] = [
  [0.7765, 0.4505],
  [0.744, 0.459],
];
const SNORT: Breath = {
  way: [1.45, 0.5],
  wide: 1.0,
  light: [-0.7, -0.75],
  // Light: the owner wants a wisp of it, not a cloud.
  strong: 0.55,
  tones: SUNNY,
};
const cragmuff = (x: number, z: number, tall: number): Stood => ({
  pose: "cragmuff",
  at: [x, 0, z],
  tall,
  tilt: 0,
  stands: { floor: 0, foot: FOOT },
});
/** A stone in the air: from the stump (or from him), and how large. */
type Stone = readonly [x: number, y: number, z: number, size: number];
/** Out of the pillar's broken top, up and away from his horns. */
const FROM_STUMP: Stone[] = [
  [0.5, 2.0, -0.6, 0.38],
  [-0.9, 2.6, 0.2, 0.34],
  [0.9, 2.7, -0.2, 0.22],
  [-1.35, 1.75, -1.2, 0.3],
  [0.1, 4.0, -0.4, 0.28],
  [-0.6, 5.2, 0.6, 0.17],
  [1.3, 4.6, 0.4, 0.15],
  [-1.9, 3.8, -1.0, 0.2],
];
/** Up off the floor round his hooves. */
const FROM_FLOOR: Stone[] = [
  [3.5, 1.7, -1.8, 0.26],
  [4.4, 3.2, -0.6, 0.34],
  [2.7, 0.7, -2.2, 0.15],
  [5.6, 1.9, -0.4, 0.18],
  [3.5, 5.0, 0.2, 0.2],
  [4.5, 6.3, 0.6, 0.27],
  [-2.8, 0.5, -2.2, 0.13],
  [5.2, 0.8, -1.8, 0.2],
  [1.4, 0.35, -2.6, 0.12],
  [-1.9, 0.3, -2.8, 0.1],
  [2.1, 0.9, -2.2, 0.13],
];
/** Clumps of dry grass, from the stump: across, toward us, how tall. */
const GRASS = [
  [-2.3, -1.9, 0.95],
  [-1.7, -2.3, 0.7],
  [2.35, -2.2, 0.8],
] as const;
/** No grass nearer to his middle than this: it would hide his legs. */
const CLEAR_OF_HIM = 2.6;
const about = ([x, y, z]: Vec, stones: Stone[]) =>
  stones.map(([a, b, c, size]) => [x + a, y + b, z + c, size]);

/** As low as his body was painted for (poses.ts, `seen`). */
const EYE: Vec = [0, 1.6, -13];
const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: EYE, to: [0, 4.25, 0], tall: 43.5, roll: 4 },
  bosses: [cragmuff(-0.7, 0, 8.92)],
  places: {
    stump: [-6.3, 3.4, 3.6],
    whole0: [9.6, 11, 9],
    whole1: [-15.5, 11, 16],
    fallen: [7.6, 0.86, -0.4],
  },
};
const under = (sky: Sky): Poster => ({
  boss: "grumblecrag",
  scene: sceneUnder(sky.glsl),
  bossLight: LIT,
  uniforms({
    size,
    bosses: [{ at }],
    places: { stump, whole0, whole1, fallen },
  }) {
    const wide = size[0] > size[1],
      thrown = [
        ...about(stump, FROM_STUMP),
        ...about([at[0], 0, at[2]], FROM_FLOOR),
      ];
    if (thrown.length !== THROWN)
      throw new Error(`Cragmuff: ${thrown.length} stones, not ${THROWN}`);
    return {
      ...sky.uniforms(size),
      uAir: 60,
      uPillars: [stump, whole0, whole1],
      uTurned: [0.34, -0.3, 0.5],
      // Wedged in the whole pillar's top.
      uBanner: [
        whole0[0] + (wide ? 0.35 : -0.6),
        whole0[1] + 0.2,
        whole0[2] - 0.2,
        wide ? 4.2 : 3.0,
      ],
      uStamp: [at[0] + STAMP[0], at[2] + STAMP[1]],
      uThrown: thrown,
      uDust: wide ? 1.25 : 0.8,
      uFallen: [...fallen, 0.42],
    };
  },
  pictures: {
    hero: HERO,
    lower: { ...HERO, eye: { ...HERO.eye, to: [0, 4.7, 0] } },
    portrait: {
      size: [600, 900],
      eye: { from: EYE, to: [0, 3.0, 0], tall: 53, roll: 4 },
      bosses: [cragmuff(-0.45, 0, 8.53)],
      places: {
        stump: [-4.85, 3.4, 5.2],
        whole0: [6.1, 10.4, 13],
        whole1: [-10, 11, 18],
        fallen: [9, 0.86, 2],
      },
    },
    thumb: {
      ...HERO,
      size: [320, 213],
      eye: { ...HERO.eye, to: [0, 4.4, 0], tall: 42.5 },
      pen: 0.45,
    },
  },
  over(c, { bosses: [{ at }], places }, see, on) {
    birds(c, see, sky.birds);
    dust(c, see, at);
    for (const [x, z, tall] of GRASS) {
      const root: Vec = [places.stump[0] + x, 0, places.stump[2] + z];
      if (Math.abs(root[0] - at[0]) > CLEAR_OF_HIM) grass(c, see, root, tall);
    }
    breathe(
      c,
      NOSTRILS.map((nostril) => see(on(0, ...nostril))),
      SNORT,
    );
  },
});
/** Three skies to choose from. */
export const CRAGMUFFS = [THUNDERHEAD, SUNBURST, DUST_WAVE].map(under);
