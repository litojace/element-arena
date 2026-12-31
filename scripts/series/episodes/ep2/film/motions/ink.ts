/** The wall, the dark, the eight and the eye: shots 56 to 64. */
import { both, SIDE } from "../../../../engine/arm-poses";
import { TAILS } from "../../../../engine/tail-poses";
import { bump, ease, mix } from "../../../../engine/time";
import type { Actor } from "../../cast/actors";
import { SHRUNK } from "../../cast/cindrake-poses";
import { bows, tilts } from "../../cast/leaning";
import { PATTED } from "../../cast/voltkit-poses";
import { LAMPS } from "../../kitchen-map";
import { ALL_LIT, dimmed, type Evening } from "../../kitchen/evening";
import { backAgain, PITCH_DARK } from "../../shots/after-slam";
import {
  curling,
  stillRunning,
  AT_THE_EYE,
  AT_THE_WALL,
  BEAD,
  HUDDLED,
  IN_THE_DARK_FROM,
  showsTheEye,
  TINY,
} from "../../shots/ink";
import { drawChalkInTheDark } from "../chalk-in-the-dark";
import type { Motion } from "../motion";
import { THE_END } from "../the-end";
import {
  evenly,
  lensBetween,
  shutFrom,
  trucked,
  walks,
  wavers,
  winksAt,
} from "../moves";

/** Seconds of 56: Cindrake, and then Voltkit, come out from behind the others. */
const COMES_OUT = {
  // (Under way in the first picture: it comes over from beside the box.)
  cindrake: { start: 0, end: 0.75 },
  voltkit: { start: 0.6, end: 1.3 },
} as const;
/** Along the wall to the right, and then its back to us again. */
function comesOut(id: keyof typeof COMES_OUT, t: number): Partial<Actor> {
  const { start, end } = COMES_OUT[id],
    { first, then } = AT_THE_WALL[id];
  if (t < start || t >= end) return { at: t < start ? first : then };
  const way = walks(
    id,
    { from: first.x, to: then.x, facing: "right", start, end },
    t,
  );
  return {
    ...{ anew: true, facing: "right", mood: "surprised", mouth: "small" },
    ...{ at: { ...first, x: way.along }, legs: way.legs, tail: TAILS.low },
    arms: both(SIDE.farHangs, SIDE.hangs),
    act(s) {
      way.act?.(s);
      s.shut(
        Math.max(shutFrom(t, 0, start + 0.05), shutFrom(t, end - 0.05, 9)),
      );
    },
  };
}
const alongTheWall: Motion = {
  nears: 0,
  who: ({ t }) => ({
    cindrake: {
      ...comesOut("cindrake", t),
      ...(t >= COMES_OUT.cindrake.start && t < COMES_OUT.cindrake.end
        ? { flame: SHRUNK, spoon: { arm: "armR", turn: 118, cake: "dab" } }
        : {}),
    },
    voltkit: { ...comesOut("voltkit", t), floured: PATTED },
  }),
  // (The one that comes to the box is still on its way.)
  scene: ({ t, lasts }, still, ready) => ({
    lens: trucked(still.lens, mix(0.2, 0, evenly(t, 0, lasts, 0.6))),
    covers: stillRunning(ready, mix(0.12, 1, evenly(t, 0, lasts - 0.1, 0.1))),
  }),
  faces: {
    cindrake: [{ mood: "surprised" }],
    voltkit: [{ mood: "surprised" }],
  },
};

/** Toward the one right over them: the farthest, the second, the third sooner
 *  than one expects. That one sinks, comes back once, and sinks. */
const GO_OUT: Readonly<Record<number, number>> = {
    ...{ [-3]: 0.3, [-1.5]: 0.3, 0: 0.3, 1.5: 0.3, 3: 0.95, 6: 1.35 },
  },
  FADES = 0.4,
  LAST = { sinks: 1.95, back: 2.13, again: 2.3, out: 2.6 },
  /** Low, with its tips still over the head as we see it from behind. */
  DUCKED = { at: 2.8, flame: 0.4 },
  /** The two nearest the door take a small step to the others. */
  TO_THE_OTHERS = { from: 1.45, to: 1.9 };
const lastLamp = (t: number) =>
  1 -
  0.6 * ease(t, LAST.sinks, LAST.back) +
  0.35 * ease(t, LAST.back, LAST.again) -
  0.75 * ease(t, LAST.again, LAST.out);
