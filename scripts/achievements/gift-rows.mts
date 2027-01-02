/**
 * Writes the rows of what the achievements give into a migration, from the
 * catalogue: every title (packages/shared/src/achievements/titles.ts), and the
 * things to wear whose art is in the game (items.ts, `drawn`).
 *
 *   npx tsx scripts/achievements/gift-rows.mts
 *     into the achievements' own migration, until it is merged;
 *   npx tsx scripts/achievements/gift-rows.mts supabase/migrations/<new>.sql
 *     after that: what no migration adds yet, in a new one.
 *
 * docs/achievements-server.md, "The gifts' rows".
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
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

const FOLDER = "supabase/migrations";
export const MIGRATION = `${FOLDER}/20270102180000_achievements_2_0.sql`;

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

/** A migration's text holds the row of this title or item. */
const adds = (sql: string, key: string) => sql.includes(`\n  (${text(key)}, `);

/** The text of every migration after the achievements' own. */
export const laterMigrations = () =>
  readdirSync(FOLDER)
    .map((file) => `${FOLDER}/${file}`)
    .filter((file) => file > MIGRATION)
    .map((file) => readFileSync(file, "utf8"));

export interface Gifts {
  titles: readonly AchievementTitle[];
  items: readonly AchievementItem[];
}
const CATALOGUE: Gifts = {
  titles: ACHIEVEMENT_TITLES,
  items: ACHIEVEMENT_ITEMS,
};

/** What none of these migrations adds; an item only once it is drawn. */
export const missingFrom = (sqls: string[], gifts = CATALOGUE): Gifts => {
  const missing = (key: string) => !sqls.some((sql) => adds(sql, key));
  return {
    titles: gifts.titles.filter((t) => missing(t.name)),
    items: gifts.items.filter((i) => i.drawn && missing(i.id)),
  };
};

/** The own migration's text with every row that no later one adds. */
export function withGiftRows(sql: string, later: string[]) {
  const { titles, items } = missingFrom(later);
  return fill(fill(sql, "titles", titleRows(titles)), "items", itemRows(items));
}

/** A new migration: the rows, then each item to everyone who is owed it. */
export const giftMigration = ({ titles, items }: Gifts) =>
  `-- Achievements: gifts added since (written by scripts/achievements/gift-rows.mts)
${titleRows(titles)}${itemRows(items)}${items
    .map((i) => `select public.arena_achievement_open_item(${text(i.id)});\n`)
    .join("")}`;

function run(target: string | undefined) {
  const own = readFileSync(MIGRATION, "utf8");
  const later = laterMigrations();
  if (!target) {
    writeFileSync(MIGRATION, withGiftRows(own, later));
    return `${MIGRATION}: written`;
  }
  const gifts = missingFrom([own, ...later]);
  if (!gifts.titles.length && !gifts.items.length)
    return "Nothing to add: every title and drawn item has its row";
  // "wx": never over a migration that is there.
  writeFileSync(target, giftMigration(gifts), { flag: "wx" });
  return `${target}: ${gifts.titles.length} titles, ${gifts.items.length} items`;
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href)
  console.log(run(process.argv[2]));
