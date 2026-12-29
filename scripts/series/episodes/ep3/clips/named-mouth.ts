/** Mouths the stage names, where nobody speaks aloud: from shape to shape. */
import type { SpokenMouth } from "../../../engine/lip-sync";
import { between, FORMS, type LipShape } from "../../../engine/lip-shapes";
import { ease } from "../../../engine/time";

export interface MouthMark {
  at: number;
  shape: LipShape;
}
/** A mouth takes so long from one shape to the next. */
const GOES_S = 0.07;
export function namedMouth(
  marks: readonly MouthMark[],
  t: number,
): SpokenMouth | undefined {
  const i = marks.findLastIndex(({ at }) => at <= t);
  if (i < 0) return undefined;
  const { at, shape } = marks[i],
    was = marks[i - 1]?.shape ?? "closed";
  return {
    shape,
    form: between(FORMS[was], FORMS[shape], ease(t, at, at + GOES_S)),
  };
}
