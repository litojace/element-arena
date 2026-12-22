/** Each effect's label for sheet.py: its name, tier, price or how it is
 * earned (from the game's own data). Prints JSON. */
import { CHARACTERS, ULT_SLOT } from "../../packages/shared/src/index";
import { cosmeticTier } from "../../packages/shared/src/cosmetic-tier";
import { REWARD_ITEMS, itemLevel } from "../../packages/shared/src/journey";
import { RAID_REWARDS } from "../../packages/shared/src/raid";
import {
  RAID_BOSSES,
  type RaidBossId,
} from "../../packages/shared/src/raid-roster";
import { CHAMPION_SKINS, LOOK_ITEMS } from "../../packages/shared/src/shop";

const labels: Record<string, [string, string]> = {};
for (const i of LOOK_ITEMS)
  labels[i.id] = [
    i.name,
    `${i.id} · ${cosmeticTier(i.id)} · ${i.price} coins · “${i.description}”`,
  ];
for (const i of RAID_REWARDS)
  labels[i.id] = [
    i.name,
    `${i.id} · ${cosmeticTier(i.id)} · ${RAID_BOSSES[i.boss as RaidBossId]?.name ?? "Raids"}: ${i.goal} · “${i.description}”`,
  ];
for (const i of REWARD_ITEMS) {
  const level = itemLevel(i.id);
  labels[i.id] = [
    i.name,
    `${i.id} · ${cosmeticTier(i.id)} · ${level ? `Level ${level}` : "season or story reward"} · “${i.description}”`,
  ];
}
for (const s of CHAMPION_SKINS)
  labels[s.id] = [s.name, `${s.id} · ${s.rarity} skin`];
for (const [id, c] of Object.entries(CHARACTERS)) {
  const u = c.skills[ULT_SLOT];
  labels[id] = [u.name, `${c.name} · ${c.element} · “${u.description}”`];
}
console.log(JSON.stringify(labels, null, 1));
