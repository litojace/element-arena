/** Shot 3b: nobody comes. Voltkit looks at the black doorway, blinks, leans in;
 *  and only then something moves down there: ear tips, a hat's beak, two eyes,
 *  each a step higher; both mitts on the sill and the chin on them: "Forty...";
 *  it slides off, and is gone; and comes back in one heave. */
import { alive } from "../../../engine/acting";
import { TAILS } from "../../../engine/tail-poses";
import { bump, ease, mix } from "../../../engine/time";
import { RIG_TALL } from "../../../engine/studio";
import type { Actor } from "../cast/roof-actors";
import { cutShot } from "../plan/cut";
import { COMES_UP } from "../plan/moments";
import { behindSill, mittsOnSill, type MittAt } from "../props/behind-sill";
import {
  ON_THE_STEPS,
  THE_DOOR,
  UP_THE_LAST_STEPS,
} from "../shots/up-the-last-steps";
import type { Clip } from "./clip";
import { lineIn, saying } from "./lines";
import { onTheSill } from "./over-the-sill";
import { BEAMS, waitsAtTheDoor } from "./waits-at-the-door";

const { steps: STEPS, paws: PAWS, slips: SLIPS, gone: GONE } = COMES_UP,
  { heaves: HEAVES, seconds: SECONDS } = COMES_UP;
const FORTY = lineIn(3.5, "ep3-02-pyranda-forty");

/** Where its neck is as Blender has it (pose/over_the_sill.py, keys 1 to 6): how
 *  far behind the door's line and over the sill, in rig units. */
interface Neck {
  behind: number;
  over: number;
}
const DOWN_THERE: Neck = { behind: 92, over: -74 },
  ON_STEPS: readonly Neck[] = [
    { behind: 84, over: -32.5 },
    { behind: 62, over: -16.5 },
    { behind: 39, over: -1 },
    { behind: 1.5, over: 17.5 },
  ],
  SLID: Neck = { behind: 40, over: -4 },
  EAR_TIPS: Neck = { behind: 84, over: -40 };
/** From one to the next: up quickly, a little down again, and rest. */
const STEP = 0.24,
  SINKS = { by: 3, long: 0.16 } as const;
const MOVES: readonly (readonly [Neck, from: number, until: number])[] = [
  ...STEPS.map((at, i) => [ON_STEPS[i], at, at + STEP] as const),
  [SLID, SLIPS + 0.06, SLIPS + 0.28],
  [EAR_TIPS, SLIPS + 0.34, SLIPS + 0.56],
  [DOWN_THERE, GONE - 0.14, GONE],
];
const neckAt = (t: number): Neck => {
  const { behind, over } = MOVES.reduce<Neck>(
    (at, [to, from, until]) => ({
      behind: mix(at.behind, to.behind, ease(t, from, until)),
      over: mix(at.over, to.over, ease(t, from, until)),
    }),
    DOWN_THERE,
  );
  const sunk = STEPS.reduce(
    (all, at) => all + bump(t, at + 0.1, at + STEP + 2 * SINKS.long),
    0,
  );
  return { behind, over: over + SINKS.by * (sunk - 0.5) };
};
/** Its neck over its soles as it stands, in rig units; and how much higher than
 *  the sill our eye is, against how far away. */
const NECK_UP = 36.9,
  LOOKS_DOWN = 1.75 / 14.3;
/** Each mitt comes up beside its head and slaps down on the sill; and both slide
 *  off it. */
function mitt(arm: "armL" | "armR", t: number, hidden: number) {
  const at = PAWS[arm === "armL" ? 0 : 1],
    up = ease(t, at - 0.16, at - 0.06),
    down = ease(t, at - 0.06, at),
    off = ease(t, SLIPS, SLIPS + 0.16);
  return {
    ...{ arm, x: (arm === "armL" ? 1 : -1) * (0.22 - 0.02 * off) },
    up: hidden + mix(-0.12, 0.14, up) - 0.11 * down - 0.16 * off,
  } satisfies MittAt;
}
/** From the front, on the steps behind the sill. */
function climber(pyranda: Actor, t: number): Actor {
  const { behind, over } = neckAt(t),
    deep = behind / RIG_TALL,
    up = (over - NECK_UP) / RIG_TALL,
    hidden = -up - LOOKS_DOWN * deep,
    steps = STEPS.reduce((all, at) => all + bump(t, at, at + STEP), 0),
    slipping = ease(t, SLIPS, SLIPS + 0.2) * (1 - ease(t, GONE - 0.2, GONE)),
    mitts = mittsOnSill([mitt("armL", t, hidden), mitt("armR", t, hidden)]),
    dark = behindSill({ hidden, dark: 0.8 * ease(behind, 16, 84) }),
    // (On the sill they lie over its edge.)
    lie = t >= PAWS[0] - 0.06 && t < SLIPS;
  return {
    ...pyranda,
    // (Its flame is down there behind it.)
    tail: { ...TAILS.low, fire: 0 },
    at: { x: ON_THE_STEPS.x, y: THE_DOOR - deep, up },
    mouth: saying(FORTY, t, t > SLIPS ? "agape" : "small", "hurt"),
    before: lie ? [dark, mitts] : [mitts, dark],
    act(s) {
      alive(s, t, 7, 1);
      // (From one foot to the other; its chin is the last to let go.)
      s.p.head.rotation += 0.05 * Math.sin(t * 5) * (1 - slipping);
      s.p.head.y -= 3 * slipping;
      s.squash(1 + 0.04 * steps, 1 - 0.05 * steps);
    },
  };
}
/** From the side by now: head and paw in one heave. */
const heaves = (pyranda: Actor, t: number): Actor => ({
  ...onTheSill({ ...pyranda, facing: "right" }, t - SECONDS),
  mouth: "agape",
});
export const UP_THE_LAST_STEPS_CLIP: Clip = {
  shot: UP_THE_LAST_STEPS,
  seconds: SECONDS,
  goesOnAfter: cutShot("3").lasts,
  faces: {
    voltkit: [
      { from: COMES_UP.sees, mood: "happy" },
      { from: COMES_UP.sees + BEAMS, mood: "normal" },
    ],
  },
  moves: (t, { who: [pyranda, voltkit] }) => ({
    who: [
      ...(t >= STEPS[0] && t < GONE ? [climber(pyranda, t)] : []),
      // (It turns down there, where nobody sees it.)
      ...(t >= HEAVES ? [heaves(pyranda, t)] : []),
      waitsAtTheDoor(voltkit, t),
    ],
  }),
};
