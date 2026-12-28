// Cragmuff: the king and the pillar he broke. Its stump stands behind him with
// the same stone, the same gold disk and its top gone; the top is on his head,
// and he calls it a crown. Even his shadow wears it.
//
// Far to near: sky, the rows and arches, a pillar still whole, the stump, his
// shadow on the floor, Cragmuff (far horn, body, legs, head, crown, topknot,
// near horn, near ear, as his rig lays them), the shaft on the floor, dust.
import type { Picture, Poster, Stood, Vec } from "../../poster";
import { dust } from "./dust";
import { LIT, SCENE } from "./scene";

/** The middle of his four hooves on his cutout, and how far the front one comes toward us. */
const HOOVES = { down: 0.945, deep: 1.7 };
/** His front hoof, from his own middle on the floor. */
const STAMP = [-0.1, -1.75];
const cragmuff = (x: number, z: number, tall: number): Stood => ({
  pose: "cragmuff",
  at: [x, 0, z],
  tall,
  tilt: 0,
  stands: { floor: 0, foot: HOOVES },
});
const EYE: Vec = [0, 1.9, -13];
const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: EYE, to: [0, 3.85, 0], tall: 41 },
  bosses: [cragmuff(-0.3, 0, 8.3)],
  places: {
    stump: [-7.0, 3.4, 4.6],
    whole0: [11.6, 11, 14],
    whole1: [-13.5, 11, 14],
    fallen: [7.5, 0.86, -0.7],
  },
};
export const CRAGMUFF: Poster = {
  boss: "grumblecrag",
  scene: SCENE,
  bossLight: LIT,
  uniforms({ bosses: [{ at }], places: { stump, whole0, whole1, fallen } }) {
    return {
      uAir: 60,
      uPillars: [stump, whole0, whole1],
      uTurned: [0.34, -0.3, 0.5],
      uStamp: [at[0] + STAMP[0], at[2] + STAMP[1]],
      uCloud: 5.2,
      uFallen: [...fallen, 0.42],
    };
  },
  pictures: {
    hero: HERO,
    lower: { ...HERO, eye: { ...HERO.eye, to: [0, 4.35, 0] } },
    portrait: {
      size: [600, 900],
      eye: { from: EYE, to: [0, 2.85, 0], tall: 51 },
      bosses: [cragmuff(-0.1, 0, 7.9)],
      places: {
        stump: [-3.9, 3.6, 7.5],
        whole0: [6.6, 11, 17],
        whole1: [-9, 11, 17],
        fallen: [5.5, 0.86, -1.6],
      },
    },
    thumb: {
      ...HERO,
      size: [320, 213],
      eye: { from: EYE, to: [0, 4.2, 0], tall: 37 },
      pen: 0.45,
    },
  },
  over(c, { bosses: [{ at }] }, see) {
    dust(c, see, at);
  },
};
