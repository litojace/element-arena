/** Shots 6 and 8, at the stairs; 3 is in bursts-out.ts, 4 in crawls-out.ts. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, SIDE, turning } from "../../../engine/arm-poses";
import type { TailPose } from "../../../engine/tail-chain";
import { swung, tailThrough } from "../../../engine/tail-moves";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../engine/time";
import { bows, earsBack, leansBack, tilts } from "../../ep2/cast/leaning";
import { ROCKS, SLAMS } from "../plan/moments";
import { FORTY_FLOORS } from "../shots/forty-floors";
import { hipToTheDoor } from "../shots/hip-to-the-door";
import { BURSTS_OUT } from "./bursts-out";
import { shotOf, type Clip } from "./clip";
import { CRAWLS_OUT } from "./crawls-out";
import { lineIn, saying } from "./lines";

const NOBODY_CLIMBS = lineIn(6, "ep3-n2-voltkit-forty"),
  NOBODY_AT = NOBODY_CLIMBS.at + 2.05,
  [FIRST_ROCK, NEXT_ROCK] = ROCKS;
/** Its orb over its shoulder, at the stairs they came up. */
const POINTS_AT_STAIRS: TailPose = { bends: [-12, -4, 26, 78, 136] },
  ONE_CURL: TailPose = { bends: [-14, -4, 18, 62, 120] };
/** Close to its leg, nearly asleep. */
const CLOSE_BY: TailPose = { bends: [-26, -12, -4, 6, 30] };
const NEVER_LOOKS_ROUND: Clip = {
  shot: shotOf(FORTY_FLOORS, 6),
  seconds: 4.5,
  moves(t, { who: [pyranda, voltkit] }) {
    const waves = ease(t, NOBODY_AT - 0.1, NOBODY_AT + 0.25),
      // Back on its heels, and down again onto its whole feet.
      rocks = ROCKS.reduce(
        (sum, { from, lands }) => sum + bump(t, from, lands + 0.04),
        0,
      ),
      lands = ROCKS.reduce(
        (sum, { lands }) => sum + bump(t, lands - 0.04, lands + 0.2),
        0,
      ),
      // To the voice, and back to the dark behind it.
      listens = ease(t, 0.3, 0.55) * (1 - ease(t, 1.7, 2.1)),
      again = ease(t, 3, 3.25) * (1 - ease(t, 3.95, 4.3)),
      hears = Math.max(listens, again);
    return {
      who: [
        {
          ...pyranda,
          tail: {
            ...swaying(CLOSE_BY, t * 1.3, 9),
            fire: 0.5 + 0.05 * Math.sin(t * 2.2),
          },
          act(s) {
            alive(s, t, 7, 0.9);
            // Up at Voltkit; it droops at "nobody"; up again.
            bows(s, -8 + 9 * bump(t, 1.4, 2.7));
            earsBack(s, 0.24 - 0.34 * hears);
            s.shut(blinks(t, [1.35, 3.55]));
          },
        },
        {
          ...{ ...voltkit, says: undefined },
          mouth: saying(NOBODY_CLIMBS, t, "open" as const, "happy"),
          tail: swung(
            tailThrough(
              [
                { at: 0, pose: TAILS.pleased },
                { at: FIRST_ROCK.from, pose: POINTS_AT_STAIRS, over: 0.4 },
                { at: 1.6, pose: TAILS.pleased, over: 0.5 },
                { at: NEXT_ROCK.from, pose: POINTS_AT_STAIRS, over: 0.4 },
                { at: 3.95, pose: ONE_CURL, over: 0.4, whips: 8 },
              ],
              t,
            ),
            7 * Math.sin(t * 3.4),
          ),
          arms: turning(
            both(FRONT.up, FRONT.hip),
            both(FRONT.shows, FRONT.hip),
            waves,
          ),
          act(s) {
            alive(s, t, 3.2, 0.8);
            tilts(s, -4 * bump(t, 0.3, 1.5) + 5 * waves - 3 * rocks);
            leansBack(s, 3.2 * rocks);
            s.squash(
              1 - 0.022 * rocks + 0.03 * lands,
              1 + 0.035 * rocks - 0.04 * lands,
            );
          },
        },
      ],
    };
  },
};

