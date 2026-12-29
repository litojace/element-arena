/** Whether an arm ends in sight on its way to its shoulder: the rule alone,
 *  nothing drawn. */

/** What a spot of the picture shows: the arm, or the arm over the box it
 *  leans on; its own body; that box; or nothing of it. */
export type Shown = "arm" | "arm over box" | "body" | "box" | "air";

const isArm = (it: Shown) => it === "arm" || it === "arm over box";
/** `shown` is what there is from an arm's elbow on, on the way to its
 *  shoulder. One that lies over the box cannot be behind that box before its
 *  shoulder: it was drawn in two, and the piece has a round end. Nor can one
 *  stop in the air. (An arm beside a box may well go behind it.) */
export function endsInSight(shown: readonly Shown[]) {
  if (!shown.length || !isArm(shown[0])) return false;
  const past = shown.find((it) => !isArm(it));
  return past === "air" || (past === "box" && shown.includes("arm over box"));
}
