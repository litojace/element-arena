import { smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { headPast } from "../../round-head";
import type { Kit } from "../../types";

/** A winter cap that comes down over the ears' place, cut from the head itself. */
export interface EarCap {
  /** Its lower edge: round the face, or round the nape. */
  edge: readonly Pt[];
  fill: string;
  /** What is sewn on it. */
  worn: string;
  /** The band along its lower edge. */
  trim: (edge: string) => string;
}
export const earCap = (
  k: Kit,
  dir: RedesignView,
  { edge, fill, worn, trim }: EarCap,
) => {
  const run = smooth(edge, false),
    first = edge[0],
    last = edge[edge.length - 1];
  return (
    k.cut(
      k.form(headPast(dir, 2.4), fill, worn),
      `${run}L${last[0] + 20} ${last[1]}V20H${first[0] - 20}V${first[1]}Z`,
    ) + k.cut(trim(run), headPast(dir, 4))
  );
};
