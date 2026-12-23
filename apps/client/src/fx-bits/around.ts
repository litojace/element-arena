import { WORLD_ART } from "../../../../packages/shared/src/world-art";

/**
 * Where to stand a piece (fx.stand) that goes over or behind one fighter,
 * wherever on the court it is. The engine sorts standing things in steps of
 * 16, so one put less than half a step in front of a fighter lands behind it
 * on half of the floor.
 */
const CLEAR = 9;

/** Over the fighter whose middle is at `y`. */
export const inFrontOf = (y: number) => y + WORLD_ART.fighterFeet + CLEAR;
/**
 * Behind the fighter whose middle is at `y`: above that middle, since what
 * stands past a block's front edge, anywhere on the court, is raised to it.
 */
export const inBackOf = (y: number) => y - 1;
