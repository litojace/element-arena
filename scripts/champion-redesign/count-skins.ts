// How many skins each redesigned champion has, by rarity.
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";

for (const id of ["terradon", "sunbara", "glacelle"]) {
  const mine = CHAMPION_SKINS.filter((s) => s.champion === id);
  const by: Record<string, string[]> = {};
  for (const s of mine) (by[s.rarity] ??= []).push(s.id.slice(id.length + 1));
  console.log(id, mine.length, JSON.stringify(by, null, 1));
}
