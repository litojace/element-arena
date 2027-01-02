/** Voltkit, from where shot 3 left it, still looking at the door: its eyes on
 *  Pyranda all the while, it backs two
 *  steps out of Pyranda's way, waits, and taps a foot. */
import { alive, blinks } from "../../../engine/acting";
import { both, SIDE, strides, turning } from "../../../engine/arm-poses";
import { gaitAt, stepsOver } from "../../../engine/gait";
import { RIG_TALL } from "../../../engine/studio";
import type { TailPose } from "../../../engine/tail-chain";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../engine/time";
import { bows } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";

const STEPS = { from: { x: -4.12, y: -1.5 }, until: 0.7 } as const,
  TAPS = { from: 0.9, a: 2.1 } as const;
/** Its tail's tip taps along, twice as fast, and hangs once it is sorry. */
function tapping(t: number, taps: number, sorryAt: number): TailPose {
  const { bends } = swaying(TAILS.pleased, t, 5),
    sorry = ease(t, sorryAt, sorryAt + 0.5),
    tip = 16 * taps * Math.sin(t * Math.PI * 2 * TAPS.a) ** 2;
  return {
    bends: bends.map(
      (it, i) =>
        mix(it, TAILS.low.bends[i], 0.6 * sorry) - (i > 2 ? tip * (i - 2) : 0),
    ),
  };
}
/** `t`: since it saw it; from `sorryAt` on it smiles less. */
export function makesRoom(voltkit: Actor, t: number, sorryAt: number): Actor {
  const size = 1 / RIG_TALL,
    sorry = t >= sorryAt,
    k = clamp(t / STEPS.until),
    x = mix(STEPS.from.x, voltkit.at.x, k),
    y = mix(STEPS.from.y, voltkit.at.y, k),
    walks = k < 1,
    // (Its arms come to rest as its last step does.)
    rests = ease(t, STEPS.until - 0.15, STEPS.until + 0.3),
    way = stepsOver({ from: STEPS.from.x, to: voltkit.at.x, size }),
    gait = gaitAt(way, { x, y: 0, size }, "left"),
    taps =
      t > TAPS.from && !sorry
        ? bump(((t - TAPS.from) * TAPS.a) % 1, 0, 0.6)
        : 0;
  return {
    ...{ ...voltkit, facing: "left" },
    at: { x, y, up: 0 },
    tail: tapping(t, taps, sorryAt),
    plain: sorry,
    mood: sorry ? "worried" : "normal",
    mouth: sorry ? "small" : "open",
    legs: walks ? gait.legs : undefined,
    arms: turning(
      strides("voltkit", gait.swing),
      both(SIDE.farHangs, SIDE.hangs),
      rests,
    ),
    act(s) {
      alive(s, t, 3.4, 0.8);
      if (walks) s.move(0, -gait.rise);
      bows(s, 8 * rests + 3 * ease(t, sorryAt, sorryAt + 0.3));
      s.shut(blinks(t, [1.5, sorryAt]));
      s.p.legR.rotation -= 0.16 * taps * s.side;
    },
  };
}
