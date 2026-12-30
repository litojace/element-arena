/**
 * The films' own patches to the served client (../../app-store/preview/
 * battles.ts): how the fight is shown, never what happens in it.
 */
import type { Patches } from "../../app-store/preview/battles";
import type { Reel } from "./reel";

/** In a duel nobody watching is in, both health bars are a rival's red. The one
 * the story is about gets a friend's color, as in a 2v2, so a stranger sees
 * whose side the story is on (dump.ts seats the onlooker on that side). */
const heroBar: Patches = {
  "battle/arena-scene.ts": [
    [
      'isTeams() && teamOf(p) === myTeam ? "ally"',
      'teamOf(p) === myTeam ? "ally"',
      "a health bar's side",
    ],
  ],
};

const noComboWords: Patches = {
  "battle/scene-events.ts": [
    [
      'if (event.combo && (event.kind === "burst" || event.kind === "hit"))',
      "if (false)",
      "the combo words",
    ],
  ],
};

export const filmPatches = (reel: Reel): Patches => ({
  ...heroBar,
  ...(reel.noComboWords && noComboWords),
});
