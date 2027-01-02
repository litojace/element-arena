/** Shots 47 to 50: all asleep, the lights come back, the 8 is a 7, and the one
 *  on guard blinked once. */
import type { MoveStage } from "../../../../../apps/client/src/animation/champion-moves";
import { alive, blinks } from "../../../engine/acting";
import { both, turning } from "../../../engine/arm-poses";
import { bump, ease, mix } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
import type { Actor, DrawsOn } from "../cast/roof-actors";
import { BY_THE_FLAME, DAWN } from "../roof/night";
import { ASLEEP_ON_TAIL, sleeping } from "../shots/asleep-on-tail";
import {
  BEHIND_LID,
  IN_THE_ROW,
  LEFT_EYE_SHUT,
  MORNING_SHOTS,
  sleepsOn,
} from "../shots/morning";
import { changed } from "./changed";
import { shotOf, type Clip } from "./clip";
import { flickers } from "./flickers";
import { lineIn, saying } from "./lines";
import { ROWS_COME_BACK } from "../plan/moments";

/** Out with its breath, and in again: never gone. */
const bubbleAt = (t: number) => 0.8 + 0.3 * Math.sin(t * 2.6 - 0.6);
const ALL_ASLEEP: Clip = {
  shot: ASLEEP_ON_TAIL,
  seconds: 2.1,
  moves: (t, _, ready) => ({
    ...sleeping(ready, t, bubbleAt(t)),
    state: {
      night: {
        ...{ ...BY_THE_FLAME, flameGlow: 0, rain: 0 },
        flame: 0.85 * flickers(t),
      },
    },
  }),
};

/** As bright as each row is then, the nearest first. */
const SHINES = [1, 0.95, 0.8, 0.65, 0.5] as const;
const ROW_BY_ROW: Clip = {
  shot: shotOf(MORNING_SHOTS, 48),
  seconds: 1.5,
  moves(t, _, ready) {
    const signs = ease(t, 1.22, 1.34);
    return {
      ...sleeping(ready, 3 + t, bubbleAt(3 + t)),
      state: {
        night: {
          ...DAWN,
          ...{ cat: DAWN.cat * signs, ramen: DAWN.ramen * signs },
          ...{ open: DAWN.open * signs, lamps: DAWN.lamps * signs },
          rows: ROWS_COME_BACK.map(
            (at, i) => SHINES[i] * ease(t, at, at + 0.09),
          ),
        },
      },
    };
  },
};

/** The bubble pops, and two eyes come up behind the lid. */
const COMES_UP = [0.72, 1.06] as const,
  /** Up from its place at the row's end, and round out of the picture. */
  LEAVES_ROW = [0.2, 0.45] as const,
  OUT_OF_ROW = 7.13,
  /** Its head is behind the box until then, in rig units. */
  HID = 40;
/** What is under the floor it stands on is not there. */
const notBelowFloor: DrawsOn = ({ c, p }) =>
  c.clearRect(0, p.y, c.canvas.width, c.canvas.height);
const SEVEN: Clip = {
  shot: shotOf(MORNING_SHOTS, 49),
  seconds: 1.4,
  moves(t, { who, ...rest }, ready) {
    const { sleepers } = sleepsOn(
        ready,
        t < LEAVES_ROW[1] ? [...IN_THE_ROW, "pyranda"] : IN_THE_ROW,
        5 + t,
      ),
      up = ease(t, ...COMES_UP);
    return {
      ...rest,
      who: [
        ...changed(sleepers, {
          pyranda: {
            at: {
              x: OUT_OF_ROW + 0.7 * ease(t, ...LEAVES_ROW),
              y: -0.95,
              up: 0,
            },
          },
        }),
        ...(up > 0
          ? who
              .filter(({ id }) => id === "pyranda")
              .map((it): Actor => ({
                ...it,
                before: up < 1 ? [notBelowFloor] : [],
                act(s) {
                  it.act?.(s);
                  alive(s, t, 4, 0.6);
                  s.move(0, HID * (1 - up) - 1.5 * bump(t, 1, 1.2));
                },
              }))
          : []),
      ],
    };
  },
};

const ALL_NIGHT = lineIn(50, "ep3-21-pyranda"),
  LONG_BLINK = lineIn(50, "ep3-22-mossloth");
/** Its sunk head comes up for a word, `k` of the way, in rig units and radians:
 *  against what `asleep` (engine/acting.ts) has let sink. */
const headUp = (s: MoveStage, k: number) => {
  s.p.head.y -= 2.2 * k;
  s.p.head.rotation -= 0.08 * s.side * k;
  s.p.ears.rotation -= 0.07 * k;
};
/** One eye, slowly, and only one. */
const OPENS = [3.65, 4.05] as const,
  SHUTS = [6.13, 6.38] as const,
  /** Pyranda hears it, and looks. */
  HEARS = 4;
/** One step back to the right, from where shot 49 left it. */
function stepsBack(who: readonly Actor[], t: number): Actor["at"] {
  const { at } = who.find(({ id }) => id === "pyranda")!,
    k = ease(t, 0, 0.35);
  return {
    x: mix(BEHIND_LID.x, at.x, k),
    y: mix(BEHIND_LID.y, at.y, k),
    up: 0.06 * bump(t, 0, 0.35),
  };
}
const BLINKED_ONCE: Clip = {
  shot: shotOf(MORNING_SHOTS, 50),
  seconds: 6.6,
  faces: {
    mossloth: [{ from: 0, mood: "normal" }],
    pyranda: [{ from: 0, mood: "worried", gaze: "left" }],
  },
  moves(t, { who, ...rest }, ready) {
    const { sleepers } = sleepsOn(ready, IN_THE_ROW, 6 + t),
      open = ease(t, ...OPENS) * (1 - ease(t, ...SHUTS)),
      hears = ease(t, HEARS, HEARS + 0.3);
    const oneAwake =
      open <= 0
        ? sleepers
        : changed(sleepers, {
            mossloth: {
              without: ["eyes"],
              mouth: saying(LONG_BLINK, t, "shut" as const),
              act(s) {
                // (It sleeps on as the still has it: only its head comes up.)
                headUp(s, open);
                s.shut(1 - open);
              },
              before: [LEFT_EYE_SHUT],
            },
          });
    return {
      ...rest,
      who: [
        ...oneAwake,
        ...changed(
          who.filter(({ id }) => id === "pyranda"),
          {
            pyranda: {
              at: stepsBack(who, t),
              mood: t < HEARS ? "surprised" : "worried",
              mouth: saying(ALL_NIGHT, t, "small" as const, "surprised"),
              gaze: t < HEARS ? undefined : "left",
              arms: turning(
                both({ upper: 78, fore: 168 }),
                both({ upper: 72, fore: 150 }),
                hears,
              ).map((it) => ({ ...it, layer: "over" as const })),
              act(s) {
                alive(s, t, 4, 0.8);
                // (A shake of its head at "all night", a nod at "once".)
                tilts(s, mix(3 * Math.sin(t * 9) * bump(t, 0.9, 2), -4, hears));
                s.move(0, -1.8 * bump(t, 2.9, 3.2));
                s.shut(blinks(t, [2.95, 5.2], 0.2));
              },
            },
          },
        ),
      ],
    };
  },
};

export const LONG_BLINK_CLIPS: readonly Clip[] = [
  ALL_ASLEEP,
  ROW_BY_ROW,
  SEVEN,
  BLINKED_ONCE,
];
