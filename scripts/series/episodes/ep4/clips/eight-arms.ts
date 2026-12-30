/** Shots 7 to 13: something walks with them, under the ice. */
import { alive } from "../../../engine/acting";
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { between } from "../../../engine/skeleton";
import { swaying, TAILS } from "../../../engine/tail-poses";
import { clamp, ease, mix, swings } from "../../../engine/time";
import { leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../../ep3/cast/roof-actors";
import { changed } from "../../ep3/clips/changed";
import { armsUnder, shapeUnder } from "../cast/ink-under-ice";
import { HOLE } from "../lake/map";
import { facing } from "../lake/views";
import { ALONE } from "../shots/mirror";
import { HUGS_BAG } from "../shots/walking";
import { shotOf, type LakeClip } from "./clip";
import { mittRaised, opening } from "./first-steps";
import { lineIn, saying } from "./lines";
import { onWay, runAlong, stepOver, walkOver } from "./on-its-way";

/** Where each of them is at the cuts of 7, 8 and 9: a shot begins where the one
 *  before has left them. */
const P = { comes: 5.95, stops: 6.85, goes: 7.6, alone: ALONE.x } as const,
  V = { comes: 6.79, stops: 7.69, goes: 8.72, on: 9.25, lets: 9.7 } as const,
  M = { comes: 4.97, stops: 5.87, goes: 6.72, on: 7.05 } as const;
const STOP = 1.2,
  GOES_ON = { voltkit: 1.95, pyranda: 2.1, mossloth: 2.15 } as const;
type Place = typeof P | typeof V | typeof M;

/** Up to a stand, a rest, and on: where one is at `t`, and its legs there. */
function stopsAndGoes(
  who: "pyranda" | "voltkit" | "mossloth",
  { comes, stops, goes }: Place,
  t: number,
  until: number,
) {
  if (t < GOES_ON[who]) {
    const k = clamp(t / STOP),
      // (Its pace is even, and gives out over the last step.)
      x = mix(
        comes,
        stops,
        k < 0.7 ? 1.12 * k : 0.784 + 0.216 * ease(k, 0.7, 1),
      );
    return {
      ...onWay(who, walkOver({ from: comes, to: stops, stops: true }), x),
      at: { x, y: 0, up: 0 },
    };
  }
  const k = (t - GOES_ON[who]) / (until - GOES_ON[who]),
    x = mix(stops, goes, k * (0.55 + 0.45 * k));
  return {
    ...onWay(who, stepOver({ from: stops, to: goes + 1 }), x),
    at: { x, y: 0, up: 0 },
  };
}
/** Under them, a moment later than they. */
const LATE = 0.3;
const WALKS_WITH_THEM: LakeClip = {
  shot: shotOf("07"),
  moves(t, { who }) {
    const last = 3.33,
      p = stopsAndGoes("pyranda", P, t, last),
      v = stopsAndGoes("voltkit", V, t, last),
      m = stopsAndGoes("mossloth", M, t, last),
      shape = stopsAndGoes("pyranda", P, Math.max(0, t - LATE), last).at.x;
    const [mossloth, pyranda, voltkit] = who,
      line = lineIn(7, "ep4-pyranda-walking");
    return {
      // (Our eye goes with them, all of them whole.)
      lens: facing((v.at.x + m.at.x) / 2 + 0.24, 3.46, {
        ...{ feet: 660, down: 15 },
      }),
      under: shapeUnder({ x: shape + 0.07, y: 0 }, { sways: t * 1.6 }),
      who: [
        { ...mossloth, ...m },
        {
          ...{ ...pyranda, ...p, arms: HUGS_BAG },
          mouth: saying(line, t, "small", "ashamed"),
        },
        { ...voltkit, ...v, arms: voltkit.arms },
      ],
    };
  },
};

const LONG = { eighth: 62 / 30, ninth: 1.9 } as const;
const ON = {
  pyranda: walkOver({ from: P.goes, to: P.alone + 1 }),
  voltkit: walkOver({ from: V.goes, to: V.lets + 1 }),
  mossloth: walkOver({ from: M.goes, to: M.on + 1 }),
};
const walking = (who: keyof typeof ON, from: number, to: number, k: number) => {
  const x = mix(from, to, k);
  return { ...onWay(who, ON[who], x), at: { x, y: 0, up: 0 } };
};
const LOOKS_DOWN: LakeClip = {
  shot: shotOf("08"),
  moves(t, { who }) {
    const k = t / LONG.eighth,
      [mossloth, pyranda, voltkit] = who;
    return {
      lens: facing(mix(7.36, 7.6, k), 2.42, { feet: 1130, down: 5 }),
      who: [
        { ...mossloth, ...walking("mossloth", M.goes, M.on, k) },
        {
          ...pyranda,
          ...walking("pyranda", P.goes, P.alone, k),
          arms: HUGS_BAG,
          mouth: saying(
            lineIn(8, "ep4-pyranda-walking"),
            t,
            "small",
            "ashamed",
          ),
        },
        {
          ...voltkit,
          ...walking("voltkit", V.goes, V.on, k),
          ...{ arms: voltkit.arms, tail: swaying(TAILS.counters, t * 2, 9) },
        },
      ],
    };
  },
};
const NOT_TURNING_ROUND: LakeClip = {
  shot: shotOf("09"),
  moves(t, { who: [voltkit] }) {
    const k = t / LONG.ninth;
    return {
      lens: facing(mix(V.on, V.lets, k) + 0.24, 2.1, { feet: 1010, down: 5 }),
      who: [
        {
          ...{ ...voltkit, says: undefined },
          ...walking("voltkit", V.on, V.lets, k),
          ...{ arms: voltkit.arms, tail: swaying(TAILS.counters, t * 2, 9) },
          mouth: saying(lineIn(9, "ep4-voltkit-reflection"), t, "open"),
        },
      ],
    };
  },
};

/** One by one they fold away again. */
const CLOSES = { from: 2.4, until: 3.6, each: 0.45 } as const;
const closing = (t: number) =>
  Array.from({ length: 8 }, (_, i) => {
    const at =
      CLOSES.from + (i / 7) * (CLOSES.until - CLOSES.from - CLOSES.each);
    return 1 - ease(t, at, at + CLOSES.each);
  });
const EIGHT: LakeClip = {
  shot: shotOf("10"),
  moves(t, { who }) {
    const open = opening(t, 0.5, 1.7),
      close = closing(t);
    return {
      under: armsUnder(
        ALONE,
        open.map((k, i) => k * close[i]),
      ),
      who: changed(who, {
        pyranda: {
          arms: mittRaised(ease(t, 0.1, 0.5) * (1 - ease(t, 2.2, 2.65))),
          // (It breathes, until it has seen them.)
          act: (s) => alive(s, Math.min(t, 1.2), 1.6, 0.8),
        },
      }),
    };
  },
};

const OVERTAKES = { from: 6.62, to: 9.95, y: -2.6 } as const,
  PAST = walkOver(OVERTAKES);
const HAS_COUNTED: LakeClip = {
  shot: shotOf("11"),
  faces: { pyranda: [{ from: 0, mood: "worried", gaze: "down" }] },
  moves(t, { who }) {
    const x = mix(OVERTAKES.from, OVERTAKES.to, t / 3.3),
      line = lineIn(11, "ep4-pyranda-eight-arms"),
      looksUp = t > 1.35;
    return {
      who: changed(who, {
        mossloth: {
          ...onWay("mossloth", PAST, x),
          at: { x, y: OVERTAKES.y, up: 0 },
        },
        pyranda: {
          gaze: looksUp ? "right" : "down",
          arms: [
            arm("armL", between(FRONT.hangs, FRONT.nut, ease(t, 0.1, 0.55))),
            mittRaised(0)[1],
          ],
          turned: { ears: mix(0.1, 0.4, ease(t, 0.1, 0.4)) },
          mouth: saying(line, t, "small", "worried"),
          act: (s) => {
            s.p.head.y += 2.4 * (1 - ease(t, 1.25, 1.55));
            alive(s, t, 1.6, 0.8);
          },
        },
      }),
    };
  },
};

/** It has left the box where it was, and comes back a few steps. */
const BACK = {
  ...{ from: V.lets, to: 9.37, there: 0.6 },
  ...{ down: 0.7, up: 1.3, shrugs: 1.4, rests: 2.1, goes: 2.2 },
} as const;
const BACK_WAY = walkOver({ from: BACK.from, to: BACK.to, stops: true });
const BEHIND = {
    from: OVERTAKES.to + 0.02,
    to: 11.62,
    y: OVERTAKES.y,
  } as const,
  BEHIND_WAY = walkOver(BEHIND);
const NOTHING_THERE: LakeClip = {
  shot: shotOf("12"),
  faces: { voltkit: [{ from: 0, mood: "normal", gaze: "down" }] },
  moves(t, { who }, { hat }) {
    const far = mix(BEHIND.from, BEHIND.to, t / 2.8),
      shrug =
        ease(t, BACK.shrugs, BACK.shrugs + 0.22) * (1 - ease(t, 1.95, 2.15)),
      looksDown = t >= BACK.down && t < BACK.up;
    let voltkit: Partial<Actor> = {
      gaze: looksDown ? "down" : undefined,
      arms: both(between(FRONT.hangs, FRONT.shrugs, shrug)),
      act: (s) => {
        // (Its still tilts it as far as at the height of the shrug.)
        tilts(s, -7 * (1 - shrug));
        s.p.head.y +=
          3 * ease(t, BACK.down, 0.85) * (1 - ease(t, 1.2, BACK.up));
        s.p.body.y -= 1.2 * shrug;
        alive(s, t, 3, 0.7);
      },
    };
    if (t < BACK.there + 0.05) {
      const x = mix(BACK.from, BACK.to, ease(t, -0.35, BACK.there));
      voltkit = {
        ...onWay("voltkit", BACK_WAY, x),
        ...{ at: { x, y: 0, up: 0 }, before: [hat.left] },
        act: (s) => tilts(s, -7),
      };
    } else if (t >= BACK.goes)
      voltkit = {
        ...{ facing: "right", before: [hat.right] },
        arms: both(SIDE.farHangs, SIDE.hangs),
        act: (s) => tilts(s, -7),
      };
    return {
      who: changed(who, {
        mossloth: {
          ...onWay("mossloth", BEHIND_WAY, far),
          at: { x: far, y: BEHIND.y, up: 0 },
        },
        voltkit: { tail: swaying(TAILS.pleased, t, 9), ...voltkit },
      }),
    };
  },
};

const RUNS = { from: ALONE.x + 0.05, pace: 2.5, gone: 0.75 } as const,
  AFTER_IT = runAlong({ from: RUNS.from, to: RUNS.from + 3 });
/** The small flag shivers, and lies down. */
const FLAG = { shivers: 0.9, falls: 1.3 } as const;
const THE_FLAG: LakeClip = {
  shot: shotOf("13"),
  moves(t, { who: [pyranda] }) {
    const x = RUNS.from + RUNS.pace * (t * (0.7 + 0.4 * t));
    return {
      flagTurn:
        -4 * swings(t, FLAG.shivers, 26, 5) +
        86 * ease(t, FLAG.falls, FLAG.falls + 0.2) -
        5 * swings(t, FLAG.falls + 0.2, 22, 9),
      who:
        t > RUNS.gone
          ? []
          : [
              {
                ...pyranda,
                ...onWay("pyranda", AFTER_IT, x),
                at: { x, y: mix(0, HOLE.y * 0.1, t), up: 0 },
                arms: HUGS_BAG,
                act: (s) => leansBack(s, -12),
              },
            ],
    };
  },
};

export const EIGHT_ARMS_CLIPS: readonly LakeClip[] = [
  ...[WALKS_WITH_THEM, LOOKS_DOWN, NOT_TURNING_ROUND, EIGHT],
  ...[HAS_COUNTED, NOTHING_THERE, THE_FLAG],
];
