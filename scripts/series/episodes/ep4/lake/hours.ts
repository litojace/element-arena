/** The lake's three lights: blue dusk, night without a moon, pale morning.
 *  What is painted is painted in daylight; these say what is left of it. */
import type { Light, Lit, RoomLight } from "../../ep2/kitchen/surfaces";
import type { Glow } from "../../ep3/roof/night";
import type { Rim } from "../../ep3/cast/rim-light";
import { LAMP, LAMPS } from "./map";

export interface Hour {
  /** The sky from its top to the horizon, and its clouds. */
  sky: readonly [string, string, string, string];
  cloud: string;
  stars: number;
  /** What falls on everything without any lamp. */
  light: Light;
  /** How much a figure is kept readable (surfaces.ts, `bright`). */
  bright: number;
  /** The haze over the ice: its color, where it begins, and how many units
   *  behind that two thirds of everything are gone. */
  fog: {
    color: string;
    from: number;
    deep: number;
    banks: number;
    /** So thick that nothing of the far shore is seen. */
    hidesShore?: true;
  };
  /** Along the upper edges of the cast, where it is dark (ep3/cast/rim-light.ts). */
  rim?: Rim;
  /** Each lamp of the shore, 0 to 1. */
  lamps: readonly number[];
  /** How bright the stars stand in clear ice; none without it. */
  starsInIce?: number;
}
export const DUSK: Hour = {
  sky: ["#27407a", "#5474ab", "#93a7cf", "#e2c3c6"],
  cloud: "#b9b4d6",
  stars: 0.12,
  light: [0.7, 0.79, 0.98],
  bright: 0.9,
  fog: { color: "#b4c3e6", from: -2.4, deep: 22, banks: 0.9 },
  lamps: [1, 1, 1],
};
/** The fog has lifted: stars above and in the ice (shot 42 on). */
export const CLEAR_NIGHT: Hour = {
  sky: ["#070d24", "#0e1b3d", "#1c3260", "#36517f"],
  cloud: "#24386a",
  stars: 1,
  light: [0.32, 0.41, 0.64],
  bright: 0.86,
  rim: { color: "#d6ecff", much: 0.7 },
  fog: { color: "#253a62", from: -3.5, deep: 30, banks: 0 },
  lamps: [1, 1, 1],
  starsInIce: 0.75,
};
/** Before that: no star and no peak, only fog (shots 14 to 41), palest where
 *  the ice ends in it. */
export const NIGHT: Hour = {
  ...CLEAR_NIGHT,
  sky: ["#142346", "#1d3059", "#2c4470", "#445f8f"],
  cloud: "#2c4470",
  stars: 0,
  fog: {
    ...{ color: "#445f8f", from: -3.5, deep: 24, banks: 0.62 },
    hidesShore: true,
  },
  starsInIce: undefined,
};
export const MORNING: Hour = {
  sky: ["#7fa6d6", "#a9c6e6", "#dbe4f0", "#ffdcc0"],
  cloud: "#fff3ea",
  stars: 0,
  light: [1, 0.98, 1],
  bright: 1,
  fog: { color: "#e4e9f2", from: -3, deep: 17, banks: 0.5 },
  lamps: [0, 0, 0],
};

const WARM = [1.35, 0.86, 0.42] as const;
const lampAt = (i: number) => ({ ...LAMPS[i], up: LAMP.light });
export const lakeLight = (
  { light, bright, lamps }: Hour,
  carried: readonly Lit[] = [],
): RoomLight => ({
  ...{ dusk: light, bright },
  lights: [
    ...lamps.map((power, i): Lit => ({
      at: { ...lampAt(i), y: lampAt(i).y + 0.25 },
      ...{ color: WARM, reach: 3.6, power: power * 0.85 },
    })),
    ...carried,
  ].filter(({ power }) => power > 0.01),
});
/** The glow in the cold air round each lamp. */
export const lampGlows = ({ lamps }: Hour): Glow[] =>
  lamps.map((power, i) => ({
    at: { ...lampAt(i), y: lampAt(i).y + 0.02 },
    ...{ reach: 0.95, color: WARM, power: power * 0.62 },
  }));
