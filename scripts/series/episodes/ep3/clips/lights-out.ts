/** Shots 35 and 36: the dark goes away from us over the city, row by row; and
 *  two eyes that are sorry. */
import { alive, blinks } from "../../../engine/acting";
import { clamp, ease, mix } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
import { hatOn } from "../props/hat-on";
import { furBall } from "../props/puffball";
import { BLACKOUT, NEON_NIGHT, type Night } from "../roof/night";
import { SHORT_CIRCUIT } from "../shots/short-circuit";
import { shotOf, type Clip } from "./clip";
import { lineAt, saying } from "./lines";

/** When each goes out: near us first, and the further the longer it takes.
 *  The sound script's clacks fall on the same moments. */
export const GOES_OUT = {
  ...{ cat: 0.16, ramen: 0.36, open: 0.52, lamps: 0.68, doors: 0.8 },
  rows: [0.94, 1.1, 1.3, 1.55, 1.86],
} as const;
const FADES = 0.09;
const lit = (t: number, out: number) => 1 - ease(t, out, out + FADES);
const nightAt = (t: number): Night => {
  const doors = lit(t, GOES_OUT.doors);
  return {
    ...NEON_NIGHT,
    ...{ cat: lit(t, GOES_OUT.cat), ramen: lit(t, GOES_OUT.ramen) },
    ...{ open: lit(t, GOES_OUT.open), lamps: lit(t, GOES_OUT.lamps) },
    ...{ stairs: doors, elevator: doors, room: doors },
    rows: GOES_OUT.rows.map((out) => lit(t, out)),
  };
};
/** What each keeps of its own light: a bead, never nothing. */
const BEAD = { voltkit: 0.35, pyranda: 0.25 } as const;
const ROW_BY_ROW: Clip = {
  shot: shotOf(SHORT_CIRCUIT, 35),
  seconds: 3,
  moves(t, { who: [puffball, pyranda] }) {
    const dims = ease(t, GOES_OUT.open, 1.5);
    return {
      state: { night: nightAt(t) },
      who: [
        {
          ...{ ...puffball, glows: mix(1, BEAD.voltkit, dims) },
          behind: [furBall(0.2 + t * 0.3)],
          act: (s) => alive(s, t, 3.2, 0.6),
        },
        {
          ...{ ...pyranda, glows: mix(1, BEAD.pyranda, dims) },
          act(s) {
            alive(s, t, 4, 0.8);
            s.shut(blinks(t, [2.2]));
          },
        },
      ],
    };
  },
};

const OOPS = lineAt("ep3-16-voltkit", 0.5),
  SLIPS = [0.12, 0.42] as const;
const OOPS_IN_THE_DARK: Clip = {
  shot: shotOf(SHORT_CIRCUIT, 36),
  seconds: 1.6,
  moves(t, { who: [coilemur, puffball], lights = [] }, { hat }) {
    const slips = ease(t, ...SLIPS),
      comes = clamp(0.35 + 0.65 * ease(t, 0, 0.6));
    return {
      state: { night: BLACKOUT },
      lights: lights.map((it) => ({ ...it, power: it.power * comes })),
      who: [
        { ...coilemur, act: (s) => alive(s, t, 2.1, 0.7) },
        {
          ...{ ...puffball, says: undefined },
          glows: 0.5 * comes,
          mouth: saying(OOPS, t, "small" as const, "worried"),
          behind: [furBall(0.2 + t * 0.3)],
          before: [
            hatOn(hat, { x: mix(1, 10, slips), turn: mix(8, 34, slips) }),
          ],
          act(s) {
            alive(s, t, 3.2, 0.7);
            tilts(s, 4 * slips);
            s.shut(blinks(t, [0.3]));
          },
        },
      ],
    };
  },
};

export const LIGHTS_OUT: readonly Clip[] = [ROW_BY_ROW, OOPS_IN_THE_DARK];