/** The grin stays; the hip goes. */
const HIP_AT = SLAMS - 0.06,
  /** To where the last door is. */
  LOOK_AT = 0.9;
/** Swept in round its own leg, out of the door's way. */
const DRAWN_IN: TailPose = { bends: [-30, -34, 30, 110, 150] },
  BUSHY: TailPose = { bends: [2, 14, 34, 56, 78] };
/** Open as it was, walked round by its hip, and shut by one last bump. */
const doorAt = (t: number) =>
  mix(1, 0.36, ease(t, 0.05, HIP_AT - 0.1)) *
  (1 - clamp((t - SLAMS + 0.12) / 0.12));
/** Shot 7 has sent it here; it sits down again. */
const PLUMPS = [0, 0.2] as const;
/** Two small steps to the side, with the door. */
const STEPS = [
  [0.05, 0.25],
  [0.22, 0.44],
] as const;
const HIP_SHUTS_IT: Clip = {
  shot: shotOf(FORTY_FLOORS, 8),
  seconds: 1.1,
  moves(t, { who: [voltkit, pyranda] }) {
    const bumps = bump(t, HIP_AT - 0.16, HIP_AT + 0.3),
      winds = bump(t, 0.08, HIP_AT - 0.08),
      looks = t >= LOOK_AT,
      starts = bump(t, SLAMS, SLAMS + 0.3);
    return {
      state: { stairsDoor: doorAt(t) },
      who: [
        {
          ...voltkit,
          at: hipToTheDoor(doorAt(t)),
          tail: swung(
            tailThrough(
              [
                { at: 0, pose: TAILS.pleased },
                { at: 0.12, pose: DRAWN_IN, over: 0.26 },
                { at: SLAMS + 0.06, pose: TAILS.rests, over: 0.28 },
              ],
              t,
            ),
            // Its tip can't keep still any more.
            10 * ease(t, SLAMS + 0.1, SLAMS + 0.3) * Math.sin(t * 15),
          ),
          ...(looks
            ? {
                facing: "right" as const,
                arms: both(SIDE.farHangs, SIDE.hangs),
              }
            : {}),
          act(s) {
            // The hip first away from the door, then against it; the head
            // stays where it is, turned to us.
            leansBack(s, 6 * bumps - 2.5 * winds);
            s.move(1.2 * winds - 3 * bumps, 0);
            s.p.legL.y -= 2.2 * bump(t, ...STEPS[0]);
            s.p.legR.y -= 2.2 * bump(t, ...STEPS[1]);
            tilts(s, 7 * bumps - 2 * winds + 2 * Math.sin(t * 7));
          },
        },
        {
          ...pyranda,
          facing: looks ? "right" : pyranda.facing,
          sits: ease(t, ...PLUMPS),
          tail: {
            ...tailThrough(
              [
                { at: 0, pose: TAILS.low },
                { at: SLAMS, pose: BUSHY, over: 0.1 },
                { at: SLAMS + 0.2, pose: TAILS.low, over: 0.34 },
              ],
              t,
            ),
            fire: 0.6 + 0.7 * bump(t, SLAMS, SLAMS + 0.4),
          },
          act(s) {
            alive(s, t, 6, 0.8);
            bows(s, -4);
            // The slam makes it start: ears first.
            earsBack(s, -0.2 * bump(t, SLAMS, SLAMS + 0.24));
            s.move(0, -3.5 * starts);
            s.shut(blinks(t, [SLAMS]));
          },
        },
      ],
    };
  },
};

export const UP_THE_STAIRS: readonly Clip[] = [
  BURSTS_OUT,
  CRAWLS_OUT,
  NEVER_LOOKS_ROUND,
  HIP_SHUTS_IT,
];
