/**
 * The catalogue as Markdown, printed for docs/achievements-2-0.md between its
 * "table" marks: `npx tsx scripts/achievement-drafts/table.ts --write`.
 */
import { readFileSync, writeFileSync } from "node:fs";
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_MILESTONES,
} from "../../packages/shared/src/achievements/catalogue";
import { RANK_TIERS } from "../../packages/shared/src/accounts";
import type { TodaysGrant } from "../../packages/shared/src/achievements/types";
import { CARDS, GIFT_ITEMS, MILESTONE_TITLES, SECTIONS } from "./words";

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
    .replace(/\b1 matches\b/, "1 match")
    .replace(
      /\b1 (day|champion|week|chapter|Keeper|floor|time|kind)s\b/,
      "1 $1",
    );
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
    out.push(
      `### ${words.en} (${cards.length} cards, ${medals} medals)`,
      "",
      "| Card | Goal | Difficulty | Today | New coins |",
      "| --- | --- | --- | --- | ---: |",
    );
    for (const card of cards) {
      const [name, goal] = CARDS[card.id];
      card.steps.forEach((s, i) =>
        out.push(
          `| ${i ? "" : name.en} | ${one(goal.en.replace("{n}", n(s.at)).replace("{rank}", RANK_TIERS[s.at]?.name ?? ""))} | ${TIER[s.tier]} | ${today(s.today)} | ${s.coins ? n(s.coins) : "paid already"} |`,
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
    "| English | Tiếng Việt | Español | 简体中文 | 日本語 | 한국어 |",
    "| --- | --- | --- | --- | --- | --- |",
    ...Object.entries(MILESTONE_TITLES).map(
      ([en, t]) =>
        `| ${en} | ${t.vi} | ${t.es} | ${t["zh-Hans"]} | ${t.ja} | ${t.ko} |`,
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
