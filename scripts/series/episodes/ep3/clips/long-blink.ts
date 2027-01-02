/** Shots 47, 49 and 50: all asleep, the morning, the 8 is a 7, and the one
 *  on guard blinked once. */
import type { MoveStage } from "../../../../../apps/client/src/animation/champion-moves";
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT } from "../../../engine/arm-poses";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { gaitAt, stepsOver } from "../../../engine/gait";
import { between } from "../../../engine/skeleton";
import { RIG_TALL } from "../../../engine/studio";
import { TAILS } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
import { stridesClear } from "../cast/clawed";
import type { Actor } from "../cast/roof-actors";
import { BY_THE_FLAME } from "../roof/night";
import { BUBBLE_POPS, COUNTS, SCURRIES } from "../plan/moments";
import { AT_ITS_NOSE, burstBubble, sleepBubble } from "../props/sleep-bubble";
import {
  ASLEEP_ON_TAIL,
  PYRANDA_SITS,
  sleeping,
} from "../shots/asleep-on-tail";
import {
  BEHIND_LID,
  IN_THE_ROW,
  LEFT_EYE_SHUT,
  MORNING_SHOTS,
  SEVEN_ON,
  sleepsOn,
} from "../shots/morning";
import { changed } from "./changed";
import { shotOf, type Clip } from "./clip";
import { flickers } from "./flickers";
import { hop } from "./hop";
import { lineIn, saying } from "./lines";
import { turnsRound } from "./turns-round";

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

/** Both mitts on the lid's far edge. */
const OVER_LID = { upper: 62, fore: 40 } as const;
/** Shot 49, the same picture as 47 by day. Its bubble bursts, it yawns with its
 *  eyes shut, and wakes, content; its eyes pass over the box, stop, and go
 *  back. */
const WAKES_AT = 1.06,
  /** So long the bubble takes to burst, in seconds. */
  BURSTS = 0.14,
  YAWNS = [0.72, 1.06] as const,
  WAKES: readonly FaceMark[] = [
    { from: 0, mood: "gentle", gaze: "down" },
    { from: 1.06, mood: "gentle", gaze: "left" },
    { from: 1.36, mood: "gentle", gaze: "up" },
    { from: 1.74, mood: "normal", gaze: "down-left" },
    { from: 1.9, mood: "surprised", gaze: "left" },
    { from: 2.55, mood: "worried", gaze: "down" },
    { from: 2.9, mood: "worried", gaze: "left" },
    { from: 3.1, mood: "worried", gaze: "right" },
    { from: 3.34, mood: "worried" },
  ],
  /** What it has seen gets to it. */
  STARTS = 1.9;
