// How many skins the shop holds for each champion, by rarity, and in all.
//   npx tsx scripts/champion-redesign/count-skins.ts
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";

for (const id of Object.keys(CHARACTERS) as CharacterId[]) {
  const mine = CHAMPION_SKINS.filter((skin) => skin.champion === id);
  const by: Record<string, number> = {};
  for (const { rarity } of mine) by[rarity] = (by[rarity] ?? 0) + 1;
  console.log(id, mine.length, JSON.stringify(by));
}
console.log("all", CHAMPION_SKINS.length);
