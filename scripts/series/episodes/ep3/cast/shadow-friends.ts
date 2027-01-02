/**
 * Who throws the four shadows of shot 38: the figures of the film themselves,
 * in the huddle round the flame, alive as in any clip (clips/lives.ts). Only
 * their pictures are asked for, never the roof they sit on.
 */
import { alive } from "../../../engine/acting";
import { both, FRONT } from "../../../engine/arm-poses";
import { sittingLegsToUs } from "../../../engine/legs";
import { tailOf } from "../../../engine/tail-poses";
import { bump, ease } from "../../../engine/time";
import { bows, tilts } from "../../ep2/cast/leaning";
import { withLife } from "../clips/lives";
import { coilBetween } from "../props/coil-moves";
import { coilTail, type CoilTail } from "../props/coil-tail";
import { hatOn, type Hat } from "../props/hat-on";
import { createRoofThings } from "../props/roof-things";
import { HUDDLE } from "../roof-map";
import type { Who } from "./dressed";
import { createRoofActors, type Actor } from "./roof-actors";

const at = (who: Who) => ({ ...HUDDLE[who], up: 0 });
/** Coilemur's tail beside it: up in a hook, and then a line on the floor. */
const HOOK: CoilTail = {
    spine: [
      [0, 0, 8],
      [26, 2, 9],
      [48, -12, 9.8],
      [58, -40, 10],
      [56, -72, 10],
      [72, -90, 9.8],
      [88, -76, 9.6],
    ],
    turns: 8,
  },
  SUNK: CoilTail = {
    spine: [
      [0, 0, 8],
      [26, 4, 9],
      [44, 10, 9.8],
      [60, 13, 10],
      [76, 14, 10],
      [90, 13, 9.8],
      [102, 9, 9.6],
    ],
    turns: 8,
  };
const TAIL_SINKS = [0.4, 1.4] as const;
/** Voltkit's ears, one after the other; the ball on its hat; Pyranda's head. */
const TWITCHES = [0.6, 0.86] as const,
  HEAD_TURNS = [1.2, 1.5] as const;
const twitch = (t: number, at: number) => bump(t, at, at + 0.2);
/** Small things that show in an outline: a head that goes to the one beside
 *  it, a nod, a shiver. All of them sit but Mossloth. The bill of the duck cap
 *  only shows from the side. */
const huddledAt = (hat: Hat, t: number): Actor[] => [
  {
    ...{ id: "mossloth", facing: "down", at: at("mossloth"), leaves: true },
    act(s) {
      // (Slowly: its shoulders go up a little.)
      alive(s, t, 1.3, 1.5);
    },
  },
  {
    ...{ id: "voltkit", facing: "down", at: at("voltkit"), sits: 1 },
    ...{ legs: sittingLegsToUs(), arms: both(FRONT.lap) },
    ...{
      tail: tailOf("voltkit", "rests"),
      before: [hatOn(hat, 2 * bump(t, TWITCHES[1], TWITCHES[1] + 0.5))],
    },
    act(s) {
      alive(s, t, 3.2, 0.9);
      const [one, other] = TWITCHES.map((at) => twitch(t, at));
      s.p.ears.rotation += 0.16 * (one - other);
      tilts(s, 4 * ease(t, 0.25, 0.9));
    },
  },
  {
    ...{ id: "coilemur", facing: "down", at: at("coilemur"), sits: 1 },
    ...{ legs: sittingLegsToUs(), arms: both(FRONT.lap) },
    without: ["tail"],
    behind: [coilTail(coilBetween(HOOK, SUNK, ease(t, ...TAIL_SINKS)))],
    act(s) {
      alive(s, t, 2, 1);
      // Its head goes down with it.
      bows(s, 5 * ease(t, 0.7, 1.6));
    },
  },
  {
    ...{ id: "pyranda", facing: "right", at: at("pyranda"), sits: 1 },
    // (The light is on its tail: that throws nothing.)
    without: ["tail"],
    act(s) {
      alive(s, t, 4, 0.9);
      const turns = ease(t, ...HEAD_TURNS);
      // (Away from Coilemur: their shadows stay two.)
      s.p.head.rotation += 0.1 * turns;
      s.p.ears.rotation += 0.16 * turns;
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
