// The Storm Twins, version B: the same storm, the two of them as an arch.
// Fizz charges in off one leg, Crackle digs its feet in and skids, and plug
// and outlet meet over the ring. Far to near: the wheel of storm, the far
// conductors, the near ones, each twin's far cords, its bell, its near cords
// (behind the hem, as its rig hangs them), its face, its cap, then the spray
// at their feet, the rain and the spark.
import type { Picture, Poster, Stood, Vec } from "../../poster";
import { meeting, type Spot } from "./meeting";
import { spray } from "./spray";

interface Body {
  /** How far it leans: poses.ts tells its cords for this. */
  tilt: number;
  /** On its cutout: its prongs' ends or its slots, the upper one first. */
  meets: readonly Spot[];
  /** Its feet that dig into the water: where, and how hard. */
  digs: { at: Spot; strong: number }[];
}
const BODIES: Record<string, Body> = {
  "fizz-arch": {
    tilt: 48,
    meets: [
      [0.488, 0.05],
      [0.634, 0.048],
    ],
    digs: [{ at: [0.717, 0.93], strong: 1.1 }],
  },
  "crackle-arch": {
    tilt: -46,
    meets: [
      [0.492, 0.155],
      [0.401, 0.152],
    ],
    digs: [
      { at: [0.049, 0.6], strong: 0.7 },
      { at: [0.294, 0.92], strong: 1.2 },
    ],
  },
  "fizz-steep": {
    tilt: 30,
    meets: [
      [0.514, 0.05],
      [0.67, 0.054],
    ],
    digs: [{ at: [0.65, 0.945], strong: 1 }],
  },
  "crackle-steep": {
    tilt: -28,
    meets: [
      [0.466, 0.157],
      [0.365, 0.161],
    ],
    digs: [
      { at: [0.047, 0.763], strong: 0.6 },
      { at: [0.3, 0.93], strong: 1 },
    ],
  },
};
/** Their feet stand a finger deep. */
const IN_WATER = -0.05;
const stood = (pose: string, at: Vec, tall: number): Stood => ({
  pose,
  at,
  tall,
  tilt: BODIES[pose].tilt,
  stands: { floor: IN_WATER },
});
/** The water over a spot of a foot. */
const onWater = ([x, , z]: Vec): Vec => [x, 0, z];
const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: [0, 1.0, -13], to: [0, 3.2, 0], tall: 41 },
  bosses: [
    stood("fizz-arch", [-3.19, 3.23, 0], 6.5),
    stood("crackle-arch", [2.57, 3.45, 0], 6.87),
  ],
  places: {
    gap: [0, 4.9, -0.2],
    wheel: [0, 16.2, 41],
    pylon0: [-10.6, 0, 8],
    pylon1: [10.6, 0, 8],
    pylon2: [-5.5, 0, 17],
    pylon3: [5.5, 0, 17],
  },
};
export const STORM_TWINS_ARCH: Poster = meeting({
  meets: ({ bosses: [fizz, crackle] }) => [
    BODIES[fizz.pose].meets,
    BODIES[crackle.pose].meets,
  ],
  bite: 1,
  live: 1,
  pictures: {
    hero: HERO,
    lower: { ...HERO, eye: { ...HERO.eye, to: [0, 3.7, 0] } },
    portrait: {
      size: [600, 900],
      eye: { from: [0, 1.0, -13], to: [0, 2.0, 0], tall: 53 },
      bosses: [
        stood("fizz-steep", [-1.96, 2.52, 0], 5.11),
        stood("crackle-steep", [2.05, 2.78, 0], 5.46),
      ],
      places: {
        ...HERO.places,
        gap: [0.25, 4.35, -0.2],
        pylon0: [-5.4, 0, 10],
        pylon1: [5.4, 0, 10],
        pylon2: [-2.6, 0, 20],
        pylon3: [2.6, 0, 20],
      },
    },
    thumb: {
      ...HERO,
      size: [320, 213],
      eye: { from: [0, 1.0, -13], to: [0, 3.3, 0], tall: 37 },
      pen: 0.45,
    },
  },
  under(c, { bosses }, see, on) {
    bosses.forEach(({ pose }, i) =>
      BODIES[pose].digs.forEach(({ at, strong }, k) =>
        // Fizz kicks its water back; Crackle ploughs its own up as it is shoved.
        spray(c, see, onWater(on(i, ...at)), {
          way: i ? 1 : -1,
          strong,
          seed: 4 + i * 7 + k * 12,
        }),
      ),
    );
  },
});
