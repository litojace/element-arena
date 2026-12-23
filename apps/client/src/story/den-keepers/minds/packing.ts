/**
 * Several side by side in one row (docs/den-keepers.md, "Between the
 * fighters"): of all the ways they fit, the one that costs least. With a
 * party on the stage there is hardly room on the floor for everyone who
 * can't be anywhere else, so it isn't left to luck. Pure numbers.
 */
export interface Fit<Place> {
  place: Place;
  left: number;
  right: number;
  cost: number;
}
export type Order = "any order" | "in order";
interface State<Who, Place> {
  right: number;
  cost: number;
  at: readonly (readonly [Who, Place])[];
}

const orders = <T>(list: readonly T[]): T[][] =>
  list.length < 2
    ? [[...list]]
    : list.flatMap((x, i) =>
        orders([...list.slice(0, i), ...list.slice(i + 1)]).map((o) => [
          x,
          ...o,
        ]),
      );

/** Those worth going on from: none both further right and dearer. */
function best<Who, Place>(states: State<Who, Place>[]) {
  const kept: State<Who, Place>[] = [];
  for (const s of states.sort((a, b) => a.right - b.right || a.cost - b.cost))
    if (!kept.length || s.cost < kept[kept.length - 1].cost) kept.push(s);
  return kept;
}

/**
 * Everyone in `row` at a place, `apart` from the next; undefined: no room.
 * In whichever order costs least, or `in order`: as the row has them.
 */
export function packed<Who, Place>(
  row: readonly { who: Who; fits: readonly Fit<Place>[] }[],
  apart: number,
  as: Order = "any order",
): Map<Who, Place> | undefined {
  let least: State<Who, Place> | undefined;
  for (const order of as === "in order" ? [row] : orders(row)) {
    let states: State<Who, Place>[] = [{ right: -Infinity, cost: 0, at: [] }];
    for (const { who, fits } of order)
      states = best(
        fits.flatMap(({ place, left, right, cost }) => {
          // The cheapest that leaves room: they are sorted by both.
          const before = states.filter((s) => s.right + apart <= left).at(-1);
          return before
            ? [
                {
                  right,
                  cost: before.cost + cost,
                  at: [...before.at, [who, place] as const],
                },
              ]
            : [];
        }),
      );
    const last = states[states.length - 1];
    if (last && (!least || last.cost < least.cost)) least = last;
  }
  return least && new Map(least.at);
}
