/**
 * Which side of its fighter each name plate shows on: over the head, or under
 * the feet while something over the head must be seen (a story Keeper's
 * phase: story/keeper-phase.ts, keeperPlateBelow). A plate never crosses its
 * fighter: it fades out on one side and in on the other.
 */
import type { Snapshot } from "@arena/shared";
import { keeperPlate, keeperPlateBelow } from "../story/keeper-phase";
import type { PlateSpot } from "../story/keepers/keeper-view";

/** How long a plate takes to fade out, and to fade back in (ms). */
const FADE_MS = 140;
/** A plate under its fighter: this far under where they stand (court px). */
export const PLATE_UNDER = 24;

interface Side {
  below: boolean;
  /** When it began to change sides. */
  leftAt?: number;
}

export class PlateSides {
  private readonly sides = new Map<string, Side>();

  /** Where `id`'s plate shows now, and how much of it (0 to 1). */
  follow(id: string, wantsBelow: boolean, now: number) {
    let side = this.sides.get(id);
    if (!side) this.sides.set(id, (side = { below: wantsBelow }));
    if (side.leftAt === undefined && side.below !== wantsBelow)
      side.leftAt = now;
    if (side.leftAt === undefined) return { below: side.below, shown: 1 };
    const gone = (now - side.leftAt) / FADE_MS;
    if (gone < 1) return { below: side.below, shown: 1 - gone };
    if (gone < 2) return { below: !side.below, shown: gone - 1 };
    side.below = !side.below;
    side.leftAt = undefined;
    return { below: side.below, shown: 1 };
  }

  /** The same, as a Keeper's phase wants it, thinned as much as it asks. */
  inPhase(state: Snapshot, id: string, now: number, on: PlateSpot) {
    const side = this.follow(id, keeperPlateBelow(state, id, on), now);
    return { ...side, shown: side.shown * keeperPlate(state, id, on) };
  }
}
