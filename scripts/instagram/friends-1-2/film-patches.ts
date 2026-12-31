/**
 * The film's own patches to the served client (../../app-store/preview/
 * battles.ts): what is drawn, never what happens in the fight.
 */
import type { Patches } from "../../app-store/preview/battles";

export const FILM_PATCHES: Patches = {
  // The game stops drawing the court behind the results, to save battery:
  // the end card would lie on a still picture.
  "battle/battle-renderer.ts": [
    ["else if (courtResting())", "else if (false)", "the court's rest"],
  ],
  // The game's own words lie over the two friends' names and faces here.
  "battle/scene-events.ts": [
    [
      'if (event.combo && (event.kind === "burst" || event.kind === "hit"))',
      "if (false)",
      "the combo words",
    ],
    [
      "this.ultimateCallout(owner, skillName(ult), color);",
      "",
      "an ultimate's name",
    ],
  ],
};
