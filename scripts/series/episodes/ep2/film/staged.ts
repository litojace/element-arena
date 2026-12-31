/** What a frame of the film stages (drawn-at.ts), told in the room's own
 *  places and ways, so that its two cameras can be compared (jumps.ts). */
import type { Standing } from "../../../continuity/jumps";
import {
  armsBent,
  besideOnMap,
  eyesTold,
  facesOnMap,
  pawOf,
} from "../../../continuity/on-map";
import type { DrawnAt } from "./drawn-at";

type Actor = DrawnAt["actors"][number];
/** A champion is this many rig units tall: one unit of the room. */
const TALL = 85;

/** The box somebody has at its paws. */
const heldBox = (it: Actor, lens: DrawnAt["lens"]): Standing[] =>
  it.box && "x" in it.box
    ? [
        {
          who: "box",
          at: besideOnMap(it.at, lens, {
            ...{ by: it.box.x / TALL, up: it.box.up / TALL },
          }),
        },
      ]
    : [];
function figure(it: Actor, lens: DrawnAt["lens"]): Standing[] {
  const { at, lifted = 0, sits = 0, floured = 0 } = it;
  return [
    {
      ...{ who: it.id, at: { ...at, up: at.up + lifted } },
      faces: facesOnMap(it, lens),
      is: { sits: sits > 0.5 ? "yes" : "no" },
      ...{
        much: { flour: floured },
        arms: armsBent(it.arms),
        eyes: eyesTold(it),
        ...{ side: it.facing, shut: it.shut },
      },
    },
    ...heldBox(it, lens),
    ...(it.spoon
      ? [
          {
            who: "spoon",
            heldBy: it.id,
            is: { paw: pawOf(it.facing, it.spoon.arm) },
          },
        ]
      : []),
    ...(it.bag ? [{ who: "bag", heldBy: it.id }] : []),
  ];
}
/** The things that stay what they are from shot to shot, by who makes them. */
const THINGS: Readonly<Record<string, string>> = {
  "ready.box": "box",
  "ready.tumblingBox": "box",
  "ready.bag": "bag",
  "ready.spoon": "spoon",
  "ready.spoonLying": "spoon",
  "ready.stuck": "spoon",
  "ready.nut": "chestnut",
  "ready.burningNut": "chestnut",
};
/** A thing by its maker's name alone, or as somebody's box: which it is. */
export const thingCalled = (name: string) =>
  name.endsWith("'s box") ? "box" : (THINGS[`ready.${name}`] ?? name);
const thing = ({ made = "", at }: DrawnAt["things"][number]): Standing[] =>
  THINGS[made] && at ? [{ who: THINGS[made], at }] : [];

/** (kitchen/room.ts draws the empty one wherever dust lies.) */
const stateOf = (sack: DrawnAt["rest"]["sack"], dusted: number) =>
  sack === "burst" || (!sack && dusted) ? "empty" : "full";
/** Oven, lamps, the sack and how much flour lies about. */
function room({ rest }: DrawnAt): Standing {
  const { ovenOpen, evening, sack, dusted = 0 } = rest;
  return {
    who: "the room",
    is: {
      oven: ovenOpen > 0.5 ? "open" : "shut",
      fire: evening.fire > 0.5 ? "burns" : "out",
      lamps: evening.lamps.map((it) => (it > 0.5 ? "1" : "0")).join(""),
      "work lamp": evening.workLamp > 0.5 ? "on" : "out",
      ...(sack === "unseen" ? {} : { sack: stateOf(sack, dusted) }),
    },
    much: { "flour about": dusted },
  };
}
export const stagedIn = (frame: DrawnAt): Standing[] => [
  ...frame.actors.flatMap((it) => figure(it, frame.lens)),
  ...frame.things.flatMap(thing),
  room(frame),
];
