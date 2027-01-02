/** The raid bosses that opened, by either door, since this browser last
 *  told the player (news.ts), for the "Unlocked" sheet (lobby/openings.ts). */
import { accountsUI } from "../app/app-state";
import { t } from "../i18n";
import type { OpeningSource } from "../lobby/openings";
import { RAID_PORTRAIT } from "../raid-splash-art";
import { bossName } from "../raid-words";
import { bossesDue, loadToldBosses, saveToldBosses } from "./news";

export const bossOpenings: OpeningSource = {
  due(account) {
    const open = accountsUI?.openBosses;
    // (Still loading: nothing to say, and nothing to remember.)
    if (!open) return { openings: [], told: () => {} };
    const told = loadToldBosses(account);
    const due = bossesDue(told, open);
    return {
      openings: due.show.map((boss) => ({
        id: `boss:${boss}`,
        icon: "bestiary",
        picture: RAID_PORTRAIT[boss],
        name: bossName(boss),
        text: t("lobby.unlock.boss.text"),
        badge: t("hub.room.mode.raid"),
        kicker: t("hub.room.mode.raid"),
        go: () => void accountsUI.showRaids(boss),
      })),
      told: () => {
        if (!told || due.show.length) saveToldBosses(account, due.told);
      },
    };
  },
};
