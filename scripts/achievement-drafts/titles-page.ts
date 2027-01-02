import {
  ACHIEVEMENT_MILESTONES,
  ACHIEVEMENT_SECTION_GIFTS,
  ACHIEVEMENTS,
} from "../../packages/shared/src/achievements/catalogue";
import { COSMETIC_TIERS } from "../../packages/shared/src/cosmetic-tier";
import { RAID_REWARDS } from "../../packages/shared/src/raid";
import {
  TITLE_TIER_ROWS,
  type TitleSource,
  type TitleTierRow,
} from "../../packages/shared/src/title-tier";
import { menuIcon } from "../../apps/client/src/menu-icons";
import { bossName, rewardGoal } from "../../apps/client/src/raid-words";
import { rarityName } from "../../apps/client/src/ui/components";
import { titleTag } from "../../apps/client/src/title-tag";
import { cardWords, SECTIONS, type DraftLang } from "./words";

/**
 * Every title there is, sorted by tier or by where it comes from, each with
 * how to get it. What a player can no longer earn (the old ranks, the Farm)
 * shows only to those who hold it, so it isn't on the draft.
 */
export type TitleSort = "tier" | "kind";
type Line = Record<DraftLang, string>;
const l = (en: string, vi: string, es: string): Line => ({ en, vi, es });
/** The kinds, in the order they are shown, and whose sources they hold. */
const KINDS: readonly { name: Line; of: readonly TitleSource[] }[] = [
  {
    name: l("Medals", "Huy chương", "Medallas"),
    of: ["achievement", "supporter"],
  },
  {
    name: l("Ranks and levels", "Hạng và cấp", "Rango y nivel"),
    of: ["rank", "journey"],
  },
  { name: l("Raid bosses", "Boss raid", "Jefes de raid"), of: ["raid"] },
  { name: l("The Spire", "Tháp", "La Torre"), of: ["spire"] },
  { name: l("Story", "Cốt truyện", "Historia"), of: ["story"] },
  { name: l("Plaza", "Plaza", "Plaza"), of: ["plaza"] },
  { name: l("With friends", "Cùng bạn bè", "Con amigos"), of: ["party"] },
];
const SHOWN = TITLE_TIER_ROWS.filter((r) =>
  KINDS.some((k) => k.of.includes(r.source)),
);
/** A made-up player's titles. */
const HELD = new Set([
  "First Victory",
  "Rising Spark",
  "Sprout",
  "Spark",
  "Seasoned Brawler",
  "Flawless",
  "Cragbreaker",
  "Echo Breaker",
  "First Nibble",
  "Shelf Starter",
  "Medal Magnet",
  "Running Out of Shelf",
  "Lone Mountain",
]);
const SHAPES: [RegExp, Line][] = [
  [
    /^Spire floor (\d+)$/,
    l("Spire floor {n}", "Lên tầng {n} của Tháp", "Piso {n} de la Torre"),
  ],
  [/^Player level (\d+)$/, l("Player level {n}", "Lên cấp {n}", "Nivel {n}")],
  [
    /^Rank road: (\d+) rating$/,
    l("{n} rating", "{n} điểm hạng", "{n} de rango"),
  ],
];
/** What hides what it is for: a story title may not tell the story. */
const HIDDEN = l(
  "Waits in Story mode",
  "Chờ bạn trong Cốt truyện",
  "Te espera en la Historia",
);
const fill = (s: string, n: number | string) =>
  s.replace("{n}", typeof n === "number" ? n.toLocaleString("en-US") : n);

/** How to get a title, from the thing that gives it. */
function howTo(row: TitleTierRow, lang: DraftLang): string {
  const raid = RAID_REWARDS.find(
    (r) => r.slot === "title" && r.name === row.name,
  );
  if (raid)
    return `${raid.boss ? `${bossName(raid.boss)}: ` : ""}${rewardGoal(raid)}`;
  if (row.source === "story") return HIDDEN[lang];
  for (const [shape, words] of SHAPES) {
    const m = shape.exec(row.goal);
    if (m) return fill(words[lang], m[1]);
  }
  for (const card of ACHIEVEMENTS)
    for (const step of card.steps)
      if (
        [...(step.today?.titles ?? []), ...(step.gift?.titles ?? [])].includes(
          row.name,
        )
      )
        return fill(cardWords(card, lang)[1], step.at);
  const milestone = ACHIEVEMENT_MILESTONES.find((m) => m.title === row.name);
  if (milestone)
    return fill(
      l("{n} medals", "{n} huy chương", "{n} medallas")[lang],
      milestone.medals,
    );
  const section = ACHIEVEMENT_SECTION_GIFTS.find((g) =>
    g.titles?.includes(row.name),
  );
  if (section)
    return l("Finish {n}", "Xong khu {n}", "Completa {n}")[lang].replace(
      "{n}",
      SECTIONS[section.section][lang],
    );
  return OTHERS[row.name]?.[lang] ?? row.goal;
}
const OTHERS: Record<string, Line> = {
  Sprout: l(
    "Play a ranked match",
    "Đấu một trận xếp hạng",
    "Juega una clasificatoria",
  ),
  Founder: l("The Founder pack", "Gói Nhà Sáng Lập", "El pack de Fundador"),
  "Rule Bender": l(
    "4 weekly Spire challenges",
    "4 thử thách tuần ở Tháp",
    "4 retos semanales de la Torre",
  ),
};
/** Titles whose goal still reads in English, for the log. */
export const untold = (lang: DraftLang) =>
  SHOWN.filter((r) => howTo(r, lang) === r.goal).map((r) => r.name);

const tile = (r: TitleTierRow, lang: DraftLang) => {
  const held = HELD.has(r.name);
  return `<li data-held="${held}" style="--r:var(--r-${r.tier})">${titleTag(r.name, null, { still: true, scene: true, wrap: true })}<small>${howTo(r, lang)}</small>${held ? `<span class="ac-check">${menuIcon("check")}</span>` : ""}</li>`;
};
export function titlesPage(sort: TitleSort, lang: DraftLang) {
  const rank = (r: TitleTierRow) => COSMETIC_TIERS.indexOf(r.tier),
    groups =
      sort === "tier"
        ? [...COSMETIC_TIERS].reverse().map((t) => ({
            name: rarityName(t),
            color: `var(--r-${t})`,
            rows: SHOWN.filter((r) => r.tier === t),
          }))
        : KINDS.map((k) => ({
            name: k.name[lang],
            color: "var(--paper)",
            rows: SHOWN.filter((r) => k.of.includes(r.source)).sort(
              (a, b) => rank(b) - rank(a),
            ),
          }));
  return groups
    .map(
      (g) =>
        `<section class="ac-titles"><h3 style="color:${g.color}">${g.name}<small class="ui-num">${g.rows.filter((r) => HELD.has(r.name)).length}/${g.rows.length}</small></h3><ul>${g.rows.map((r) => tile(r, lang)).join("")}</ul></section>`,
    )
    .join("");
}
export const TITLES_HELD = `${HELD.size}/${SHOWN.length}`;
