import { directionA, directionAWide } from "./direction-a";
import { directionB, stageB } from "./direction-b";
import type { MasteryData } from "./mastery-parts";

/**
 * The Mastery tab. PROTOTYPE: directions for the owner to choose from
 * (`?mastery=b`, `?mastery=wide`; A without either); the others go once one
 * is chosen.
 */
const asked = () =>
  new URLSearchParams(globalThis.location?.search ?? "").get("mastery");
export function masteryTab(d: MasteryData) {
  const which = asked();
  if (which === "b") return directionB(d);
  return which === "wide" ? directionAWide(d) : directionA(d);
}
/** What stands in the player card's place: a stage, nothing at all (""),
 * or null to keep the card. */
export function masteryStage(d: MasteryData) {
  const which = asked();
  if (which === "b") return stageB(d);
  return which === "wide" ? "" : null;
}
