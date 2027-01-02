/**
 * Writes the rows of what the achievements give into their migration, from the
 * catalogue: every title (packages/shared/src/achievements/titles.ts), and the
 * things to wear whose art is in the game (items.ts, `drawn`):
 *
 *   npx tsx scripts/achievements/gift-rows.mts
 *
 * Only until that migration has run in production; after that, a new row goes
 * in a new migration (docs/achievements-server.md, "The gifts' rows").
 */
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import {
  ACHIEVEMENT_ITEMS,
  type AchievementItem,
} from "../../packages/shared/src/achievements/items";
import {
  ACHIEVEMENT_TITLES,
  type AchievementTitle,
} from "../../packages/shared/src/achievements/titles";
import {
  TIER_COLORS,
  type CosmeticTier,
} from "../../packages/shared/src/cosmetic-tier";

export const MIGRATION =
  "supabase/migrations/20270102180000_achievements_2_0.sql";

const text = (words: string) => `'${words.replaceAll("'", "''")}'`;
const rarity = (tier: CosmeticTier) => (tier === "mythic" ? "mythical" : tier);

/** One insert, or nothing when there is no row to add. */
const insert = (into: string, rows: string[], onConflict: string) =>
  rows.length
    ? `insert into public.${into} values\n${rows.map((r) => `  (${r})`).join(",\n")}\non conflict ${onConflict};\n`
    : "";

export const titleRows = (titles: readonly AchievementTitle[]) =>
  insert(
    "arena_titles(name, description, color, active, tier)",
    titles.map(
      (t) =>
        `${text(t.name)}, ${text(`${t.goal}.`)}, '${TIER_COLORS[t.tier]}', true, '${t.tier}'`,
    ),
    "(name) do nothing",
  );

/** Never for sale: price 0 and not active, as the Spire's prizes are. */
export function itemRows(all: readonly AchievementItem[]) {
  const drawn = all.filter((i) => i.drawn);
  return (
    insert(
      "arena_shop_items(id, kind, slot, name, rarity, collection, price, active)",
      drawn
        .filter((i) => i.slot !== "pet-look")
        .map(
          (i) =>
            // A sticker pack isn't worn, so it has no slot.
            `'${i.id}', 'look', ${i.slot === "stickers" ? "null" : `'${i.slot}'`}, ${text(i.name)}, '${rarity(i.tier)}', null, 0, false`,
        ),
      "(id) do nothing",
    ) +
    insert(
      "arena_pet_skins(id, species, rarity, price, active)",
      drawn
        .filter((i) => i.slot === "pet-look")
        .map((i) => {
          if (!i.species)
            throw new Error(`The pet look ${i.id} has no species`);
          return `'${i.id}', '${i.species}', '${rarity(i.tier)}', 0, false`;
        }),
      "(id) do nothing",
    )
  );
}

function fill(sql: string, block: string, rows: string) {
  const between = new RegExp(
    `(-- ${block}:begin[^\\n]*\\n)[\\s\\S]*?(-- ${block}:end)`,
  );
  if (!between.test(sql))
    throw new Error(`${MIGRATION} has no ${block}:begin and ${block}:end`);
  return sql.replace(between, (_all, begin, end) => begin + rows + end);
}

/** The migration's text with the catalogue's rows in it. */
export const withGiftRows = (sql: string) =>
  fill(
    fill(sql, "titles", titleRows(ACHIEVEMENT_TITLES)),
    "items",
    itemRows(ACHIEVEMENT_ITEMS),
  );

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  writeFileSync(MIGRATION, withGiftRows(readFileSync(MIGRATION, "utf8")));
  const drawn = ACHIEVEMENT_ITEMS.filter((i) => i.drawn).length;
  console.log(
    `${ACHIEVEMENT_TITLES.length} titles, ${drawn} of ${ACHIEVEMENT_ITEMS.length} items`,
  );
}
