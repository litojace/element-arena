import { directionA } from "./direction-a";
import { directionB, stageB } from "./direction-b";
import type { MasteryData } from "./mastery-parts";

/**
 * The Mastery tab. PROTOTYPE: two directions for the owner to choose from
 * (`?mastery=b` shows the second); the other goes once one is chosen.
 */
const second = () =>
  new URLSearchParams(globalThis.location?.search ?? "").get("mastery") === "b";
export const masteryTab = (d: MasteryData) =>
  second() ? directionB(d) : directionA(d);
/** What stands in the player card's place, if this direction has it. */
export const masteryStage = (d: MasteryData) => (second() ? stageB(d) : null);
