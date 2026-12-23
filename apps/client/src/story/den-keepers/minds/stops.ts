/**
 * Up out of its puddle (docs/den-keepers.md, "How they get about"): whoever
 * melts to get about goes, between two places, to one on the floor where
 * the stage shows it whole, and is itself there for a while. Pure.
 */
import { overlap } from "../rooms/fits";
import { onTrackOf, type Slot } from "../rooms/slots";
import type { RoomMap } from "../rooms/types";
import { behindFighters, WELL_SEEN } from "../sight";
import { freeFor, hiding, inTheAir, isSeen, type Choices } from "./choices";
import type { Life } from "./life";
import { inTheRow, onTrack, stoodBefore, TURNS_CLEAR } from "./ways";

/** Between two places looked at, units. */
const STEP = 10;
/** At most this much of it is behind a fighter as it sits. */
export const SEEN_SITTING = 0.12;
/** So much further than the nearest is as good, units. */
const ANY_OF = 160;
/** Nearer than this it would be where it is. */
const ELSEWHERE = 110;

/** Where on the walkers' track, behind the others, a whole one is seen. */
export function openTrack(
  { sight, lives }: Choices,
  room: RoomMap,
  life: Life,
): Slot[] {
  const floor = life.slots.find((s) => s.surface.rows)?.surface;
  if (!floor) return [];
  const resting = inTheRow(lives, life),
    air = inTheAir(lives, life);
  return onTrackOf(life.id, room, floor, STEP).filter(
    (slot) =>
      isSeen(sight, life, slot) &&
      behindFighters(sight, slot.box) <= SEEN_SITTING &&
      stoodBefore(slot.box, resting) <= TURNS_CLEAR &&
      !air.some((b) => overlap(b, slot.box)),
  );
}

/** The one it goes to: any that is hardly further than the nearest. */
export function sittingPlace(
  asked: Choices,
  room: RoomMap,
  life: Life,
  /** Whether it would go there. */
  goes: (to: Slot) => boolean,
): Slot | undefined {
  const far = (s: Slot) => Math.abs(s.x - life.at.x),
    open = openTrack(asked, room, life)
      .filter((s) => !onTrack(life.at) || far(s) > ELSEWHERE)
      .sort((a, b) => far(a) - far(b)),
    nearest = open.find(goes);
  if (!nearest) return undefined;
  const near = open.filter(
      (s) => far(s) >= far(nearest) && far(s) <= far(nearest) + ANY_OF,
    ),
    from = Math.floor(asked.random() * near.length);
  return [...near.slice(from), ...near.slice(0, from)].find(goes);
}

/**
 * Off the track, for someone who has waited long to get by: whichever free
 * place on the floor hides it least, be it half hidden. They take turns.
 */
export function outOfTheWay(
  asked: Choices,
  life: Life,
  goes: (to: Slot) => boolean,
): Slot | undefined {
  const { sight } = asked,
    most = sight.fighters.length > 1 ? 1 : WELL_SEEN;
  return freeFor(asked, life, life.at)
    .filter(
      (s) => s.surface.kind === "floor" && isSeen(sight, life, s) && goes(s),
    )
    .map((slot) => ({ slot, hides: hiding(sight, slot) }))
    .reduce<{ slot?: Slot; hides: number }>(
      (a, b) => (b.hides < a.hides ? b : a),
      { hides: most },
    ).slot;
}
