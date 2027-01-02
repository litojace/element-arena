/** Shot 8b: Voltkit first, glad of what it sees; Pyranda after it, on legs that
 *  have had enough. */
import { alive, blinks } from "../../../engine/acting";
import { strides } from "../../../engine/arm-poses";
import { gaitAt, runOver } from "../../../engine/gait";
import { RIG_TALL } from "../../../engine/studio";
import { swung } from "../../../engine/tail-moves";
import { TAILS } from "../../../engine/tail-poses";
import { clamp, ease, mix } from "../../../engine/time";
import { bows } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { GOES, goesAlong, OVER_TO_THE_DOOR } from "../shots/over-to-the-door";
import type { Clip } from "./clip";

const SECONDS = 1.9,
  SIZE = 1 / RIG_TALL;
/** How each of them walks, and how far its arms swing. */
const WALKS = {
  voltkit: { step: 19, rises: 1.1, lifts: 3.4, arms: 0.7 },
  pyranda: { step: 15, rises: 0.6, lifts: 1.8, arms: 0.35 },
} as const;
const goes = (who: keyof typeof WALKS) => {
  const [from, to] = GOES[who],
    { step, rises, lifts, arms } = WALKS[who],
    way = runOver({
      ...{ from: from - 1, to: to + 1, size: SIZE },
      ...{ step, rises, lifts },
    });
  return (it: Actor, t: number): Actor => {
    const x = mix(from, to, t / SECONDS),
      gait = gaitAt(way, { x, y: 0, size: SIZE }, "right");
    return {
      ...it,
      ...{ at: { ...it.at, x }, legs: gait.legs },
      arms: strides(who, arms * gait.swing),
      tail: swung(it.tail ?? TAILS.rests, 7 * gait.swing),
      act(s) {
        alive(s, t, 4, 0.4);
        bows(s, who === "pyranda" ? 6 + 2 * gait.swing : -2);
        s.move(0, -gait.rise);
        s.shut(blinks(t, who === "pyranda" ? [0.6, 1.7] : [1.05]));
      },
    };
  };
};
const voltkitGoes = goes("voltkit"),
  pyrandaGoes = goes("pyranda");

export const OVER_TO_THE_DOOR_CLIP: Clip = {
  shot: OVER_TO_THE_DOOR,
  seconds: SECONDS,
  moves: (t, { who: [voltkit, pyranda] }) => ({
    lens: goesAlong(ease(clamp(t / SECONDS), 0.05, 0.9)),
    who: [voltkitGoes(voltkit, t), pyrandaGoes(pyranda, t)],
  }),
};
