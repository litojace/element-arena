/** The Details table of a raid: what each raider did for the team. */
import type { Fighter, Snapshot } from "@arena/shared";
import { isRaider } from "../../../../../packages/shared/src/raid";
import { t } from "../../i18n";
import { featureLabel, raidRoles } from "../../raid-presentation";
import { rowOf } from "./table-row";
import type { EndTable } from "./view";

const NOTHING = { damage: 0, revives: 0, pillars: 0 };
const RAID_COLUMNS = ["damage", "revives", "pillars"] as const;
/** The damage a raid's whole team did. */
export const teamDamage = (s: Snapshot) =>
  Math.round(
    s.players
      .filter(isRaider)
      .reduce((n, p) => n + (s.raid!.contributions?.[p.id]?.damage ?? 0), 0),
  );
/**
 * A raid: you first, then the party as it joined. With a team, the best of
 * each column stands out and damage shows its share.
 */
export function raidTable(s: Snapshot, myId: string): EndTable {
  const raid = s.raid!,
    roles = raidRoles(raid.contributions ?? {}, raid.boss),
    raiders = s.players
      .filter(isRaider)
      .sort((a, b) => Number(b.id === myId) - Number(a.id === myId)),
    did = (p: Fighter) => raid.contributions?.[p.id] ?? NOTHING,
    team = raiders.length > 1,
    total = raiders.reduce((n, p) => n + did(p).damage, 0);
  // Compared as they are shown (damage is fractional), so ties stand out
  // together.
  const best = RAID_COLUMNS.map((column) =>
    Math.max(0, ...raiders.map((p) => Math.round(did(p)[column]))),
  );
  return {
    head: [
      { label: t("raid.score.damage"), title: t("raid.score.damageTitle") },
      { label: t("raid.score.revives"), title: t("raid.score.revives") },
      {
        label: featureLabel(raid.boss),
        title: t(`raid.feature.title.${raid.boss}`),
      },
    ],
    rows: raiders.map((p) => {
      const row = rowOf(p, myId);
      return {
        ...row,
        sub: [
          row.sub,
          p.out ? t("raid.score.left") : "",
          raid.standIns?.includes(p.id) ? t("raid.score.standIn") : "",
        ]
          .filter(Boolean)
          .join(" · "),
        tags: (roles[p.id] ?? []).map((role) => role.label),
        cells: RAID_COLUMNS.map((column, i) => {
          const value = Math.round(did(p)[column]);
          return {
            value,
            best: team && value > 0 && value === best[i],
            share:
              column === "damage" && team && total > 0
                ? Math.round((did(p).damage / total) * 100)
                : undefined,
          };
        }),
      };
    }),
    note: t(`raid.feature.note.${raid.boss}`),
  };
}
