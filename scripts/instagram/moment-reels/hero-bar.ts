/**
 * The film's own patch to the served client (../../app-store/preview/
 * battles.ts): in a duel nobody watching is in, both health bars are a
 * rival's red. The one the story is about gets a friend's color, as in a 2v2,
 * so a stranger sees whose side the story is on (dump.ts seats the onlooker
 * on the hero's side).
 */
import type { Patches } from "../../app-store/preview/battles";

export const heroBar: Patches = {
  "battle/arena-scene.ts": [
    [
      'isTeams() && teamOf(p) === myTeam ? "ally"',
      'teamOf(p) === myTeam ? "ally"',
      "a health bar's side",
    ],
  ],
};
