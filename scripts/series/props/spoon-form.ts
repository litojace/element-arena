/**
 * The form of Cindrake's wooden spoon, carved in one piece: its outside and its
 * hollow, slice by slice, in cm (100 a champion's height). `along` it from its
 * grip (0) to its bowl, `across` it, and `up` on its open side. The table is
 * Blender's too (puppet/rest/spoon_form.py).
 */
import form from "./spoon-form.json";

/** Along, across, up. */
export type Spot = readonly [along: number, across: number, up: number];
/** A surface as rows of places, one for each slice, and which way it looks
 *  there. */
export interface Skin {
  spots: Spot[][];
  looks: Spot[][];
}
/** Places round each slice: odd, so that one is right in the middle. */
const ROUND = 49,
  INSIDE = 25;

const minus = (a: Spot, b: Spot): Spot => [
  a[0] - b[0],
  a[1] - b[1],
  a[2] - b[2],
];
function crossed(a: Spot, b: Spot): Spot {
  const way: Spot = [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ],
    long = Math.hypot(...way) || 1;
  return [way[0] / long, way[1] / long, way[2] / long];
}
/** How a line of places goes on at one of them, however far apart they are. */
function wayAt(line: readonly Spot[], k: number): Spot {
  const [a, at, b] = [line[k - 1], line[k], line[k + 1]];
  if (!a || !b) return minus(b ?? at, a ?? at);
  const [back, on] = [minus(at, a), minus(b, at)],
    [p, q] = [Math.hypot(...back), Math.hypot(...on)];
  // (The nearer of its two neighbors tells more.)
  const one = (i: 0 | 1 | 2) => back[i] * (q / p) + on[i] * (p / q);
  return p && q ? [one(0), one(1), one(2)] : minus(b, a);
}
/** Which way each place of it looks, from those beside it. */
const skinOf = (spots: Spot[][]): Skin => ({
  spots,
  looks: spots.map((row, i) =>
    row.map((_, j) =>
      crossed(
        wayAt(
          spots.map((it) => it[j]),
          i,
        ),
        wayAt(row, j),
      ),
    ),
  ),
});
const slices = form.at.map((at, k) => ({
  at,
  ...{ wide: form.wide[k], under: form.under[k], over: form.over[k] },
  ...{ hollow: form.hollow[k], lip: form.lip[k], deep: form.deep[k] },
}));
type Slice = (typeof slices)[number];
/** All round it, or from one lip of its hollow under it to the other. */
function outside({ at, wide, under, over, hollow }: Slice): Spot[] {
  const lip = wide ? Math.asin(hollow / wide) : 0;
  return Array.from({ length: ROUND }, (_, j) => {
    const turn = lip + (2 * (Math.PI - lip) * j) / (ROUND - 1),
      up = Math.cos(turn);
    return [at, wide * Math.sin(turn), up * (up > 0 ? over : under)];
  });
}
/** What is cut out of it, from lip to lip. */
const cut = ({ at, hollow, lip, deep }: Slice): Spot[] =>
  Array.from({ length: INSIDE }, (_, j) => {
    const turn = Math.PI * (j / (INSIDE - 1) - 0.5);
    return [at, hollow * Math.sin(turn), lip - deep * Math.cos(turn)];
  });

export const OUTSIDE = skinOf(slices.map(outside)),
  HOLLOW = skinOf(slices.filter(({ hollow }) => hollow > 0).map(cut));
/** The line its hollow opens at, once round. */
export const LIP: Spot[] = [
  ...HOLLOW.spots.map((row) => row[0]),
  ...HOLLOW.spots.map((row) => row.at(-1)!).toReversed(),
];
/** How wide and how thick it is so far along it. */
export function sliceAt(along: number): Slice {
  const next = Math.max(
      1,
      slices.findIndex(({ at }) => at >= along),
    ),
    [a, b] = [slices[next - 1], slices[next]],
    k = Math.min(1, Math.max(0, (along - a.at) / (b.at - a.at)));
  return Object.fromEntries(
    (Object.keys(a) as (keyof Slice)[]).map((name) => [
      name,
      a[name] + (b[name] - a[name]) * k,
    ]),
  ) as Slice;
}
