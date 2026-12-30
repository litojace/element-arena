/** What a frame of the film stages (drawn-at.ts), for jumps.ts. */
import type { Standing } from "../../../continuity/jumps";
import type { DrawnAt } from "./drawn-at";
import { castStaged } from "./staged-cast";

/** The things that stay what they are from shot to shot, by who makes them. */
const THINGS: Readonly<Record<string, string>> = { "ready.bagOnFloor": "bag" };
const thing = ({ made = "", at }: DrawnAt["things"][number]): Standing[] =>
  THINGS[made] && at ? [{ who: THINGS[made], at }] : [];

const roof = ({ state }: DrawnAt): Standing => ({
  who: "the roof",
  much: {
    ...{ "stairs' door": state.stairsDoor, "iron door": state.houseDoor },
    ...{ "cab's doors": state.cabDoors, "cab down": state.sunk },
  },
});
export const stagedIn = (frame: DrawnAt): Standing[] => [
  ...frame.actors.flatMap((it) => castStaged(it, frame.lens)),
  ...frame.actors
    .filter(({ wearsHat }) => wearsHat)
    .map(({ id }) => ({ who: "birthday hat", heldBy: id })),
  ...(frame.box ? [{ who: "box", at: frame.box }] : []),
  ...frame.things.flatMap(thing),
  roof(frame),
];