/** Its back to us, one small step to the left. */
const stepsNearer = (id: keyof typeof AT_THE_WALL, t: number) => {
  const { then, near } = AT_THE_WALL[id],
    { from, to } = TO_THE_OTHERS;
  return {
    ...then,
    x: mix(then.x, near, ease(t, from, to)),
    up: 0.03 * bump(t, from, to),
  };
};
const lampsFade: Motion = {
  nears: 0,
  who({ t }, still) {
    const k = ease(t, LAST.sinks, DUCKED.at),
      tailOf = (id: "pyranda" | "cindrake") => {
        const { tail } = still(id);
        return (
          tail && { ...tail, fire: mix(tail.fire ?? 1, Math.sqrt(BEAD), k) }
        );
      };
    return {
      pyranda: { tail: tailOf("pyranda") },
      voltkit: { at: stepsNearer("voltkit", t) },
      cindrake: {
        ...{ at: stepsNearer("cindrake", t), tail: tailOf("cindrake") },
        flame: mix(SHRUNK, DUCKED.flame, k),
      },
    };
  },
  scene({ t }) {
    const day = ease(t, 0.3, 1.5),
      last = 1 - lastLamp(t);
    return {
      evening: {
        ...dimmed(ALL_LIT, mix(mix(1, 0.45, day), 0, last)),
        ...{ fire: 0, workLamp: 1 - day },
        lamps: LAMPS.map((x) =>
          x in GO_OUT ? 1 - ease(t, GO_OUT[x], GO_OUT[x] + FADES) : 1 - last,
        ),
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

/** Seconds of 58: whose eyes open when (Mossloth's were never shut); where the
 *  three look before anyone speaks, and again when Mossloth has. */
const OPEN = { mossloth: 0, cindrake: 0.15, voltkit: 0.35, pyranda: 0.6 },
  SLOW_BLINK = { from: 2.95, to: 3.45 },
  LOOKS = {
    left: 0.75,
    right: 1.05,
    others: 1.35,
    mossloth: 5.25,
    ahead: 5.52,
  };
/** Where the others stand in the row, and Mossloth in it. */
type Looks = Record<"pyranda" | "voltkit" | "cindrake", Actor["gaze"]>;
const EACH_OTHER: Looks = {
    ...{ pyranda: "right", voltkit: "right", cindrake: "left" },
  },
  AT_MOSSLOTH: Looks = {
    ...{ pyranda: "right", voltkit: "left", cindrake: "left" },
  };
function looksAt(id: keyof Looks, t: number): Actor["gaze"] {
  if (t < LOOKS.left || t >= LOOKS.ahead) return undefined;
  if (t < LOOKS.right) return "left";
  if (t < LOOKS.others) return "right";
  return (t < LOOKS.mossloth ? EACH_OTHER : AT_MOSSLOTH)[id];
}
const gazesOf = (mood: "worried" | "surprised") => [
  { mood },
  ...(["left", "right"] as const).map((gaze) => ({ mood, gaze })),
];
const nobodyMoves: Motion = {
  nears: 0,
  who(m, still) {
    const { t } = m;
    return each((id) => {
      const opens = OPEN[id] === 0 ? 1 : ease(t, OPEN[id], OPEN[id] + 0.12);
      if (id !== "mossloth")
        return {
          ...burns(still(id), 0),
          ...{ eyesShine: opens, stares: true, gaze: looksAt(id, t) },
          // (Not there at all yet, they are not shut.)
          act: (s: Parameters<typeof bows>[0]) =>
            s.shut(opens > 0 ? 1 - opens : 0),
        };
      return {
        ...{ ...burns(still(id), 0), eyesShine: 1, stares: true },
        ...(t < m.says(0, 1) - 0.35
          ? { mouth: "shut" as const, gaze: undefined }
          : {}),
        act: (s: Parameters<typeof bows>[0]) =>
          s.shut(bump(t, SLOW_BLINK.from, SLOW_BLINK.to)),
      };
    });
  },
  faces: {
    mossloth: [{ mood: "normal" }],
    pyranda: gazesOf("worried"),
    voltkit: gazesOf("surprised"),
    cindrake: gazesOf("worried"),
  },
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
/** At the first stroke Voltkit goes a step away from it, on small quick feet,
 *  and up against Cindrake, who gives way at once: from the gap they leave, where the
 *  box stands, comes the second. */
const AWAY = {
  voltkit: { from: 0.55, to: 0.95, by: 0.22 },
  cindrake: { from: 0.55, to: 0.95, by: 0.15 },
} as const;
const stepsAway = (id: keyof typeof AWAY, t: number) => {
  const { from, to, by } = AWAY[id],
    at = HUDDLED[id],
    k = ease(t, from, to);
  return {
    ...at,
    y: at.y - by * k,
    up: 0.025 * Math.abs(Math.sin(2 * Math.PI * k)),
  };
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
        ...(id === "pyranda" ? {} : { at: stepsAway(id, t) }),
        stares: true,
        act(s: Parameters<typeof bows>[0]) {
          s.shut(winksAt(t, [box, others]));
        },
      };
    });
  },
  // (No cut in the dark: eyes would jump.)
  scene: ({ t }, still) => ({
    lens: lensBetween(IN_THE_DARK_FROM, still.lens, ease(t, 0, 1.1)),
  }),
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
/** Behind its back, as it says "anymore": the tip of the ink curls nearer. */
const CURLS = { after: 1.25, over: 0.6 } as const;
const noButter: Motion = {
  scene: ({ t, says }, _, ready) => ({
    covers: curling(
      ready,
      ease(t, says(0) + CURLS.after, says(0) + CURLS.after + CURLS.over),
    ),
  }),
  who: ({ t, says }) => ({
    cindrake: {
      flame:
        0.3 -
        0.1 * bump(t, says(0) + 0.75, says(0) + 1.35) +
        0.045 * Math.sin(t * 19) +
        0.03 * Math.sin(t * 31),
      act(s) {
        wavers(s, t, 0.35);
        tilts(s, -3 * ease(t, 0.3, 1));
      },
    },
  }),
};

/** Lamp after lamp, away from us; the last stays dead; an eye, in a picture that
 *  waits until it has been seen; and in. */
const COMES = { first: 0.35, every: 0.55, over: 0.4 } as const,
  OPENS = { from: 2.6, to: 2.95 } as const,
  GOES_IN = 3.35,
  STILL = 4.28;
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
