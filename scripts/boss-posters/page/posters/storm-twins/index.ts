// The Storm Twins: a duel of two umbrellas. Fizz, the show-off, leaps in tip
// first; Crackle, the dripping grump, stands his ground in his own puddle. The
// current forks between their tips and lights the ring, and the storm's gold
// half and blue half wheel round it.
import type { Picture, Poster, Stood, Vec } from "../../poster";
import { boltJoints, type Bolt } from "./bolts";
import { current } from "./current";
import { drops } from "./drops";
import { rain } from "./rain";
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
    stands: { floor: 0 },
  });
/** On a cutout, across and down: the tip of its rod. */
const TIP = [0.5, 0.012] as const;
/** The ends of Crackle's wires that drip, on his cutout, and each drop on its way. */
const DRIPS = [
  { wire: [0.13, 0.65], fallen: 0.22, tall: 0.42 },
  { wire: [0.204, 0.7], fallen: 0.62, tall: 0.34 },
  { wire: [0.79, 0.71], fallen: 0.3, tall: 0.4 },
  { wire: [0.952, 0.675], fallen: 0.58, tall: 0.36 },
] satisfies { wire: [number, number]; fallen: number; tall: number }[];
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
    // Under Fizz, where his shade falls; and Crackle's puddle.
    shade: [-2.5, 0, -1.6],
    puddle: [4.2, 0, -0.2],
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
      uPuddle: places.puddle,
      uPylons: [places.pylon0, places.pylon1, places.pylon2, places.pylon3],
      uJoints: joints,
      uSides: sides,
    };
  },
  pictures: { hero: HERO },
  over(c, picture, see, on) {
    rain(c, picture.size);
    drops(
      c,
      see,
      DRIPS.map(({ wire, ...drip }) => ({ ...drip, from: on(1, ...wire) })),
    );
    current(c, see, [on(0, ...TIP), on(1, ...TIP)]);
  },
};
