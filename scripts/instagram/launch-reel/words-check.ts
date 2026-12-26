/**
 * Stops the Reel when a number or a name in its words is not the game's
 * (CLAUDE.md, "What goes out uses the latest information"): read from the
 * shared code of the checkout it runs in, which is the version on the App
 * Store (README.md here).
 */
import { CHARACTERS } from "../../../packages/shared/src/index";
import { RAID_BOSS_ORDER } from "../../../packages/shared/src/raid-roster";
import { SPIRE_BUILT_TOP } from "../../../packages/shared/src/spire";
import { spire } from "../../../apps/client/src/i18n/areas/spire/en";
import { LINES } from "./words";

export function assertWordsTrue() {
  const wrong = (
    [
      ["fighters", `${Object.keys(CHARACTERS).length} fighters`],
      ["raid", `${RAID_BOSS_ORDER.length} giant raid bosses`],
      ["spire", `${spire["spire.name"]}: ${SPIRE_BUILT_TOP} floors`],
    ] as const
  ).filter(([shot, truth]) => !LINES[shot].text.startsWith(truth));
  if (wrong.length)
    throw new Error(
      `launch-reel: ${wrong.map(([shot, truth]) => `the ${shot} line says "${LINES[shot].text}", the game "${truth}"`).join("; ")} (words.ts)`,
    );
}
