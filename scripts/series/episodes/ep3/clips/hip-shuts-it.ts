/** Shot 8: Voltkit shuts the stairs' door, each thing of it by itself: it turns
 *  its back to the open leaf, leans, walks it round, one last bump, the click,
 *  and a breath. Only then something else catches its eye, over to the right. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, SIDE, turning } from "../../../engine/arm-poses";
import type { TailPose } from "../../../engine/tail-chain";
import { swung, tailThrough } from "../../../engine/tail-moves";
import { TAILS } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../engine/time";
import { HEAD_TURNS } from "../../../props/on-crown";
import { bows, earsBack, leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { SHUTS } from "../plan/moments";
import { FORTY_FLOORS } from "../shots/forty-floors";
import { hipToTheDoor } from "../shots/hip-to-the-door";
import { shotOf, type Clip } from "./clip";
import { tailRound, turnsRound, turnsThrough, UP_BEHIND } from "./turns-round";

const { turns: TURNS, pushes: PUSHES, bumps: BUMPS, slams: SLAMS } = SHUTS,
  { looks: LOOKS, seconds: SECONDS } = SHUTS;
/** So far open when it stops for the last bump. */
const AJAR = 0.3;
/** Swept in round its own leg, out of the door's way. */
const DRAWN_IN: TailPose = { bends: [-30, -34, 30, 110, 150] },
  BUSHY: TailPose = { bends: [2, 14, 34, 56, 78] };
/** Heavy: it starts slowly, goes with its steps, and falls to by itself. */
const doorAt = (t: number) => {
  const walked = ease(t, ...PUSHES),
    falls = clamp((t - BUMPS) / (SLAMS - BUMPS)) ** 2;
  return mix(1, AJAR, walked) * (1 - falls);
};
/** Four small steps to the side, with the door. */
const STEPS = 4,
  STEP = (PUSHES[1] - PUSHES[0]) / STEPS;
const stepping = (t: number, n: number) =>
  bump(t, PUSHES[0] + n * STEP, PUSHES[0] + (n + 0.85) * STEP);

function pushing(voltkit: Actor, t: number): Actor {
  const winds =
      bump(t, TURNS.voltkit + 0.15, PUSHES[0] + 0.15) +
      bump(t, PUSHES[1], BUMPS + 0.02),
    leans = ease(t, PUSHES[0] - 0.05, PUSHES[0] + 0.3),
    works = leans * (1 - ease(t, PUSHES[1] - 0.15, PUSHES[1])),
    bumps = bump(t, BUMPS - 0.02, SLAMS + 0.34),
    breathes = bump(t, SLAMS + 0.3, SLAMS + 0.9),
    backs = turnsRound(t, TURNS.voltkit, 1),
    sees = turnsRound(t, LOOKS, 1),
    at = hipToTheDoor(doorAt(t));
  const side = { arms: both(SIDE.farHangs, SIDE.hangs) };
  return {
    ...voltkit,
    at,
    // The box turns with its head, not all at once.
    box: {
      onHead: true,
      view: {
        turn: mix(
          mix(HEAD_TURNS.left, HEAD_TURNS.down, backs.round),
          HEAD_TURNS.right,
          sees.round,
        ),
      },
    },
    ...(!backs.turned
      ? { ...side, facing: "left" }
      : sees.turned
        ? { ...side, facing: "right" }
        : {
            facing: "down",
            arms: turning(
              both(FRONT.hangs),
              both(FRONT.hip, FRONT.belly),
              ease(t, TURNS.voltkit + 0.1, TURNS.voltkit + 0.4),
            ),
          }),
    mood: works > 0.5 ? "determined" : "happy",
    mouth: works > 0.5 ? "strained" : sees.turned ? "open" : "forced",
    tail: tailRound(t, LOOKS, {
      before: tailThrough(
        [
          { at: 0, pose: TAILS.pleased },
          { at: TURNS.voltkit + 0.05, pose: DRAWN_IN, over: 0.45 },
          { at: SLAMS + 0.1, pose: TAILS.rests, over: 0.5 },
        ],
        t,
      ),
      // Its tip can't keep still any more.
      after: swung(
        TAILS.rests,
        8 * ease(t, LOOKS, LOOKS + 0.3) * Math.sin(t * 12),
      ),
      fire: 1,
      rolled: UP_BEHIND,
    }),
    act(s) {
      alive(s, t, 3.2, 0.5 * (1 - works));
      if (backs.turned && !sees.turned) {
        // The hip first away from the door, then against it; the head stays
        // where it is, turned to us.
        leansBack(s, 7 * works + 6 * bumps - 2.5 * winds);
        s.move(1.4 * winds - 1.5 * works - 3 * bumps, 0);
        for (let n = 0; n < STEPS; n++)
          s.p[n % 2 ? "legR" : "legL"].y -= 2.2 * stepping(t, n);
        tilts(s, 4 * works + 6 * bumps - 2 * winds);
        // (All that breath out at once.)
        s.squash(1 + 0.03 * breathes, 1 - 0.05 * breathes);
        s.p.head.y += 1.5 * breathes;
      }
      s.shut(Math.max(blinks(t, [SLAMS + 0.02]), breathes > 0.5 ? 1 : 0));
      backs.act(s);
      sees.act(s);
    },
  };
}
/** Out of shot 7 on its feet, turned away: back round to the door, down on its
 *  seat; the slam makes it start, and then it lets its breath go too. */
function watching(pyranda: Actor, t: number): Actor {
  const turns = turnsThrough(t, TURNS.pyranda, -1),
    starts = bump(t, SLAMS, SLAMS + 0.3),
    breathes = bump(t, SLAMS + 0.45, SLAMS + 1.15);
  return {
    ...pyranda,
    ...(turns.shows === "front"
      ? { facing: "down" as const, arms: both(FRONT.hangs) }
      : {
          facing:
            turns.shows === "after" ? ("left" as const) : ("right" as const),
        }),
    sits: ease(t, ...SHUTS.sits),
    mouth: breathes > 0.25 ? "open" : "shut",
    tail: tailRound(t, TURNS.pyranda, {
      before: TAILS.low,
      after: tailThrough(
        [
          { at: 0, pose: TAILS.low },
          { at: SLAMS, pose: BUSHY, over: 0.1 },
          { at: SLAMS + 0.25, pose: TAILS.low, over: 0.5 },
        ],
        t,
      ),
      fire: 0.6 + 0.7 * bump(t, SLAMS, SLAMS + 0.4),
      through: true,
      rolled: UP_BEHIND,
    }),
    before: turns.before,
    act(s) {
      alive(s, t, 6, 0.8 * (1 - breathes));
      bows(s, -4 + 8 * breathes);
      // The slam makes it start: ears first.
      earsBack(s, -0.2 * bump(t, SLAMS, SLAMS + 0.24) + 0.12 * breathes);
      s.move(0, -3.5 * starts);
      s.squash(1 + 0.03 * breathes, 1 - 0.05 * breathes);
      s.shut(Math.max(blinks(t, [1.1, SLAMS]), breathes > 0.5 ? 1 : 0));
      turns.act(s);
    },
  };
}

export const HIP_SHUTS_IT: Clip = {
  shot: shotOf(FORTY_FLOORS, 8),
  seconds: SECONDS,
  faces: {
    voltkit: [
      { from: 0, mood: "happy" },
      { from: 0, mood: "determined" },
    ],
  },
  moves: (t, { who: [voltkit, pyranda] }) => ({
    state: { stairsDoor: doorAt(t) },
    who: [pushing(voltkit, t), watching(pyranda, t)],
  }),
};
