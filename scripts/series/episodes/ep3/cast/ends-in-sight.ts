/** Whether an arm ends in sight at its elbow: the rule alone, nothing drawn. */
/** What a spot of the picture shows. */
export type Shown = "arm" | "body" | "other";
/** An arm's round end is so far past its elbow, in its widths. */
const ROUND_END = { from: 0.25, to: 0.85 } as const;
/** The spots looked at from the elbow to the shoulder are so far apart, in its
 *  widths. */
export const STEP = 0.05;
/** `shown` is what there is from an arm's elbow on, on the way to its
 *  shoulder, a spot every `STEP` widths. */
export function endsInSight(shown: readonly Shown[]) {
  const past = shown.findIndex((it) => it !== "arm");
  if (past < 1 || shown[past] === "body") return false;
  return past * STEP >= ROUND_END.from && past * STEP <= ROUND_END.to;
}
