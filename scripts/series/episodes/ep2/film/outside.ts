/** The shots that are not in the kitchen, moving. */
import { alive } from "../../../engine/acting";
import type { FontUrls } from "../../../engine/fonts";
import { ease } from "../../../engine/time";
import type { Actor } from "../cast/actors";
import { openArrival, TALL, WHO } from "../shots/arrival";
import { openHiccup } from "../shots/hiccup";
import { openCard } from "../shots/outside-kitchen";
import { walks } from "./moves";

/** A picture for each second of the shot. */
export type Moving = (t: number) => HTMLCanvasElement;

/** The last steps to the door; Voltkit is there and pushes it. */
const COMES = { far: 62, stands: { pyranda: 0.95, mossloth: 1.5 } } as const,
  DOOR = { from: 0.95, to: 1.9, open: 0.5 } as const;
function arrives(t: number): Actor[] {
  return WHO.map((it) => {
    const breathes: Actor["act"] = (s) => alive(s, t + it.at.x, 2.4, 0.8);
    if (it.id !== "pyranda" && it.id !== "mossloth") {
      const pushes = ease(t, DOOR.from - 0.2, DOOR.from + 0.15);
      return {
        ...it,
        act(s) {
          breathes(s);
          s.move(0, -1.6 * pushes);
          s.squash(1 - 0.015 * pushes, 1 + 0.02 * pushes);
        },
      };
    }
    const { along, act, legs, arms } = walks(
      it.id,
      {
        ...{ from: it.at.x + COMES.far, to: it.at.x, facing: "left" },
        ...{ start: -0.4, end: COMES.stands[it.id], tall: TALL },
      },
      t,
    );
    return {
      ...{ ...it, legs, at: { ...it.at, x: along } },
      arms: it.id === "mossloth" ? arms : it.arms,
      act(s) {
        breathes(s);
        act(s);
      },
    };
  });
}

export const OUTSIDE: Readonly<
  Record<number, (fonts: FontUrls) => Promise<Moving>>
> = {
  2: openCard,
  43.5: openHiccup,
  async 3(fonts) {
    const { picture } = await openArrival(fonts);
    return (t) =>
      picture(DOOR.open * ease(t, DOOR.from, DOOR.to), {
        ...{ who: arrives(t), since: t },
      });
  },
};
