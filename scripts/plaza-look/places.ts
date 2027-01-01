/*
 * The places the Plaza is looked at in (corner.spec.ts): where you stand, and
 * the five champions who walk there, passing behind and in front of what
 * stands around.
 */
import type { Walker } from "./crowd";

const WHO = [
  ["voltkit", "Nova"],
  ["mossloth", "Biscuit"],
  ["pyranda", "Miso"],
  ["lumoth", "Pip"],
  ["shadopus", "Juno"],
] as const;
type Beat = readonly (readonly [number, number])[];

/** The five walkers, in the order of WHO, each on a beat of its own. */
const walking = (...beats: Beat[]): Walker[] =>
  beats.map((beat, i) => ({ character: WHO[i]![0], name: WHO[i]![1], beat }));

const at = (x: number, y: number, ...beats: Beat[]) => ({
  here: [x, y] as [number, number],
  crowd: walking(...beats),
});

export const PLACES = {
  /** The corner by the fountain. */
  corner: at(
    1350,
    1110,
    [
      [1010, 1222],
      [850, 1226],
      [840, 1150],
      [1010, 1150],
    ],
    [
      [1135, 1250],
      [1130, 1310],
      [960, 1310],
      [1130, 1310],
    ],
    [
      [1500, 1175],
      [1560, 1172],
      [1585, 1235],
      [1470, 1235],
    ],
    [
      [1590, 1075],
      [1640, 1140],
      [1540, 1060],
    ],
    [
      [1230, 1050],
      [1470, 1045],
    ],
  ),
  /** The houses over the running track. */
  houses: at(
    600,
    480,
    [
      [560, 392],
      [760, 396],
    ],
    [
      [455, 372],
      [330, 380],
    ],
    [
      [640, 690],
      [800, 760],
    ],
    [
      [400, 700],
      [520, 670],
    ],
    [
      [860, 560],
      [760, 520],
    ],
  ),
  /** The ball pitch: its near half, a goal mouth, the scoreboard's feet. */
  pitch: at(
    2280,
    880,
    [
      [2160, 830],
      [2240, 960],
    ],
    [
      [2040, 880],
      [2080, 930],
    ],
    [
      [2400, 850],
      [2440, 960],
    ],
    [
      [2330, 760],
      [2200, 745],
    ],
    [
      [2340, 1010],
      [2250, 1040],
    ],
  ),
  /** The runway and its big screen. */
  stage: at(
    1350,
    510,
    [
      [1200, 400],
      [1290, 420],
    ],
    [
      [1430, 400],
      [1520, 425],
    ],
    [
      [1180, 540],
      [1250, 590],
    ],
    [
      [1470, 560],
      [1540, 520],
    ],
    [
      [1345, 400],
      [1352, 450],
    ],
  ),
  /** The pond with its dock and the boat. */
  pond: at(
    1960,
    1350,
    [
      [1880, 1380],
      [1900, 1470],
    ],
    [
      [2100, 1250],
      [2200, 1240],
    ],
    [
      [1820, 1420],
      [1700, 1425],
    ],
    [
      [1990, 1300],
      [1900, 1290],
    ],
    [
      [2010, 1418],
      [2040, 1418],
    ],
  ),
  /** Volt Boba's truck under the far houses. */
  cafe: at(
    1900,
    500,
    [
      [1760, 560],
      [1690, 570],
    ],
    [
      [2050, 430],
      [2120, 470],
    ],
    [
      [1980, 540],
      [1900, 560],
    ],
    [
      [2280, 400],
      [2200, 440],
    ],
    [
      [1830, 600],
      [1780, 640],
    ],
  ),
  /** The south gate, its arch and the flower beds along the fence. */
  gate: at(
    1350,
    1500,
    [
      [1260, 1480],
      [1180, 1500],
    ],
    [
      [1440, 1470],
      [1520, 1480],
    ],
    [
      [1390, 1590],
      [1330, 1600],
    ],
    [
      [1600, 1510],
      [1680, 1500],
    ],
    [
      [1100, 1540],
      [1020, 1520],
    ],
  ),
};
export type Place = keyof typeof PLACES;
