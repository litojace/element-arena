/** What a maker makes carries that maker's name, so that a check can tell the
 *  bag's shadow from the box's. */
import type { InRoom } from "../kitchen/room";

const isInRoom = (it: unknown): it is InRoom =>
  typeof it === "object" && it !== null && "shadow" in it && "surfaces" in it;
const named = (made: unknown, whose: string): unknown =>
  Array.isArray(made)
    ? made.map((it) => named(it, whose))
    : isInRoom(made)
      ? { whose, ...made }
      : made;

export const namedAsMade = <Makers extends object>(makers: Makers) =>
  Object.fromEntries(
    Object.entries(makers).map(([whose, make]) => [
      whose,
      typeof make === "function"
        ? Object.assign(
            (...args: unknown[]) => named(make(...args), whose),
            make,
          )
        : make,
    ]),
  ) as Makers;
