/**
 * Who throws the four shadows of shot 38: the figures of the film themselves,
 * in the huddle round the flame, alive as in any clip (clips/lives.ts). Only
 * their pictures are asked for, never the roof they sit on.
 */
import { alive } from "../../../engine/acting";
import { both, FRONT } from "../../../engine/arm-poses";
import { sittingLegsToUs } from "../../../engine/legs";
import { TAILS, tailOf } from "../../../engine/tail-poses";
import { bump, ease } from "../../../engine/time";
import { bows, tilts } from "../../ep2/cast/leaning";
import { withLife } from "../clips/lives";
import { hatOn, type Hat } from "../props/hat-on";
import { createRoofThings } from "../props/roof-things";
import { HUDDLE } from "../roof-map";
import type { Who } from "./dressed";
import { createRoofActors, type Actor } from "./roof-actors";

const at = (who: Who) => ({ ...HUDDLE[who], up: 0 });
/** Small things that show in an outline: a head that goes to the one beside
 *  it, a nod, a shiver. All of them sit but Mossloth. The bill of the duck cap
 *  only shows from the side. */
const huddledAt = (hat: Hat, t: number): Actor[] => [
  {
    ...{ id: "mossloth", facing: "down", at: at("mossloth"), leaves: true },
    act(s) {
      alive(s, t, 1.3, 1);
      bows(s, 4 * bump(t, 0.5, 1.7));
    },
  },
  {
    ...{ id: "voltkit", facing: "down", at: at("voltkit"), sits: 1 },
    ...{ legs: sittingLegsToUs(), arms: both(FRONT.lap) },
    ...{ tail: tailOf("voltkit", "rests"), before: [hatOn(hat)] },
    act(s) {
      alive(s, t, 3.2, 0.9);
      tilts(s, 9 * ease(t, 0.25, 0.7) - 5 * ease(t, 1.5, 2));
    },
  },
  {
    ...{ id: "coilemur", facing: "down", at: at("coilemur"), sits: 1 },
    ...{ legs: sittingLegsToUs(), arms: both(FRONT.lap) },
    // (Its tail is tucked in: beside Pyranda's both would be one lump.)
    without: ["tail"],
    act(s) {
      alive(s, t, 2, 1);
      tilts(s, -7 * ease(t, 0.7, 1.15) + 4 * ease(t, 1.8, 2.3));
    },
  },
  {
    ...{ id: "pyranda", facing: "right", at: at("pyranda"), sits: 1 },
    tail: TAILS.pleased,
    act(s) {
      alive(s, t, 4, 0.9);
      bows(s, 5 * bump(t, 0.9, 1.6));
    },
  },
];

/** Their pictures at `t`, each about its own middle; in their order. */
export async function openFriends() {
  const { hat } = await createRoofThings(),
    whoAt = (t: number) => huddledAt(hat, t),
    actors = await createRoofActors(whoAt(0).map(({ id }) => id)),
    ownBends = actors.studio.tails!.ownBends;
  let last: number | undefined;
  return (t: number) => {
    const who = withLife(whoAt, t, ownBends);
    if (last === undefined) actors.settle(who);
    const since = t - (last ?? t);
    last = t;
    actors.stand(who, since);
    actors.goesOn(since);
    return who.map(({ id }) => ({
      name: id as Who,
      picture: actors.pictureOf(id),
    }));
  };
}
