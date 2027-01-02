/** Shot 3b: nobody comes. Voltkit looks at the black doorway, blinks, leans in;
 *  and only then something moves down there: ear tips, a hat's beak, two eyes,
 *  each a step higher; both forearms over the edge, the chin between them:
 *  "Forty..." There it hangs and breathes until the picture is gone. */
import { alive } from "../../../engine/acting";
import { TAILS } from "../../../engine/tail-poses";
import { bump, ease, mix } from "../../../engine/time";
import { RIG_TALL } from "../../../engine/studio";
import type { Actor } from "../cast/roof-actors";
import { cutShot } from "../plan/cut";
import { COMES_UP } from "../plan/moments";
import { behindSill } from "../props/behind-sill";
import { forearmsOnEdge, type OnEdge } from "../props/forearms-on-edge";
import { LANDING } from "../roof/stairs-down";
import {
  ON_THE_STEPS,
  THE_DOOR,
  UP_THE_LAST_STEPS,
} from "../shots/up-the-last-steps";
import type { Clip } from "./clip";
import { lineIn, saying } from "./lines";
import { BEAMS, waitsAtTheDoor } from "./waits-at-the-door";

const { steps: STEPS, paws: PAWS, seconds: SECONDS } = COMES_UP;
const FORTY = lineIn(3.5, "ep3-02-pyranda-forty");

/** Where its neck is as Blender has it (pose/over_the_sill.py): how far behind
 *  the door's line and over the sill, in rig units. */
interface Neck {
  behind: number;
  over: number;
}
const DOWN_THERE: Neck = { behind: 92, over: -74 },
  ON_STEPS: readonly Neck[] = [
    { behind: 84, over: -32.5 },
    { behind: 62, over: -16.5 },
    { behind: 39, over: -1 },
    { behind: 1.8, over: 18.4 },
  ];
/** From one to the next: up quickly, a little down again, and rest. */
const STEP = 0.24,
  SINKS = { by: 3, long: 0.16 } as const;
const neckAt = (t: number): Neck => {
  const { behind, over } = STEPS.reduce<Neck>((at, from, i) => {
    const k = ease(t, from, from + STEP),
      to = ON_STEPS[i];
    return {
      behind: mix(at.behind, to.behind, k),
      over: mix(at.over, to.over, k),
    };
  }, DOWN_THERE);
  const sunk = STEPS.reduce(
    (all, at) => all + bump(t, at + 0.1, at + STEP + 2 * SINKS.long),
    0,
  );
  return { behind, over: over - SINKS.by * sunk };
};
/** Its neck over its soles as it stands, in rig units; and how much higher than
 *  the sill our eye is, against how far away. */
const NECK_UP = 36.9,
  LOOKS_DOWN = 1.75 / 14.3;
/** Each forearm comes up beside its head, in rig units over where it lies, and
 *  slaps down over the edge: from then on it carries the rest, and lies still. */
const COMES = { from: -16, up: 7, takes: 0.16, slaps: 0.06 } as const;
function forearm(side: OnEdge["side"], slapsAt: number, t: number): OnEdge {
  const up = ease(t, slapsAt - COMES.takes, slapsAt - COMES.slaps),
    down = ease(t, slapsAt - COMES.slaps, slapsAt);
  return { side, raised: mix(mix(COMES.from, COMES.up, up), 0, down) };
}
/** Out of breath: so many pants a second. */
const PANTS = 1.9;
/** From the front, on the steps behind the sill. */
function climber(pyranda: Actor, t: number): Actor {
  const { behind, over } = neckAt(t),
    deep = behind / RIG_TALL,
    up = (over - NECK_UP) / RIG_TALL,
    // (What hides it is the landing's far edge, not the door's line.)
    hidden = -up - LOOKS_DOWN * (deep - LANDING),
    steps = STEPS.reduce((all, at) => all + bump(t, at, at + STEP), 0),
    hangs = ease(t, PAWS[1], PAWS[1] + 0.3),
    pants = hangs * Math.sin(t * Math.PI * 2 * PANTS);
  return {
    ...pyranda,
    // (Its flame is down there behind it.)
    tail: { ...TAILS.low, fire: 0 },
    at: { x: ON_THE_STEPS.x, y: THE_DOOR - deep, up },
    hangsOn: hidden,
    shades: 0,
    mouth: saying(FORTY, t, "small", "hurt"),
    before: [
      behindSill({ hidden, dark: 0.8 * ease(behind, 16, 84) }),
      forearmsOnEdge(hidden, [forearm(1, PAWS[0], t), forearm(-1, PAWS[1], t)]),
    ],
    turned: { ears: 0.06 * pants },
    act(s) {
      alive(s, t, 7, 1 - hangs);
      s.p.head.rotation += 0.05 * Math.sin(t * 5) * (1 - 0.6 * hangs);
      s.p.head.y += 0.9 * pants;
      s.squash(1 + 0.04 * steps - 0.01 * pants, 1 - 0.05 * steps);
    },
  };
}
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
      ...(t >= STEPS[0] ? [climber(pyranda, t)] : []),
      waitsAtTheDoor(voltkit, t),
    ],
  }),
};
