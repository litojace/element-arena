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
const LANDED: Vec[] = [
  [-1.1, 0, -0.55],
  [1.5, 0, -0.75],
];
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
    z > 10 ? 16.5 : 13.5,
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
    // Under Fizz, where his shade falls; and where Crackle's crook stands.
    shade: [-2.5, 0, -1.6],
    foot: [3.92, 0, 0],
    pylon0: [-8.8, 0, 6],
    pylon1: [8.8, 0, 6],
    pylon2: [-5.6, 0, 17],
    pylon3: [6.6, 0, 17],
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
  pictures: { hero: HERO },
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
      LANDED.map(([x, y, z]): Vec => [foot[0] + x, y, foot[2] + z]),
    );
    drops(c, see, waterOf(on));
    current(c, see, [on(0, ...BALLS[0]), on(1, ...BALLS[1])]);
  },
};
