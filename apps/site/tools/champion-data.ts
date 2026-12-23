// What the website shows about each champion, read from the game's shared
// rules (packages/shared). Used by gen-data.ts to write data/champions.json,
// and by tests/unit/site.test.ts to check that file is current.
import {
  CHARACTERS,
  ULT_SLOT,
  type Ability,
} from "../../../packages/shared/src/index";
import {
  CHAMPION_SKINS,
  type ChampionSkin,
} from "../../../packages/shared/src/shop";
import { attackRange, basicDps } from "../../client/src/screens/fighter-facts";
import { MESSAGES } from "../../client/src/i18n/all";
import { skillSlug } from "./skill-icons";

/** Roster order on the site: two per element, in the game's element order. */
export const SITE_ORDER = [
  "voltkit",
  "coilemur",
  "cindrake",
  "pyranda",
  "tidefin",
  "glacelle",
  "auralynx",
  "halcyra",
  "lumoth",
  "sunbara",
  "mystowl",
  "astrabun",
  "terradon",
  "wombolder",
  "duskveil",
  "shadopus",
  "pangrove",
  "mossloth",
] as const;

/** How many skins each champion's panel shows (the rarest first). */
export const FEATURED_SKINS = 4;
const RARITY_RANK = { mythical: 0, legendary: 1, epic: 2, rare: 3, common: 4 };

const PASSIVES = {
  plates: "Armor plates",
  moss: "Moss garden",
} as const;

/** The game's line for each range ("Ranged", "Close"). site-i18n.ts looks the
 *  translation up by this key: by its English, "Close" is a × button's word. */
export const RANGE_LINE = {
  long: "fighters.range.long",
  close: "fighters.range.close",
} as const;

const move = (a: Ability) => ({
  name: a.name,
  /** Its icon, img/skills/<icon>.svg (the game's own, skill-icons.ts). */
  icon: skillSlug(a.name),
  description: a.description,
  kind: a.kind,
  damage: a.damage,
  ...(a.cooldown ? { cooldown: a.cooldown } : {}),
  ...(a.interval ? { interval: a.interval } : {}),
  ...(a.status ? { status: a.status } : {}),
});

const featured = (id: string) =>
  CHAMPION_SKINS.filter((s: ChampionSkin) => s.champion === id)
    .map((s, i) => ({ s, i }))
    .sort(
      (a, b) => RARITY_RANK[a.s.rarity] - RARITY_RANK[b.s.rarity] || a.i - b.i,
    )
    .slice(0, FEATURED_SKINS)
    .map(({ s }) => ({ id: s.id, name: s.name, rarity: s.rarity }));

export function siteChampions() {
  return SITE_ORDER.map((id) => {
    const c = CHARACTERS[id];
    return {
      id: c.id,
      name: c.name,
      element: c.element,
      /** The element's key, never translated: site.css's --el-<key> colour
       *  (site-i18n.ts translates `element`, the word shown). */
      elementId: c.element.toLowerCase(),
      role: c.role,
      description: c.description,
      color: `#${c.color.toString(16).padStart(6, "0")}`,
      health: c.health,
      speed: c.speed,
      /** The game's "Basic DPS" (its fighter screen's third stat). */
      dps: basicDps(id),
      /** Long or close, never translated, and the game's word for it. */
      rangeId: attackRange(id),
      range: MESSAGES.en[RANGE_LINE[attackRange(id)]],
      ...(c.passive ? { passive: PASSIVES[c.passive] } : {}),
      basic: move(c.basic),
      skills: c.skills.slice(0, ULT_SLOT).map(move),
      ultimate: move(c.skills[ULT_SLOT]),
      skins: featured(c.id),
      skinCount: CHAMPION_SKINS.filter((s) => s.champion === c.id).length,
    };
  });
}
export type SiteChampion = ReturnType<typeof siteChampions>[number];
