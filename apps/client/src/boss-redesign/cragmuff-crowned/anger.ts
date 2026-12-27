// How angry he is, chapter by chapter, from every side: his horns crack and
// heat up, light shines between the curls of his wool, and amber breaks out
// through his back. (His crown breaks with them: crown.ts.)
import { add, unit, vec, type Vec } from "../kit/view";
import type { Part } from "../sculpt/scene";
import type { Chapter } from "./crown";
import { cluster, type Spike } from "./crystals";
import { BODY } from "./measures";
import type { Stuff } from "./palette";

/** Amber grown out through his wool: where, and how big. */
interface Growth {
  /** From the middle of his body. */
  toward: Vec;
  tall: number;
  wide: number;
}
export interface Anger {
  /** How wide the cracks in his horns have opened, and how red they glow. */
  horn: { crack: number; hot: number };
  /** The light between his curls: how wide, and over how much of his wool. */
  wool: { seam: number; over: number };
  growths: Growth[];
}
const CALM: Anger = {
  horn: { crack: 0, hot: 0 },
  wool: { seam: 0, over: 0 },
  growths: [],
};
const ANGRY: Record<2 | 3, Anger> = {
  2: {
    horn: { crack: 0.085, hot: 0.3 },
    wool: { seam: 3.4, over: 0.36 },
    growths: [
      { toward: vec(0.52, 0.85, -0.3), tall: 48, wide: 12 },
      { toward: vec(-0.42, 0.8, -0.72), tall: 42, wide: 11 },
    ],
  },
  3: {
    horn: { crack: 0.13, hot: 0.75 },
    wool: { seam: 5, over: 0.58 },
    growths: [
      { toward: vec(0.54, 0.85, -0.26), tall: 50, wide: 12.5 },
      { toward: vec(-0.44, 0.8, -0.72), tall: 46, wide: 12 },
      { toward: vec(-0.66, 0.72, 0.1), tall: 40, wide: 10.5 },
      { toward: vec(0.34, 0.72, -0.86), tall: 40, wide: 10.5 },
      { toward: vec(0.02, 0.98, -0.5), tall: 56, wide: 13.5 },
    ],
  },
};
/** Burnt from the start (Ascendant): it glows before anything angers it. */
const SMOLDERING: Anger = {
  horn: { crack: 0.06, hot: 0.2 },
  wool: { seam: 2.8, over: 0.28 },
  growths: [],
};
export const angerOf = (chapter: Chapter, m: Stuff): Anger =>
  chapter > 1 ? ANGRY[chapter as 2 | 3] : m.split ? SMOLDERING : CALM;

/** Three crystals from one root: the tallest straight out, two beside it. */
const spikesOf = ({ toward, tall, wide }: Growth): Spike[] => {
  const roll = -Math.atan2(toward.x, toward.y) * 0.75,
    tip = Math.atan2(toward.z, toward.y) * 0.75;
  return [
    [roll, tip, tall, wide, 0],
    [roll + 0.5, tip + 0.12, tall * 0.64, wide * 0.78, -wide * 0.7],
    [roll - 0.52, tip - 0.1, tall * 0.56, wide * 0.74, wide * 0.7],
  ];
};
export const growths = (anger: Anger, m: Stuff): Part[] =>
  anger.growths.map((growth, i) => {
    const out = unit(growth.toward),
      { at, size } = BODY;
    return cluster(
      `growth${i}`,
      add(at, vec(out.x * size.x, out.y * size.y, out.z * size.z)),
      spikesOf(growth),
      m,
      0.08,
    );
  });