const SEVEN: Clip = {
  shot: shotOf(MORNING_SHOTS, 49),
  seconds: 3.6,
  faces: { pyranda: WAKES },
  moves(t, { who, ...rest }) {
    const { face, shut } = faceAt(t, WAKES),
      { at } = who.find(({ id }) => id === "pyranda")!,
      starts = ease(t, STARTS, STARTS + 0.1),
      runs = clamp((t - SCURRIES[0]) / (SCURRIES[1] - SCURRIES[0])),
      there = ease(t, ...SCURRIES),
      running = runs > 0 && runs < 1,
      turn = turnsRound(t, SCURRIES[0], -1),
      x = mix(at.x, BEHIND_LID.x, there),
      way = stepsOver({ from: at.x, to: BEHIND_LID.x, size: 1 / RIG_TALL }),
      gait = gaitAt(way, { x, y: 0, size: 1 / RIG_TALL }, "left"),
      counts = Math.max(...COUNTS.map((on) => bump(t, on - 0.09, on + 0.09))),
      yawns = bump(t, ...YAWNS);
    // Shut until it wakes, and then half shut until it sees.
    const lids = Math.max(
      shut,
      1 - ease(t, WAKES_AT, WAKES_AT + 0.1),
      0.35 * (1 - starts),
    );
    return {
      ...rest,
      who: changed(who, {
        pyranda: {
          at: {
            x,
            y: mix(at.y, BEHIND_LID.y, there),
            up: 0.05 * hop(t, STARTS, STARTS + 0.2),
          },
          ...{ mood: face.mood, gaze: face.gaze, layer: runs > 0 ? 3 : 0 },
          mouth:
            yawns > 0.3
              ? "open"
              : t < STARTS
                ? "shut"
                : t < 3.34
                  ? "small"
                  : "open",
          ...(runs > 0 && {
            sits: 0,
            foot: undefined,
            legs: running ? gait.legs : undefined,
            facing: running ? ("left" as const) : ("down" as const),
          }),
          tail: {
            ...(runs > 0 ? TAILS.stiff : PYRANDA_SITS),
            fire: 1 + 0.7 * bump(t, STARTS, STARTS + 0.4),
          },
          arms: running
            ? stridesClear("pyranda", gait.swing)
            : runs >= 1
              ? [
                  { ...arm("armL", OVER_LID), layer: "over" },
                  {
                    ...arm(
                      "armR",
                      between(
                        OVER_LID,
                        { upper: 74, fore: mix(128, 104, counts) },
                        ease(t, 2.5, 2.6) * (1 - ease(t, 2.9, 3.05)),
                      ),
                    ),
                    layer: "over",
                  },
                ]
              : undefined,
          before:
            t < BUBBLE_POPS
              ? [sleepBubble(AT_ITS_NOSE, bubbleAt(3 + t))]
              : t < BUBBLE_POPS + BURSTS
                ? [
                    burstBubble(
                      AT_ITS_NOSE,
                      bubbleAt(3 + BUBBLE_POPS),
                      (t - BUBBLE_POPS) / BURSTS,
                    ),
                  ]
                : runs < 1
                  ? turn.before
                  : [],
          act(s) {
            alive(s, t, mix(1.6, 4, starts), 0.8);
            // (A yawn lifts its chin.)
            s.p.head.y += 1.2 * (1 - ease(t, 0.5, 0.9)) - 1.4 * yawns;
            // Its ears stand up.
            s.p.ears.rotation -= 0.1 * starts * s.side;
            if (running) s.move(0, -gait.rise);
            const bends = ease(t, 2.5, 2.62) * (1 - ease(t, 2.86, 3));
            s.move(0, 3 * bends);
            s.squash(1, 1 + 0.04 * starts - 0.05 * bends);
            tilts(s, -5 * bends);
            const turns = runs < 1 && t > STARTS;
            if (turns) turn.act(s);
            s.shut(Math.max(lids, turns ? turn.shut : 0));
          },
        },
      }),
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
const OPENS = [2.9, 3.25] as const,
  SHUTS = [5.24, 5.46] as const,
  /** Pyranda hears it, and looks. */
  HEARS = 3.5,
  /** "...blinked ONCE." Its mitts, held out all along, come together. */
  AT_ONCE = [2.47, 2.67] as const;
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
  seconds: 5.6,
  faces: {
    mossloth: [{ from: 0, mood: "normal" }],
    pyranda: [{ from: 0, mood: "worried", gaze: "left" }],
  },
  moves(t, { who, ...rest }, ready) {
    const { sleepers } = sleepsOn(
        ready,
        IN_THE_ROW,
        SEVEN_ON + SEVEN.seconds + t,
      ),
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
              arms: both(
                between(FRONT.shows, FRONT.belly, ease(t, ...AT_ONCE)),
              ).map((it) => ({ ...it, layer: "over" as const })),
              act(s) {
                alive(s, t, 4, 0.8);
                // (A shake of its head at "all night", a nod at "once".)
                tilts(
                  s,
                  mix(3 * Math.sin(t * 9) * bump(t, 0.75, 1.85), -4, hears),
                );
                s.move(0, -1.8 * bump(t, 2.55, 2.85));
                s.shut(blinks(t, [2.55, 4.65], 0.2));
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
  SEVEN,
  BLINKED_ONCE,
];
