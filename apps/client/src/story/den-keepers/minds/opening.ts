/**
 * Who stands where as a den opens (docs/den-keepers.md, "Between the
 * fighters"). Those who can only be on the floor first, side by side as
 * well as they fit (./packing.ts); then those in the air and on the walls
 * round them: places are tried a few times over, and the arrangement that
 * hides least of them, with none on another's head, is kept.
 */
import { feetShow, mayRest, type Sight } from "../sight";
import type { Slot } from "../rooms/slots";
import type { Box } from "../rooms/types";
import { UP } from "../moves/gaits";
import { APART, choose, hiding, score, stacked, type Choices } from "./choices";
import type { Life } from "./life";
import { packed, type Order } from "./packing";

const TRIES = 30;
/** Up to so many more while someone has no place at all. */
const TRIES_ON = 150;
/** No place at all counts as worse than any hidden one. */
const NO_PLACE = 100;
/** Two a little hidden rather than one out of sight. */
const HIDDEN = { atAll: 1, whole: 10, tooMuch: 250 };
/** More of one behind the fighters than this only where there is no room. */
export const TOO_HIDDEN = 0.58;
/** As if standing on another's head: no worse than hidden a little. */
const ON_A_HEAD = 1;
/** Those on the floor move over for one above so many times, then it must do. */
const MAKE_ROOM = 3;
/** The same on the floor while arrangements are tried, to try more. */
const LOOSE = 0.3;

type Places = Map<Life, Slot>;
/** Those with nowhere to be but the floor. */
export const floorOnly = (l: Life) =>
  !UP[l.id] && l.slots.every((s) => s.surface.kind !== "air");
const hidden = (sight: Sight, slot: Slot) => {
  const hides = hiding(sight, slot);
  return (
    hides &&
    HIDDEN.atAll +
      HIDDEN.whole * hides ** 2 +
      HIDDEN.tooMuch * Math.max(0, hides - TOO_HIDDEN)
  );
};

/**
 * Everyone on the floor where they are hidden least, and what else a place
 * costs them; where there is no room at all, all but the last.
 */
export function sideBySide(
  sight: Sight,
  lives: readonly Life[],
  costs: (who: Life, place: Slot) => number,
  as?: Order,
): Places {
  if (!lives.length) return new Map();
  const row = lives.map((who) => ({
    who,
    fits: who.slots
      .filter(
        (s) =>
          (s.surface.kind === "floor" || s.surface.kind === "top") &&
          mayRest(sight, s.shown) &&
          feetShow(sight, s.feet),
      )
      .map((place) => ({
        place,
        left: place.box[0],
        right: place.box[2],
        cost: hidden(sight, place) + costs(who, place),
      })),
  }));
  return (
    packed(row, APART, as) ?? sideBySide(sight, lives.slice(0, -1), costs, as)
  );
}
/** The same as a den opens: where each likes it, clear of the feet `above`. */
const onTheFloor = (
  asked: Choices,
  lives: readonly Life[],
  above: readonly Box[] = [],
) =>
  sideBySide(
    asked.sight,
    lives,
    (who, place) =>
      (stacked(place.takes, above) ? ON_A_HEAD : 0) -
      0.3 * score(asked, who, place, [], who.at),
  );

export function firstPlaces(
  { sight, random }: Omit<Choices, "lives">,
  everyone: readonly Life[],
): Places {
  const settled = (above?: readonly Box[], down: readonly Life[] = []) =>
    onTheFloor(
      { sight, random, lives: [] },
      [...everyone.filter(floorOnly), ...down],
      above,
    );
  const hiddenOf = (at: Places) =>
    [...at.values()].reduce((sum, s) => sum + hidden(sight, s), 0);
  let floor = settled();
  // No arrangement hides less than the floor by itself does.
  const best = hiddenOf(floor);
  let again = MAKE_ROOM;
  const others = everyone.filter((l) => !floorOnly(l));
  let kept = floor,
    least = Infinity;
  const tries = () => (least >= NO_PLACE ? TRIES_ON : TRIES);
  for (let i = 0; i < tries() && least > best; i++) {
    const at: Places = new Map(floor),
      // Whoever chooses first has the best of it: each in its turn.
      turn = i % Math.max(1, others.length);
    const above: Box[] = [],
      placeless: Life[] = [];
    let bad = hiddenOf(floor);
    for (const who of [...others.slice(turn), ...others.slice(0, turn)]) {
      if (at.has(who)) continue;
      const lives = [...at].map(([l, slot]) => Object.assign(l, { at: slot }));
      const place = choose({ sight, random, lives }, who, undefined, LOOSE);
      if (!place) {
        bad += NO_PLACE;
        placeless.push(who);
        continue;
      }
      at.set(who, place);
      bad += hidden(sight, place);
      if (place.surface.kind !== "air") {
        const below = [...floor.values()].map((s) => s.takes);
        if (stacked(place.takes, below)) above.push(place.takes);
      }
    }
    bad += above.length * ON_A_HEAD;
    if (bad < least) [kept, least] = [at, bad];
    // Those below make room for the next try; whoever finds no place on the
    // walls comes down to them.
    const down = placeless.filter((l) => UP[l.id]);
    if (down.length) floor = settled([], down);
    else if (above.length && again-- > 0) floor = settled(above);
  }
  return kept;
}
