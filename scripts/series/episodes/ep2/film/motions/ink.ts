/** The wall, the dark, the eight and the eye: shots 56 to 64. */
import { bump, ease, mix } from "../../../../engine/time";
import type { Actor } from "../../cast/actors";
import { bows, tilts } from "../../cast/leaning";
import { LAMPS } from "../../kitchen-map";
import { ALL_LIT, dimmed, type Evening } from "../../kitchen/evening";
import { backAgain, PITCH_DARK } from "../../shots/after-slam";
import {
  stillRunning,
  AT_THE_EYE,
  BEAD,
  showsTheEye,
  TINY,
} from "../../shots/ink";
import { drawChalkInTheDark } from "../chalk-in-the-dark";
import type { Motion } from "../motion";
import { THE_END } from "../the-end";
import { evenly, lensBetween, shivers, trucked, winksAt } from "../moves";

const alongTheWall: Motion = {
  nears: 0,
  // (The one that comes to the box is still on its way.)
  scene: ({ t, lasts }, still, ready) => ({
    lens: trucked(still.lens, mix(0.2, 0, evenly(t, 0, lasts, 0.6))),
    covers: stillRunning(ready, mix(0.12, 1, evenly(t, 0, lasts - 0.1, 0.1))),
  }),
};

/** Two by two toward the one right over them; then that one. */
const GO_OUT: Readonly<Record<number, number>> = {
  ...{ [-3]: 0.2, [-1.5]: 0.2, 0: 0.8, 1.5: 0.8, 6: 1.3, 3: 1.3, 4.5: 1.8 },
};
const FADES = 0.36;
const lampsFade: Motion = {
  nears: 0,
  scene({ t }) {
    const day = ease(t, 0.2, 1.6),
      last = ease(t, GO_OUT[4.5], GO_OUT[4.5] + FADES);
    return {
      evening: {
        ...dimmed(ALL_LIT, mix(mix(1, 0.45, day), 0, last)),
        ...{ fire: 0, workLamp: 1 - day },
        lamps: LAMPS.map((x) => 1 - ease(t, GO_OUT[x], GO_OUT[x] + FADES)),
      },
    };
  },
};

/** All that burns, `k` of the way from a bead to a tiny flame. */
const burns = (it: Actor, k: number, glows = 1.4 * k) => {
  const flame = mix(BEAD, TINY, k);
  return {
    glows,
    flame: it.id === "cindrake" ? flame : undefined,
    tail: it.tail && { ...it.tail, fire: Math.sqrt(flame) },
  };
};
const IDS = ["pyranda", "mossloth", "voltkit", "cindrake"] as const;
const each = <T>(told: (id: (typeof IDS)[number]) => T) =>
  Object.fromEntries(IDS.map((id) => [id, told(id)])) as Record<
    (typeof IDS)[number],
    T
  >;

const nobodyMoves: Motion = {
  nears: 0,
  who(m, still) {
    const { t } = m,
      ducks = 1 - ease(t, 0, 0.5),
      eyes = ease(t, 0.2, 0.42);
    return each((id) => ({
      ...{ ...burns(still(id), ducks), eyesShine: eyes, stares: true },
      ...(id === "mossloth" && t < m.says(0, 1) - 0.35
        ? { mouth: "shut" as const, gaze: undefined }
        : {}),
    }));
  },
  faces: { mossloth: [{ mood: "normal" }] },
};

/** scritch: to the box. scritch: at each other. (As their sounds are placed in
 *  plan/sounds.ts.) */
const STROKES = [
    [0.45, 1.25],
    [1.65, 2.45],
  ] as const,
  TURNS = { box: 0.7, others: 2.2 } as const;
