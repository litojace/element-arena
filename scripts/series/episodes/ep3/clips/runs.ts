/** Shots 25, 26 and 28: Voltkit runs for it, and our eye runs along. */
import { TAILS, swaying } from "../../../engine/tail-poses";
import { alive } from "../../../engine/acting";
import { clamp, ease, mix } from "../../../engine/time";
import { leansBack } from "../../ep2/cast/leaning";
import { facingRight } from "../../ep2/cast/strides";
import type { Actor } from "../cast/roof-actors";
import { RUNS, strideAt, type Run } from "../plan/gallop-lands";
import { TROTS_UNTIL } from "../plan/moments";
import { facing, lowBy } from "../roof/views";
import { RUNS_FOR_IT, wireOn } from "../shots/runs-for-it";
import { shotOf, type Clip } from "./clip";
import { gallop } from "./gallop";

/** The still's runner, at `x`, as far into its run as `t`. */
function running(
  still: Actor,
  { x, y = still.at.y }: { x: number; y?: number },
  t: number,
  run: Run = RUNS.along,
): Actor {
  const { up, ...limbs } = gallop(strideAt(run, t));
  return {
    ...{ ...still, ...limbs },
    at: { x, y, up },
    tail: swaying(TAILS.streams, t * 5, 9),
  };
}

/** From before Pyranda's nose to the power rail, faster and faster; its two
 *  friends stay behind, out of the picture. */
const ALONG = { from: 1.62, to: -3.6 } as const,
  /** Past the air conditioner it turns in to the stairs' door. */
  TURNS_IN = { from: -1.4, y: -1.2 } as const,
  AHEAD = 0.88;
const ALONG_THE_ROOF: Clip = {
  shot: shotOf(RUNS_FOR_IT, 25),
  seconds: 1.7,
  moves(t, { who: [voltkit, ...friends] }) {
    const x = mix(ALONG.from, ALONG.to, (t / 1.7) ** 1.35),
      turnsIn = clamp((TURNS_IN.from - x) / (TURNS_IN.from - ALONG.to)),
      y = mix(voltkit.at.y, TURNS_IN.y, turnsIn),
      runner = running(voltkit, { x, y }, t);
    return {
      lens: facing(x + AHEAD, 3.5, { y: 0.5, horizon: 720, eyeUp: 1.4 }),
      ...wireOn(runner, 3.4, -0.06),
      who: [
        runner,
        ...friends.map((it): Actor => ({
          ...it,
          act: (s) => alive(s, t, it.id === "mossloth" ? 1.1 : 5, 1),
        })),
      ],
    };
  },
};

const TAUT = { gains: 0.05, loses: 0.09 } as const,
  /** From where shot 25 left it, up to the door. */
  COMES = { until: 0.3, x: 0.62, y: 0.35 } as const;
const HAIR_FROM_THE_HANDLE: Clip = {
  shot: shotOf(RUNS_FOR_IT, 26),
  seconds: 1.2,
  moves(t, { who: [voltkit] }) {
    // A little nearer, a little nearer; then the wire takes it back.
    const comes = 1 - ease(t, -0.1, COMES.until),
      x =
        voltkit.at.x +
        COMES.x * comes +
        TAUT.gains * (1 - ease(t, 0, 0.75)) +
        TAUT.loses * ease(t, 0.95, 1.2),
      at = { ...voltkit.at, x, y: voltkit.at.y + COMES.y * comes };
    return {
      ...wireOn({ at }, 1.6, -0.05),
      who: [
        {
          ...{ ...voltkit, at, legs: gallop(strideAt(RUNS.onTheSpot, t)).legs },
          tail: swaying(TAILS.streams, t * 9, 6),
        },
      ],
    };
  },
};

/** Out from behind the tank and under the washing; our eye follows, and the
 *  tank goes by close before it. */
const ROUND = { from: 0.36, to: -1.25 } as const,
  EYE = { from: 1.2, to: -0.35 } as const;
/** Coilemur is off to its door, close before us, and gone. */
const TROTS_FAST = 3.6;
const ROUND_THE_TANK: Clip = {
  shot: shotOf(RUNS_FOR_IT, 28),
  seconds: 1.2,
  moves(t, { who: [voltkit, coilemur] }) {
    const k = t / 1.2,
      runner = running(
        voltkit,
        { x: mix(ROUND.from, ROUND.to, k) },
        t,
        RUNS.roundTank,
      ),
      trot = gallop(strideAt(RUNS.coilemurTrots, t));
    return {
      lens: lowBy(
        { x: mix(EYE.from, EYE.to, k), y: 3.4, up: 0.5 },
        ...([2.9, -1.75, 1000] as const),
      ),
      ...wireOn(runner, 3, 0.04),
      who: [
        { ...runner, act: (s) => leansBack(s, -9) },
        ...(t < TROTS_UNTIL
          ? [
              {
                ...coilemur,
                at: {
                  ...coilemur.at,
                  x: coilemur.at.x + TROTS_FAST * t,
                  up: 0.8 * trot.up,
                },
                legs: facingRight(trot.legs),
              },
            ]
          : []),
      ],
    };
  },
};

export const RUNS_CLIPS: readonly Clip[] = [
  ALONG_THE_ROOF,
  HAIR_FROM_THE_HANDLE,
  ROUND_THE_TANK,
];
