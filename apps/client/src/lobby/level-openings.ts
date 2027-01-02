/** What the player's level has opened since they last looked
 *  (feature-unlocks.ts), for the "Unlocked" sheet (openings.ts). */
import {
  loadSeenLevel,
  saveSeenLevel,
  unlockName,
  unlocksDue,
  unlockText,
} from "../feature-unlocks";
import { t } from "../i18n";
import { levelNow, openFeature } from "./hub";
import type { OpeningSource } from "./openings";

export const levelOpenings: OpeningSource = {
  due(account) {
    const level = levelNow();
    // (Still loading: nothing to say, and nothing to remember.)
    if (level === undefined) return { openings: [], told: () => {} };
    const seen = loadSeenLevel(account);
    const due = unlocksDue(seen, level);
    return {
      openings: due.show
        .filter((u) => !u.ownFilm)
        .map((u) => ({
          id: u.id,
          icon: u.icon,
          name: unlockName(u),
          text: unlockText(u),
          badge: t("lobby.unlock.badge", { level: u.level }),
          go: () => openFeature(u.id),
        })),
      told: () => {
        if (seen !== due.seen) saveSeenLevel(account, due.seen);
      },
    };
  },
};