/** One after the other: no two blink together. */
const LATER = {
  pyranda: 0,
  voltkit: 0.2,
  cindrake: 0.38,
  mossloth: 0,
} as const;
const EACH_OTHER: Partial<Record<Actor["id"], Actor["gaze"]>> = {
  ...{ pyranda: "right", voltkit: "right", cindrake: "left" },
};
const notYou: Motion = {
  nears: 0,
  who({ t }) {
    return each((id) => {
      if (id === "mossloth") return {};
      const gaze = EACH_OTHER[id],
        box = TURNS.box + LATER[id],
        others = TURNS.others + LATER[id];
      return {
        ...(t < box ? { gaze: undefined } : {}),
        ...(t > others ? { gaze } : {}),
        stares: true,
        act(s: Parameters<typeof bows>[0]) {
          s.shut(winksAt(t, [box, others]));
        },
      };
    });
  },
  over: (c, t, _, { lens }) => drawChalkInTheDark(c, t, lens, STROKES),
  faces: {
    pyranda: [{ mood: "worried" }, { mood: "worried", gaze: "right" }],
    voltkit: [{ mood: "surprised" }, { mood: "surprised", gaze: "right" }],
    cindrake: [{ mood: "worried" }, { mood: "worried", gaze: "left" }],
  },
};

/** So much of the way from the dark to this evening. */
const comesOn = (to: Evening, k: number): Evening => ({
  ...{ ...to, dusk: mix(PITCH_DARK.evening.dusk, to.dusk, k) },
  lamps: to.lamps.map((power) => power * k),
});
const theEight: Motion = {
  nears: 0.05,
  who: ({ t }, still) =>
    Object.fromEntries(
      (["mossloth"] as const).map((id) => [
        id,
        {
          ...burns(still(id), ease(t, 0.2, 0.6)),
          eyesShine: 1 - ease(t, 0.7, 1),
        },
      ]),
    ),
  scene({ t }, still) {
    const k = ease(t, 0.7, 1);
    return {
      evening: comesOn(still.evening, k),
      things: still.things?.map((it) => ({
        ...it,
        lights: it.lights.map((own) => ({ ...own, power: own.power * k })),
      })),
    };
  },
};
const numberEight: Motion = {
  nears: 0.06,
  who: (m) => ({
    pyranda: {
      stares: true,
      act(s) {
        const reads = m.says(0) + 0.45,
          sinks = ease(m.t, reads, reads + 0.35);
        bows(s, -6 * ease(m.t, 0.1, 0.5));
        s.p.ears.rotation -= s.side * 0.22 * sinks;
      },
    },
  }),
};
const noButter: Motion = {
  who: ({ t, says }) => ({
    cindrake: {
      flame:
        0.3 -
        0.1 * bump(t, says(0) + 0.75, says(0) + 1.35) +
        0.045 * Math.sin(t * 19) +
        0.03 * Math.sin(t * 31),
      act(s) {
        shivers(s, t, 0.35);
        tilts(s, -3 * ease(t, 0.3, 1));
      },
    },
  }),
};

/** Lamp after lamp, away from us; the last stays dead; an eye; and in. */
const COMES = { first: 0.35, every: 0.55, over: 0.4 } as const,
  OPENS = { from: 2.9, to: 3.3 } as const,
  GOES_IN = 3,
  STILL = 4;
const theEye: Motion = {
  nears: 0,
  scene({ t }, still) {
    const lit =
      1 +
      [0, 1, 2, 3].reduce((sum, i) => {
        const at = COMES.first + i * COMES.every;
        return sum + ease(t, at, at + COMES.over);
      }, 0);
    return {
      evening: backAgain(lit),
      lens: lensBetween(still.lens, AT_THE_EYE, ease(t, GOES_IN, STILL)),
    };
  },
  over(c, t, _, { lens }) {
    const open =
      0.85 * ease(t, OPENS.from, OPENS.to) * (1 - bump(t, 3.66, 3.84));
    if (open > 0.02) showsTheEye(c, lens, open);
  },
};
/** Everything stops, and three words come over it. */
const andStill: Motion = {
  ...{ nears: 0, frozen: true, words: THE_END.soundWords },
  who: () => each(() => ({ stares: true })),
};

export const INK_MOVES: Readonly<Record<number, Motion>> = {
  ...{ 56: alongTheWall, 57: lampsFade, 58: nobodyMoves, 59: notYou },
  ...{ 60: theEight, 61: numberEight, 62: noButter, 63: theEye, 64: andStill },
};
