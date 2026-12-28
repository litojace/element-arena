// Cragmuff: the king up on his hind legs beside the pillar he broke. Its stump
// has the same stone, the same gold disk and its top gone; the top is on his
// head, and he calls it a crown. The stone is still in the air.
//
// Far to near: sky, the rows and arches, two pillars still whole, the dust, the
// stump, his shadow on the floor, Cragmuff (far horn, body with its two raised
// forelegs, hind legs, head, crown, topknot, near horn, near ear, as his rig
// lays them), the stones in the air nearest us, sparks of dust.
import type { Picture, Poster, Stood, Vec } from "../../poster";
import { dust } from "./dust";
import { jet, type Jet } from "./steam";
import { LIT, SCENE, THROWN } from "./scene";

/** How he stands on his cutout, and what follows from it. */
interface Stance {
  /** The middle between his hooves on the floor, and how far the near one comes toward us. */
  foot: { down: number; deep: number };
  /** The hoof the floor split under, from his own middle. */
  stamp: [number, number];
  /** His cutout's height against the reared one's. */
  tall: number;
}
const REARED: Stance = {
  foot: { down: 0.965, deep: 1.5 },
  stamp: [-0.75, -0.7],
  tall: 1,
};
const PLANTED: Stance = {
  foot: { down: 0.955, deep: 2.2 },
  stamp: [-0.2, -1.5],
  tall: 0.94,
};
const STANCE = REARED;
/** His nostrils on his cutout, across and down it, and the steam from each. */
const NOSTRILS: { at: [number, number]; jet: Jet }[] = [];
const cragmuff = (x: number, z: number, tall: number): Stood => ({
  pose: "cragmuff",
  at: [x, 0, z],
  tall: tall * STANCE.tall,
  tilt: 0,
  stands: { floor: 0, foot: STANCE.foot },
});
/** A stone in the air: from the stump (or from him), and how large. */
type Stone = readonly [x: number, y: number, z: number, size: number];
/** Out of the pillar's broken top, up and away from his horns. */
const FROM_STUMP: Stone[] = [
  [0.2, 1.5, -0.6, 0.42],
  [-0.9, 2.6, 0.2, 0.34],
  [0.9, 2.7, -0.2, 0.22],
  [-1.7, 1.3, -1.2, 0.36],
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
  [4.6, 7.0, 0.6, 0.27],
  [-2.8, 0.5, -2.2, 0.13],
  [4.4, 8.3, 0.8, 0.13],
];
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
export const CRAGMUFF: Poster = {
  boss: "grumblecrag",
  scene: SCENE,
  bossLight: LIT,
  uniforms({
    size,
    bosses: [{ at }],
    places: { stump, whole0, whole1, fallen },
  }) {
    const thrown = [
      ...about(stump, FROM_STUMP),
      ...about([at[0], 0, at[2]], FROM_FLOOR),
    ];
    if (thrown.length !== THROWN)
      throw new Error(`Cragmuff: ${thrown.length} stones, not ${THROWN}`);
    return {
      uAir: 60,
      uPillars: [stump, whole0, whole1],
      uTurned: [0.34, -0.3, 0.5],
      uStamp: [at[0] + STANCE.stamp[0], at[2] + STANCE.stamp[1]],
      uThrown: thrown,
      uDust: size[0] > size[1] ? 1.25 : 0.8,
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
        stump: [-4.0, 3.4, 5.2],
        whole0: [5.6, 11, 12],
        whole1: [-10, 11, 18],
        fallen: [9, 0.86, 2],
      },
    },
    thumb: {
      ...HERO,
      size: [320, 213],
      eye: { ...HERO.eye, tall: 40 },
      pen: 0.45,
    },
  },
  over(c, { bosses: [{ at }] }, see, on) {
    dust(c, see, at);
    for (const { at: nostril, jet: order } of NOSTRILS)
      jet(c, see(on(0, ...nostril)), order);
  },
};
