/** Prints what does not fit at a film's cuts, for the episodes' checks. */
import {
  againstTable,
  differsTold,
  type CouncilMap,
  type Differs,
} from "./against-table";
import { rowOf, type Row } from "./council-table";
import { holesIn, holeTold, shownIn, type FilmedShot } from "./holes";
import { jumpsIn, jumpTold, type Jump } from "./jumps";
import { sizeOf } from "./sizes";

/** (The table's word for a change it has no more to say on.) */
const PLAIN = "in the picture";
/** How the council's plan has that change seen, if it has a word on it. */
function plannedFor(rows: readonly Row[], { who, from, to }: Jump) {
  const said = (row?: Row) =>
      row?.changed && row.how_seen !== PLAIN ? row.how_seen : "",
    how =
      said(rowOf(rows, to, "end", who)) || said(rowOf(rows, from, "end", who));
  return how ? `\n         the plan: ${how}` : "";
}
/** A shot with only those who are in its pictures. */
export const shownOnly = (shot: FilmedShot): FilmedShot => ({
  ...shot,
  start: shownIn(shot.start, shot.views.start, sizeOf),
  end: shownIn(shot.end, shot.views.end, sizeOf),
});
interface Asked {
  /** The council's, to hold the film to as well. */
  plan?: { rows: readonly Row[]; map: CouncilMap };
  /** Only who is in a picture counts as seen, not all that is staged. */
  onlyShown?: boolean;
}
/** `stretches`: shots in one place and one time that goes on. True if nothing
 *  has to be mended. */
export function reportCuts(
  stretches: readonly (readonly FilmedShot[])[],
  { plan, onlyShown }: Asked = {},
) {
  const jumps = stretches.flatMap((shots) =>
      jumpsIn(onlyShown ? shots.map(shownOnly) : shots),
    ),
    holes = stretches.flatMap((shots) => holesIn(shots, sizeOf)),
    shots = stretches.flat(),
    differs: Differs[] = plan ? againstTable(plan.rows, shots, plan.map) : [],
    count = (kind: Jump["kind"]) =>
      jumps.filter((it) => it.kind === kind).length;
  for (const it of jumps)
    console.log(jumpTold(it) + plannedFor(plan?.rows ?? [], it));
  for (const it of holes) console.log(holeTold(it));
  for (const it of differs) console.log(differsTold(it));
  console.log(
    `${shots.length} shots: ${count("impossible")} jumps, ${count("untold")} changes nobody saw, ${holes.length} holes${plan ? `, ${differs.length} other than in the table` : ""}`,
  );
  return !count("impossible") && !holes.length;
}
