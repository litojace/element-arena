/**
 * Who stands where as the stage shows a den anew (docs/den-keepers.md,
 * "Between the fighters", "Friends come in"). Those who can only be on the
 * floor first, side by side as well as they fit (./packing.ts); then those
 * in the air and on the walls round them: places are tried a few times over,
 * and the arrangement that hides least of them is kept. Whoever has no
 * place in sight isn't there at all: better seven seen well than one hat on
 * somebody's head.
 */
import type { Sight } from "../sight";
import type { Slot } from "../rooms/slots";
import type { Box } from "../rooms/types";
import { UP } from "../moves/gaits";
import type { BodyId } from "../who";
import {
  APART,
  boxedIn,
  choose,
  freeFor,
  hiding,
  isSeen,
  score,
  stacked,
  type Choices,
} from "./choices";
import type { Life } from "./life";
import { packed } from "./packing";

const TRIES = 10;
/** Up to so many while someone has no place, or no way out of it. */
const TRIES_ON = 40;
/** Whoever stood well keeps its place for so many; then all choose anew. */
const LOYAL = 4;
/** No place at all counts as worse than any hidden one. */
const NO_PLACE = 100;
/** Two a little hidden rather than one much. */
const HIDDEN = { atAll: 1, whole: 10 };
/** As if standing on another's head: no worse than hidden a little. */
const ON_A_HEAD = 1;
/** Whoever stood well already stays, unless that costs another its place. */
const MOVES = 4;
/** In a corner of the air that another shuts it in. */
const BOXED_IN = 5;
/** Those on the floor move over for one above so many times, then it must do. */
const MAKE_ROOM = 3;
/** The same on the floor while arrangements are tried, to try more. */
const LOOSE = 0.3;
/** Where not everyone has a place, these do without first: slow and large. */
const DOES_WITHOUT: readonly BodyId[] = [
  "somnara",
  "grumblecrag",
  "gloomshade",
  "tidewyrm",
  "prismatail",
];

type Places = Map<Life, Slot>;
/** The same lives, each as it would be there. */
const seated = (at: Places) =>
  [...at].map(([l, slot]): Life => ({ ...l, at: slot, home: undefined }));
/** Those with nowhere to be but the floor. */
const floorOnly = (l: Life) =>
  !UP[l.id] && l.everywhere.every((s) => s.surface.kind !== "air");
const hidden = (sight: Sight, slot: Slot) => {
  const hides = hiding(sight, slot);
  return hides && HIDDEN.atAll + HIDDEN.whole * hides ** 2;
};

/** Every way for `n` of them to do without, those who do so first of all. */
const without = (lives: readonly Life[], n: number): (readonly Life[])[] =>
  n === 0
    ? [lives]
    : lives.flatMap((_, i) =>
        without(lives.slice(i + 1), n - 1).map((rest) => [
          ...lives.slice(0, i),
          ...rest,
        ]),
      );

/**
 * As many as fit on the floor side by side, where they are hidden least, and
 * what else a place costs them.
 */
function sideBySide(
  sight: Sight,
  lives: readonly Life[],
  costs: (who: Life, place: Slot) => number,
): Places {
  const inTurn = [...lives].sort(
      (a, b) => DOES_WITHOUT.indexOf(a.id) - DOES_WITHOUT.indexOf(b.id),
    ),
    fits = new Map(
      inTurn.map((who) => [
        who,
        who.everywhere
          .filter(
            (s) =>
              (s.surface.kind === "floor" || s.surface.kind === "top") &&
              isSeen(sight, { id: who.id }, s),
          )
          .map((place) => ({
            place,
            left: place.box[0],
            right: place.box[2],
            cost: hidden(sight, place) + costs(who, place),
          })),
      ]),
    );
  for (let n = 0; n < inTurn.length; n++)
    for (const row of without(inTurn, n)) {
      const at = packed(
        row.map((who) => ({ who, fits: fits.get(who)! })),
        APART,
      );
      if (at) return at;
    }
  return new Map();
}

