/**
 * What a film stages, held to the council's table of it (council-table.ts).
 * The table's places are read by eye: only a wide gap counts, or somebody on
 * the wrong side of another, on other ground, or turned another way.
 */
import { rowOf, type Row } from "./council-table";
import type { StagedShot, Spot, Standing } from "./jumps";

/** Where an episode's room is on the council's map. */
export interface CouncilMap {
  /** The table's place in the film's own units, champion's heights. */
  place(x: number, y: number): { x: number; y: number };
  /** `floor`, `bench`, or `air` over both. */
  under(at: Spot): string;
  /** What the council calls each way of ours: right, us, left, away. */
  ways: Readonly<Record<string, number>>;
  /** What stands at its left end. */
  leftEnd: string;
}
export interface Differs {
  shot: string;
  at: "start" | "end";
  who: string;
  what: string;
}
/** In champion's heights: a wide gap; two that clearly stand apart in the
 *  table; and by how much the film then has them the other way round. */
const GAP = 0.5,
  APART = 0.4,
  OTHER_WAY = 0.2;
/** (Drawn from four sides only.) */
const TURNED = 60;

const turnOf = (a: number, b: number) =>
  Math.abs(((((b - a) % 360) + 540) % 360) - 180);

/** The council's name for the way nearest to that one. */
export const wayNamed = (faces: number, { ways }: CouncilMap) =>
  Object.entries(ways).reduce((best, it) =>
    turnOf(it[1], faces) < turnOf(best[1], faces) ? it : best,
  )[0];
const toldPlace = ({ x, y }: Row, map: CouncilMap) =>
  map.place(Number(x), Number(y));

function orderOf(
  rows: Map<string, Row>,
  staged: readonly Standing[],
  map: CouncilMap,
) {
  const placed = staged.flatMap(({ who, at }) => {
    const row = rows.get(who);
    return at && row?.x ? [{ who, told: toldPlace(row, map).x, x: at.x }] : [];
  });
  return placed.flatMap((a, i) =>
    placed.slice(i + 1).flatMap((b) => {
      const told = b.told - a.told,
        drawn = b.x - a.x;
      if (Math.abs(told) < APART || drawn * Math.sign(told) > -OTHER_WAY)
        return [];
      const nearer = (d: number) => (d > 0 ? a.who : b.who);
      return [
        {
          who: `${a.who} and ${b.who}`,
          what: `the table has ${nearer(told)} nearer ${map.leftEnd}, the film ${nearer(drawn)}`,
        },
      ];
    }),
  );
}
function stateOf(
  row: Row,
  { at, faces, heldBy, is }: Standing,
  map: CouncilMap,
) {
  const found: string[] = [],
    way = map.ways[row.face],
    held = /'s /.test(row.on);
  if (!!heldBy && !held)
    found.push(`on: ${row.on}; the film: held by ${heldBy}`);
  const paw = /'s (right|left) /.exec(row.on)?.[1];
  if (heldBy && paw && is?.paw && is.paw !== paw)
    found.push(`on: ${row.on}; the film: its ${is.paw} paw`);
  if (at && row.x) {
    const told = toldPlace(row, map),
      way = Math.hypot(at.x - told.x, at.y - told.y);
    if (way > GAP)
      found.push(
        `place: ${told.x.toFixed(1)}, ${told.y.toFixed(1)}; the film: ${at.x.toFixed(1)}, ${at.y.toFixed(1)}, ${way.toFixed(1)} away`,
      );
  }
  if (at && !held && ["floor", "bench", "air"].includes(row.on)) {
    const under = map.under(at);
    if (under !== row.on) found.push(`on: ${row.on}; the film: ${under}`);
  }
  if (faces !== undefined && way !== undefined && turnOf(way, faces) > TURNED) {
    found.push(`faces: ${row.face}; the film: ${wayNamed(faces, map)}`);
  }
  return found;
}
export function againstTable(
  rows: readonly Row[],
  shots: readonly StagedShot[],
  map: CouncilMap,
): Differs[] {
  return shots.flatMap(({ shot, start, end }) =>
    (["start", "end"] as const).flatMap((at) => {
      const staged = at === "start" ? start : end,
        told = new Map(
          staged.flatMap(({ who }) => {
            const row = rowOf(rows, shot, at, who);
            return row ? [[who, row] as const] : [];
          }),
        );
      return [
        ...orderOf(told, staged, map),
        ...staged.flatMap((it) => {
          const row = told.get(it.who);
          return row
            ? stateOf(row, it, map).map((what) => ({ who: it.who, what }))
            : [];
        }),
      ].map((it) => ({ shot, at, ...it }));
    }),
  );
}
export const differsTold = ({ shot, at, who, what }: Differs) =>
  `differs ${shot} ${at}, ${who}: ${what}`;
