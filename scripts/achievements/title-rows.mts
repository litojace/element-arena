/**
 * Writes the rows of every title the achievements give into their migration,
 * from the catalogue (packages/shared/src/achievements/titles.ts):
 *
 *   npx tsx scripts/achievements/title-rows.mts
 *
 * Only until that migration has run in production; after that, a new title
 * goes in a new migration.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import {
  ACHIEVEMENT_TITLES,
  type AchievementTitle,
} from "../../packages/shared/src/achievements/titles";
import { TIER_COLORS } from "../../packages/shared/src/cosmetic-tier";

export const MIGRATION =
  "supabase/migrations/20270102180000_achievements_2_0.sql";
const BLOCK = /(-- titles:begin[^\n]*\n)[\s\S]*?(-- titles:end)/;

const text = (words: string) => `'${words.replaceAll("'", "''")}'`;
const row = (t: AchievementTitle) =>
  `  (${text(t.name)}, ${text(`${t.goal}.`)}, '${TIER_COLORS[t.tier]}', true, '${t.tier}')`;

/** The migration's text with the rows `titles` make. */
export function withTitleRows(
  sql: string,
  titles: readonly AchievementTitle[] = ACHIEVEMENT_TITLES,
) {
  if (!BLOCK.test(sql))
    throw new Error(`${MIGRATION} has no titles:begin and titles:end lines`);
  const rows = `insert into public.arena_titles(name, description, color, active, tier) values
${titles.map(row).join(",\n")}
on conflict (name) do nothing;
`;
  return sql.replace(BLOCK, (_all, begin, end) => `${begin}${rows}${end}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  writeFileSync(MIGRATION, withTitleRows(readFileSync(MIGRATION, "utf8")));
  console.log(`${ACHIEVEMENT_TITLES.length} titles in ${MIGRATION}`);
}
