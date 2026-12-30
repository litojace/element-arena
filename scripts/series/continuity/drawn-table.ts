/** What a film stages, as a table beside the council's (council-table.ts): its
 *  first columns, but the places in the film's own units. */
import { wayNamed, type CouncilMap } from "./against-table";
import type { StagedShot, Standing } from "./jumps";

const HEAD = ["shot", "at", "who", "x", "y", "on", "face", "eyes"];

const cellsOf = (
  { who, at, heldBy, is, faces, eyes = "" }: Standing,
  map: CouncilMap,
) => [
  who,
  ...(at ? [at.x.toFixed(2), at.y.toFixed(2)] : ["", ""]),
  heldBy
    ? `${heldBy}${is?.paw ? `'s ${is.paw} paw` : ""}`
    : at
      ? map.under(at)
      : "",
  faces === undefined ? "" : wayNamed(faces, map),
  eyes,
];
export function drawnTable(shots: readonly StagedShot[], map: CouncilMap) {
  const lines = shots.flatMap(({ shot, start, end }) =>
    Object.entries({ start, end }).flatMap(([at, all]) =>
      all
        .filter((it) => it.at || it.heldBy)
        .map((it) => [shot, at, ...cellsOf(it, map)]),
    ),
  );
  return [HEAD, ...lines].map((it) => `${it.join("\t")}\n`).join("");
}
