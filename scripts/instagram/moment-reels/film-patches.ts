/**
 * The films' own patches to the served client (../../app-store/preview/
 * battles.ts): how the fight is shown, never what happens in it.
 */
import type { Patches } from "../../app-store/preview/battles";
import type { GameWords, Reel } from "./reel";

/** In a duel nobody watching is in, both health bars are a rival's red. The one
 * the story is about gets a friend's color, as in a 2v2, so a stranger sees
 * whose side the story is on (dump.ts seats the onlooker on that side). */
const heroBar: Patches[string][number] = [
  'isTeams() && teamOf(p) === myTeam ? "ally"',
  'teamOf(p) === myTeam ? "ally"',
  "a health bar's side",
];

/** The winner cheers as in the game's own break, which a film shows as play
 * (after-end.ts says who won). */
const winnerCheers: Patches[string][number] = [
  "const victory = isTeams()",
  "const victory = state.cheers ? state.cheers === p.id : isTeams()",
  "who celebrates",
];

/** The game's own words, by what a Reel calls them in `without`. */
const WORDS = {
  combo: [
    'if (event.combo && (event.kind === "burst" || event.kind === "hit"))',
    "if (false)",
    "the combo words",
  ],
  "ultimate's name": [
    "showUltimateName(this, owner, skillName(ult), color);",
    "",
    "an ultimate's name",
  ],
  pound: [
    'if (event.kind === "burst" && event.step && event.step > 1)',
    "if (false)",
    "the pound's words",
  ],
} satisfies Record<GameWords, Patches[string][number]>;

export const filmPatches = ({
  without = [],
}: Pick<Reel, "without">): Patches => ({
  "battle/arena-scene.ts": [heroBar, winnerCheers],
  ...(without.length && {
    "battle/scene-events.ts": without.map((words) => WORDS[words]),
  }),
});
