// Prismell: the star of its own glasshouse. Late sun falls through the Sun
// Atrium's dome on its shell, the light relay's mirrors are its spotlights, and
// the shell throws their colors over the whole hall.
//
// Far to near: dome and windows, columns and orange trees, the far beams, the
// mirrors on their plinths, the stage, Prismell (ball, body, far stalk, far eye,
// glasses, near stalk, near eye, head, as its rig lays them), the open doors.
import type { Picture, Poster, Stood, Vec } from "../../poster";
import { glitter } from "./glitter";
import { BEAMS, LIT, SCENE } from "./scene";

/** The stage's top (scene.ts). */
const STAGE = 0.5;
/** The middle of its foot on its cutout. */
const FOOT_DOWN = 0.862;
/** As high as the pose is seen from (poses.ts, `seen`): the stage and its foot lie in one plane. */
const EYE: Vec = [0, 2.3, -13];
const prismell = (at: Vec, tall: number): Stood => ({
  pose: "prismell",
  at,
  tall,
  tilt: 0,
  stands: { floor: STAGE, foot: { down: FOOT_DOWN, deep: 2.6 } },
});
/** On its cutout: the middle of its ball, and how far the ball reaches (of its height). */
const BALL = { across: 0.363, down: 0.46, reach: 0.262 };
const WIDE = 1478 / 1705;
const ballOf = ({ at: [x, y, z], tall }: Stood): Vec => [
  x + (BALL.across - 0.5) * tall * WIDE,
  y + (0.5 - BALL.down) * tall,
  z,
];
/** A beam: where from, how wide there, and its color. */
type Beam = [from: Vec, wide: number, color: Vec];
const SUN: Vec = [1.0, 0.9, 0.62],
  ROSE: Vec = [1.0, 0.72, 0.62],
  GOLD: Vec = [1.0, 0.78, 0.34];
/** Two fall from the dome, two come off the mirrors. */
const beamsOf = ({ places: p }: Picture): Beam[] => [
  [p.highLeft, 0.55, SUN],
  [p.highRight, 0.5, ROSE],
  [mirrorAt(p.mirror0), 0.34, GOLD],
  [mirrorAt(p.mirror1), 0.34, GOLD],
];
/** A mirror's middle, over its plinth's foot. */
const mirrorAt = ([x, , z]: Vec): Vec => [x, 3.35, z];

const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: EYE, to: [0, 3.5, 0], tall: 42 },
  bosses: [prismell([0.05, 3.61, -1.8], 7.35)],
  places: {
    highLeft: [-9.5, 15, 7],
    highRight: [10.5, 15, 7],
    mirror0: [-7.4, 0, 5],
    mirror1: [7.0, 0, 4.4],
    doors: [4.75, 0, 0],
  },
};
export const PRISMELL: Poster = {
  boss: "prismatail",
  scene: SCENE,
  bossLight: LIT,
  uniforms(picture) {
    const [boss] = picture.bosses,
      beams = beamsOf(picture),
      { places } = picture;
    if (beams.length !== BEAMS)
      throw Error(`Prismell's scene draws ${BEAMS} beams, not ${beams.length}`);
    return {
      uAir: 60,
      uBall: [...ballOf(boss), boss.tall * BALL.reach],
      uBeams: beams.map(([from, wide]) => [...from, wide]),
      uTints: beams.map(([, , color]) => color),
      uMirrors: [places.mirror0, places.mirror1],
      uDoors: places.doors[0],
    };
  },
  pictures: {
    hero: HERO,
    lower: { ...HERO, eye: { ...HERO.eye, to: [0, 3.95, 0] } },
    portrait: {
      size: [600, 900],
      eye: { from: EYE, to: [0, 3.0, 0], tall: 50 },
      bosses: [prismell([0.05, 3.28, -1.8], 6.55)],
      places: {
        ...HERO.places,
        highLeft: [-6.5, 15, 7],
        highRight: [7, 15, 7],
        mirror0: [-5.5, 0, 6.5],
        mirror1: [5.2, 0, 5],
        doors: [2.65, 0, 0],
      },
    },
    thumb: {
      ...HERO,
      size: [320, 213],
      eye: { from: EYE, to: [0, 3.9, 0], tall: 38 },
      places: { ...HERO.places, doors: [7, 0, 0] },
      pen: 0.45,
    },
  },
  over(c, picture, see) {
    const [boss] = picture.bosses;
    glitter(c, see, ballOf(boss), boss.tall * BALL.reach);
  },
};
