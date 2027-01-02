// Prismell: the star of its own glasshouse. Morning sun falls through the Sun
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
/** A beam: where from, where to, how wide at each end, and its color. */
type Beam = [from: Vec, to: Vec, wide: [number, number], color: Vec];
const SUNLIGHT: Vec = [0.92, 0.66, 0.26],
  GOLD: Vec = [1.0, 0.78, 0.34];
/** From anything in the hall back along the sun's rays, out through the dome. */
const SUNWARD: Vec = [-11.5, 13.5, 9.5];
/** The sun's rays all fall one way. */
const shaft = (to: Vec, wide: number): Beam => [
  [to[0] + SUNWARD[0], to[1] + SUNWARD[1], to[2] + SUNWARD[2]],
  to,
  [wide, wide],
  SUNLIGHT,
];
/** Three shafts of sun, one on the ball and two on the floor; two beams come off the mirrors. */
const beamsOf = ({ bosses: [boss], places: p }: Picture): Beam[] => {
  const ball = ballOf(boss),
    reach = boss.tall * BALL.reach;
  return [
    shaft(ball, reach * 0.6),
    shaft(p.sunLeft, 0.9),
    shaft(p.sunRight, 1.1),
    [mirrorAt(p.mirror0), ball, [0.34, reach * 0.72], GOLD],
    [mirrorAt(p.mirror1), ball, [0.34, reach * 0.72], GOLD],
  ];
};
/** A mirror's middle, over its plinth's foot. */
const mirrorAt = ([x, , z]: Vec): Vec => [x, 3.35, z];

const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: EYE, to: [0, 3.5, 0], tall: 42 },
  bosses: [prismell([0.05, 3.61, -1.8], 7.35)],
  places: {
    sunLeft: [-4.6, 0, 6.5],
    sunRight: [6.1, 0, 1.2],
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
      uBeams: beams.map(([from, , [wide]]) => [...from, wide]),
      uEnds: beams.map(([, to, [, wide]]) => [...to, wide]),
      uTints: beams.map(([, , , color]) => color),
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
        sunLeft: [-3.4, 0, 6.5],
        sunRight: [3.6, 0, 5],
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
