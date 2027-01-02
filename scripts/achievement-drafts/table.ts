/**
 * The catalogue as Markdown, printed for docs/achievements-2-0.md between its
 * "table" marks: `npx tsx scripts/achievement-drafts/table.ts --write`.
 */
import { readFileSync, writeFileSync } from "node:fs";
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_MILESTONES,
  ACHIEVEMENT_SECTION_GIFTS,
} from "../../packages/shared/src/achievements/catalogue";
import { ACHIEVEMENT_TITLES } from "../../packages/shared/src/achievements/titles";
import { RANK_TIERS } from "../../packages/shared/src/accounts";
import type { TodaysGrant } from "../../packages/shared/src/achievements/types";
import vi from "../../apps/client/src/i18n/areas/shop/vi";
import es from "../../apps/client/src/i18n/areas/shop/es";
import ja from "../../apps/client/src/i18n/areas/shop/ja";
import ko from "../../apps/client/src/i18n/areas/shop/ko";
import zh from "../../apps/client/src/i18n/areas/shop/zh-Hans";
import { titleKey } from "../../apps/client/src/cosmetic-names";
import { cardWords, GIFT_ITEMS, SECTIONS } from "./words";

const LANGUAGES: Record<string, string>[] = [vi, es, zh, ja, ko];
const DOC = "docs/achievements-2-0.md";
const TIER = {
  common: "Common",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
  mythic: "Mythical",
};
const MANY = 2;
/** "1 days" reads as one day. */
const one = (goal: string) =>
  goal
    .replace(/\b1 (different )?bosses'/, "1 boss's")
    .replace(/\b1 (different )?bosses\b/, "1 boss")
    .replace(/\b1 (Roulette )?matches\b/, "1 $1match")
    .replace(
      /\b1 (ranked |weekly |side |different )?(day|champion|week|chapter|Keeper|floor|time|kind|season|challenge|stage|newcomer|free-for-all)s\b/,
      "1 $1$2",
    )
    .replace("1 different newcomer", "1 newcomer")
    .replace("1 champions' friendship", "1 champion's friendship");
const n = (x: number) => x.toLocaleString("en-US");
/** A few names in full; more as a count and where they are listed. */
function named(names: readonly string[], one: string, many: string) {
  if (!names.length) return [];
  return names.length <= MANY
    ? [`${one} ${names.join(", ")}`]
    : [`${names.length} ${many}, each for its own deed`];
}
function today(g: TodaysGrant | undefined) {
  if (!g) return "nothing";
  return (
    [
      ...(g.coins ? [`${n(g.coins)} coins`] : []),
      ...named(g.titles ?? [], "title", "titles"),
      ...named(g.items ?? [], "item", "items"),
    ].join(" + ") || "nothing"
  );
}
function table() {
  const out: string[] = [];
  for (const [id, words] of Object.entries(SECTIONS)) {
    const cards = ACHIEVEMENTS.filter((c) => c.section === id);
    const medals = cards.reduce((sum, c) => sum + c.steps.length, 0);
    const coins = cards
      .flatMap((c) => c.steps)
      .reduce((a, x) => a + x.coins, 0);
    out.push(
      `### ${words.en} (${cards.length} cards, ${medals} medals, ${n(coins)} coins)`,
      "",
      "| Card | Goal | Difficulty | Today | New title | New coins |",
      "| --- | --- | --- | --- | --- | ---: |",
    );
    for (const card of cards) {
      const [name, goal] = cardWords(card, "en");
      card.steps.forEach((s, i) =>
        out.push(
          `| ${i ? "" : name} | ${one(goal.replace("{n}", n(s.at)).replace("{rank}", RANK_TIERS[s.at]?.name ?? ""))} | ${TIER[s.tier]} | ${today(s.today)} | ${s.gift?.titles?.join(" and ") ?? ""} | ${s.coins ? n(s.coins) : "paid already"} |`,
        ),
      );
    }
    out.push("");
  }
  out.push(
    "### Milestones",
    "",
    "| Medals | Tier | Title | Coins | To wear (new) |",
    "| ---: | --- | --- | ---: | --- |",
    ...ACHIEVEMENT_MILESTONES.map(
      (m) =>
        `| ${m.medals} | ${TIER[m.tier]} | ${m.title} | ${n(m.coins)} | ${m.item ? GIFT_ITEMS[m.item.id].en : "none"}${m.needs ? "; also needs the Spire's summit and all 7 bosses solo" : ""} |`,
    ),
    "",
    "### A section finished",
    "",
    "| Section | Tier | Title | To wear (new) |",
    "| --- | --- | --- | --- |",
    ...ACHIEVEMENT_SECTION_GIFTS.map(
      (g) =>
        `| ${SECTIONS[g.section].en} | ${TIER[g.tier]} | ${g.titles?.join(", ")} | ${g.items?.map((i) => GIFT_ITEMS[i].en).join(", ")} |`,
    ),
    "",
    "### Each new title, its tier and what it asks",
    "",
    "| Title | Tier | Given for |",
    "| --- | --- | --- |",
    ...ACHIEVEMENT_TITLES.map(
      (t) => `| ${t.name} | ${TIER[t.tier]} | ${t.goal} |`,
    ),
    "",
    "### The new titles in six languages",
    "",
    "| English | Tier | Tiếng Việt | Español | 简体中文 | 日本語 | 한국어 |",
    "| --- | --- | --- | --- | --- | --- | --- |",
    ...ACHIEVEMENT_TITLES.map(
      (t) =>
        `| ${t.name} | ${TIER[t.tier]} | ${LANGUAGES.map((l) => l[titleKey(t.name)]).join(" | ")} |`,
    ),
  );
  return out.join("\n");
}
const made = table();
if (process.argv.includes("--write")) {
  const doc = readFileSync(DOC, "utf8");
  const [from, to] = ["<!-- table -->", "<!-- /table -->"];
  const a = doc.indexOf(from),
    b = doc.indexOf(to);
  if (a < 0 || b < a) throw Error(`${DOC} has no table marks`);
  writeFileSync(
    DOC,
    `${doc.slice(0, a + from.length)}\n\n${made}\n\n${doc.slice(b)}`,
  );
} else console.log(made);
