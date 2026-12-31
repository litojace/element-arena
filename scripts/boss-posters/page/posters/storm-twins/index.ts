// The Storm Twins: a duel of two umbrellas. Fizz, the show-off, leaps in tip
// first; Crackle, the dripping grump, stands his ground in his own puddle. The
// current forks between their tips and lights the ring, and the storm's gold
// half and blue half wheel round it.
import type { OnBoss, Picture, Poster, Stood, Vec } from "../../poster";
import { boltJoints, type Bolt } from "./bolts";
import { current } from "./current";
import { crowns, drops, type Drop } from "./drops";
import { SLANT, rain } from "./rain";
import { LIT, SCENE } from "./scene";

const fizz = (at: Vec, tall: number, tilt: number): Stood => ({
    pose: "fizz",
    at,
    tall,
    tilt,
  }),
  crackle = (at: Vec, tall: number, tilt: number): Stood => ({
    pose: "crackle",
    at,
    tall,
    tilt,
    // A little into the water, so its lowest edge is wet.
    stands: { floor: -0.06 },
  });
/** On Fizz's cutout and on Crackle's, across and down: the ball at its rod's tip. */
const BALLS = [
  [0.5, 0.037],
  [0.537, 0.029],
] as const;
/** Their faces, on their own cutouts, and how far round each (scene units). */
const FACES = [
  { at: [0.55, 0.42], round: 1.35 },
  { at: [0.55, 0.5], round: 1.3 },
] as const;
/** The ends of Crackle's wires that drip, on his cutout, and each drop on its way down. */
const DRIPS = [
  { wire: [0.13, 0.65], fallen: 0.24, tall: 0.42 },
  { wire: [0.204, 0.7], fallen: 0.42, tall: 0.34 },
  { wire: [0.79, 0.71], fallen: 0.38, tall: 0.4 },
  { wire: [0.952, 0.675], fallen: 0.62, tall: 0.34 },
] as const;
/** Shaken off his hem by the shock: from which spot of it, how far out and up, how it flies. */
const FLUNG = [
  { from: [0.1, 0.6], by: [-0.55, 0.15], turn: 60, tall: 0.26 },
  { from: [0.08, 0.54], by: [-0.95, 0.62], turn: 118, tall: 0.2 },
  { from: [0.96, 0.6], by: [0.42, 0.5], turn: -128, tall: 0.24 },
  { from: [0.97, 0.63], by: [0.75, 0.05], turn: -70, tall: 0.18 },
] as const;
/** Where drops have just landed, from his crook. */
const LANDED = [
  { off: [-1.15, -0.55], wide: 0.24 },
  { off: [1.45, -0.7], wide: 0.17 },
] as const;
const waterOf = (on: OnBoss): Drop[] => [
  ...DRIPS.map(({ wire: [across, down], fallen, tall }): Drop => {
    const [x, y, z] = on(1, across, down);
    return {
      at: [x - SLANT * y * fallen, y * (1 - fallen), z],
      turn: (Math.atan(SLANT) * 180) / Math.PI,
      tall,
    };
  }),
  ...FLUNG.map(({ from: [across, down], by, turn, tall }): Drop => {
    const [x, y, z] = on(1, across, down);
    return { at: [x + by[0], y + by[1], z], turn, tall };
  }),
];
/** A conductor's ball, over its foot. */
const BALL = 8.05;
const ball = ([x, , z]: Vec): Vec => [x, BALL, z];
/** From the cloud to each conductor, gold on the left, blue on the right. */
function boltsOf({ places: p }: Picture): Bolt[] {
  const sky = ([x, , z]: Vec, over: number): Vec => [
    x + over,
    p.cloud[1] + (z > 10 ? 3 : 0),
    z + 1,
  ];
  return [
    {
      from: sky(p.pylon0, 1.4),
      to: ball(p.pylon0),
      side: 1,
      wide: 0.2,
      seed: 3,
      branches: 2,
    },
    {
      from: sky(p.pylon1, -1.2),
      to: ball(p.pylon1),
      side: -1,
      wide: 0.2,
      seed: 8,
      branches: 2,
    },
    {
      from: sky(p.pylon2, -2),
      to: ball(p.pylon2),
      side: 1,
      wide: 0.18,
      seed: 5,
      branches: 1,
    },
    {
      from: sky(p.pylon3, 2),
      to: ball(p.pylon3),
      side: -1,
      wide: 0.18,
      seed: 12,
      branches: 1,
    },
  ];
}
const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: [0, 1.0, -13], to: [0, 3.2, 0], tall: 41 },
  bosses: [fizz([-2.95, 4.35, 0], 6.5, 40), crackle([3.1, 3, 0], 8.3, -25)],
  places: {
    gap: [0.35, 6.3, -0.2],
    wheel: [0.3, 25.6, 41],
    // How high over the near conductors the cloud hangs.
    cloud: [0, 13.5, 0],
    // Under Fizz, where his shade falls; and where Crackle's crook stands.
    shade: [-2.75, 0, -1.7],
    foot: [3.92, 0, 0],
    pylon0: [-8.8, 0, 6],
    pylon1: [8.8, 0, 6],
    pylon2: [-5.6, 0, 17],
    pylon3: [6.6, 0, 17],
  },
};
/** Upright: Fizz drops in over Crackle's shoulder, and the current crosses the top. */
const PORTRAIT: Picture = {
  size: [600, 900],
  eye: { from: [0, 1.0, -13], to: [0, 4.2, 0], tall: 55 },
  bosses: [fizz([-1.95, 7.5, 0], 6.9, 20), crackle([2.08, 4, 0], 9.7, -3)],
  places: {
    gap: [0.8, 10.6, -0.2],
    wheel: [3.2, 39.5, 41],
    cloud: [0, 24, 0],
    shade: [-2.4, 0, -1.4],
    foot: [1.83, 0, 0],
    pylon0: [-6.2, 0, 8],
    pylon1: [7.0, 0, 8],
    pylon2: [-4.2, 0, 19],
    pylon3: [5.4, 0, 19],
  },
};
export const STORM_TWINS: Poster = {
  boss: "storm-twins",
  scene: SCENE,
  bossLight: LIT,
  uniforms(picture) {
    const { places } = picture,
      { joints, sides } = boltJoints(boltsOf(picture));
    return {
      uAir: 55,
      uGap: places.gap,
      uWheel: places.wheel,
      uShade: places.shade,
      uFoot: places.foot,
      uPylons: [places.pylon0, places.pylon1, places.pylon2, places.pylon3],
      uJoints: joints,
      uSides: sides,
    };
  },
  pictures: {
    hero: HERO,
    lower: { ...HERO, eye: { ...HERO.eye, to: [0, 3.65, 0] } },
    portrait: PORTRAIT,
    thumb: {
      ...HERO,
      size: [320, 213],
      eye: { ...HERO.eye, to: [0.1, 3.45, 0], tall: 35.5 },
    },
  },
  over(c, picture, see, on) {
    const { foot } = picture.places;
    rain(
      c,
      picture.size,
      FACES.map(({ at: [across, down], round }, i) => {
        const { x, y, unit } = see(on(i, across, down));
        return { x, y, r: round * unit };
      }),
    );
    crowns(
      c,
      see,
      LANDED.map(({ off: [x, z], wide }) => ({
        at: [foot[0] + x, 0, foot[2] + z],
        wide,
      })),
    );
    drops(c, see, waterOf(on));
    current(c, see, [on(0, ...BALLS[0]), on(1, ...BALLS[1])]);
  },
};
