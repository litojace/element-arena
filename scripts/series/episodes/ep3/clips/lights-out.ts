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
import { lineIn, saying } from "./lines";
import { HAT_SLIPS, GOES_OUT } from "../plan/moments";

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
  moves(t, { who: [coilemur, puffball, pyranda] }) {
    const dims = ease(t, GOES_OUT.open, 1.5);
    return {
      state: { night: nightAt(t) },
      who: [
        { ...coilemur, act: (s) => alive(s, t, 2.1, 0.7) },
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

const OOPS = lineIn(36, "ep3-16-voltkit"),
  LOOKS_AT_IT = [0.12, 0.42] as const;
const OOPS_IN_THE_DARK: Clip = {
  shot: shotOf(SHORT_CIRCUIT, 36),
  seconds: 2,
  moves(t, { who: [coilemur, puffball], lights = [] }, { hat }) {
    const slips = ease(t, ...HAT_SLIPS),
      // After the word nothing moves but the hat.
      stirs = 1 - ease(t, HAT_SLIPS[0] - 0.12, HAT_SLIPS[0]),
      comes = clamp(0.35 + 0.65 * ease(t, 0, 0.6));
    return {
      state: { night: BLACKOUT },
      lights: lights.map((it) => ({ ...it, power: it.power * comes })),
      who: [
        { ...coilemur, act: (s) => alive(s, t, 2.1, 0.7 * stirs) },
        {
          ...{ ...puffball, says: undefined },
          glows: 0.5 * comes,
          mouth: saying(OOPS, t, "small" as const, "worried"),
          behind: [furBall(0.2 + Math.min(t, HAT_SLIPS[0]) * 0.3)],
          before: [
            hatOn(hat, { x: mix(1, 10, slips), turn: mix(8, 34, slips) }),
          ],
          act(s) {
            alive(s, t, 3.2, 0.7 * stirs);
            tilts(s, 4 * ease(t, ...LOOKS_AT_IT));
            s.shut(blinks(t, [0.3]));
          },
        },
      ],
    };
  },
};

export const LIGHTS_OUT: readonly Clip[] = [ROW_BY_ROW, OOPS_IN_THE_DARK];