/**
 * Where everyone is to be now. Those in `kept` stood well where they were:
 * they stay there if they can.
 */
export function placesFor(
  { sight, random }: Omit<Choices, "lives">,
  everyone: readonly Life[],
  kept: ReadonlyMap<Life, Slot> = new Map(),
): Places {
  const moves = (who: Life, to: Slot) => {
    const stood = kept.get(who);
    return stood && stood.id !== to.id ? MOVES : 0;
  };
  const settled = (above: readonly Box[] = [], down: readonly Life[] = []) =>
    sideBySide(
      sight,
      [...everyone.filter(floorOnly), ...down],
      (who, place) =>
        moves(who, place) +
        (stacked(place.takes, above) ? ON_A_HEAD : 0) -
        0.3 * score({ sight, random, lives: [] }, who, place, [], who.at),
    );
  const costOf = (at: Places) =>
    [...at].reduce((sum, [l, s]) => sum + hidden(sight, s) + moves(l, s), 0);
  /** How many of these have no place there. */
  const missing = (at: Places, of: readonly Life[]) =>
    of.filter((l) => !at.has(l)).length;
  // Only places in sight, worked out once for all the tries.
  const inSight = new Map(
    everyone
      .filter((l) => !floorOnly(l))
      .map((who): [Life, Life] => {
        const slots = who.everywhere.filter((s) => isSeen(sight, who, s));
        return [who, { ...who, home: undefined, slots }];
      }),
  );
  /** The others round those on the floor, each choosing in its turn. */
  function roundThem(floor: Places, turns: readonly Life[], loyal: boolean) {
    const at: Places = new Map(floor),
      above: Box[] = [],
      placeless: Life[] = [],
      below = [...floor.values()].map((s) => s.takes);
    for (const who of turns) {
      if (at.has(who)) continue;
      const asked = { sight, random, lives: seated(at) },
        me = inSight.get(who)!,
        stood = loyal ? kept.get(who) : undefined,
        place =
          (stood && freeFor(asked, me, undefined, 0, [stood])[0]) ??
          choose(asked, me, undefined, LOOSE);
      if (!place) placeless.push(who);
      else {
        at.set(who, place);
        if (place.surface.kind !== "air" && stacked(place.takes, below))
          above.push(place.takes);
      }
    }
    // One who comes down to the floor may leave another there without.
    const bad =
      costOf(at) + missing(at, everyone) * NO_PLACE + above.length * ON_A_HEAD;
    return { at, above, placeless, bad };
  }

  /** How many there would have no way out past the others. */
  const shutIn = (at: Places) => {
    const asked = { sight, random, lives: seated(at) };
    return asked.lives.filter((l) => boxedIn(asked, l)).length;
  };

  let floor = settled(),
    turns = [...inSight.keys()],
    again = MAKE_ROOM,
    found = floor,
    least = Infinity,
    goesOn = true;
  // No arrangement hides less, or has more there, than the floor by itself.
  const atLeast = missing(floor, everyone.filter(floorOnly)),
    best = costOf(floor) + atLeast * NO_PLACE;
  for (let i = 0; i < (goesOn ? TRIES_ON : TRIES) && least > best; i++) {
    const { at, above, placeless, bad } = roundThem(floor, turns, i < LOYAL);
    if (bad < least) {
      const shut = shutIn(at),
        worse = bad + BOXED_IN * shut;
      if (worse < least) {
        [found, least] = [at, worse];
        goesOn = missing(at, everyone) > atLeast || shut > 0;
      }
    }
    // Whoever chooses first has the best of it: whoever found nothing, or
    // each in its turn.
    turns = placeless.length
      ? [...placeless, ...turns.filter((l) => !placeless.includes(l))]
      : [...turns.slice(1), ...turns.slice(0, 1)];
    // Those below make room for the next try; whoever finds no place on the
    // walls comes down to them.
    const down = placeless.filter((l) => UP[l.id]);
    if (down.length) floor = settled([], down);
    else if (above.length && again-- > 0) floor = settled(above);
  }
  return found;
}
