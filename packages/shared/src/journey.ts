import { FOUNDER_PACK } from "./founder-pack.js";
import type { RaidSlot } from "./raid.js";

export const MAX_PLAYER_LEVEL = 100;
/**
 * XP needed to go from `level` to the next one (0 at the cap).
 * Lv 1–49 keep the original curve, 100 + 25·(L−1). Lv 50–69 climb to about
 * 9,000 XP a level; from Lv 70 each level adds 75 more, so the top levels take
 * a regular player about a week each. Migration 035 stores the same steps.
 */
export function xpToNextLevel(level: number) {
  const l = Math.floor(level);
  if (!(l >= 1) || l >= MAX_PLAYER_LEVEL) return 0;
  if (l < 50) return 100 + 25 * (l - 1);
  if (l < 70)
    return Math.round((1300 + 7700 * ((l - 49) / 21) ** 1.3) / 50) * 50;
  return 9000 + 75 * (l - 69);
}
/** LEVEL_THRESHOLDS[L] is the total XP needed to enter level L (index 0 unused). */
const LEVEL_THRESHOLDS = Array.from({ length: MAX_PLAYER_LEVEL }).reduce<
  number[]
>(
  (all, _, i) => {
    if (i > 0) all.push(all[i] + xpToNextLevel(i));
    return all;
  },
  [0, 0],
);
/** Total XP needed to enter a level. XP never changes combat stats. */
export function levelThreshold(level: number) {
  const l = Number.isNaN(level) ? 1 : Math.floor(level);
  return LEVEL_THRESHOLDS[Math.max(1, Math.min(MAX_PLAYER_LEVEL, l))];
}
/** Coins for reaching a level: 30 up to Lv 49, then 100 for every level from Lv 50. */
export function levelCoins(level: number) {
  return level < 50 ? 30 : 100;
}
/**
 * Coins for every level-up from `from` (exclusive) to `to` (inclusive), with
 * the milestones' one-time coins (Lv 25, Lv 70: arena_add_xp pays both).
 */
export function levelUpCoins(from: number, to: number) {
  let coins = 0;
  for (let l = Math.max(1, from) + 1; l <= Math.min(MAX_PLAYER_LEVEL, to); l++)
    coins += levelCoins(l);
  for (const m of LEVEL_MILESTONES)
    if (m.level > from && m.level <= to) coins += milestoneCoins(m);
  return coins;
}
/** Daily Spark: the first 500 XP each Pacific day count double. */
export const DAILY_SPARK_XP = 500;
export interface SeasonRules {
  tiers: number;
  tierXp: number;
  /** The tiers that give the season's frame, aura, entrance and finale, in that order. */
  itemTiers: readonly [number, number, number, number];
}
/** Seasons up to November 2026: 20 tiers of 400 XP. */
export const LEGACY_SEASON_RULES: SeasonRules = {
  tiers: 20,
  tierXp: 400,
  itemTiers: [5, 10, 15, 20],
};
/**
 * Seasons from the month after migration 035 runs: 30 tiers of 800 XP
 * (1,200 until migration 20261121200000; docs/economy-review.md §2.3).
 */
export const SEASON_RULES: SeasonRules = {
  tiers: 30,
  tierXp: 800,
  itemTiers: [5, 12, 20, 30],
};
export const SEASON_TIER_COINS = 50;
/**
 * The rules of the season the server reported. A database without migration
 * 035 sends none, and still runs the 20 × 400 season.
 */
export function seasonRules(season?: Partial<Journey["season"]>): SeasonRules {
  const tiers = season?.tiers,
    tierXp = season?.tierXp,
    items = season?.itemTiers;
  if (
    !Number.isInteger(tiers) ||
    !Number.isInteger(tierXp) ||
    !Array.isArray(items) ||
    items.length !== 4
  )
    return LEGACY_SEASON_RULES;
  return {
    tiers: tiers!,
    tierXp: tierXp!,
    itemTiers: items as unknown as SeasonRules["itemTiers"],
  };
}
export function playerLevel(xp: number) {
  const total = Number.isFinite(xp) ? Math.max(0, Math.floor(xp)) : 0;
  let level = 1;
  while (level < MAX_PLAYER_LEVEL && total >= levelThreshold(level + 1))
    level++;
  const floor = levelThreshold(level),
    ceiling = levelThreshold(level + 1);
  return {
    level,
    total,
    into: total - floor,
    needed: level === MAX_PLAYER_LEVEL ? 0 : ceiling - floor,
    percent:
      level === MAX_PLAYER_LEVEL
        ? 100
        : ((total - floor) / (ceiling - floor)) * 100,
  };
}
/**
 * Each season's look: `color` and `accent` for its pieces, `dark` for its
 * backdrops and ink, and `entrance` and `entranceCore` for its entrance's
 * first colour and the hot core of its stars, which must read on light
 * courts as well.
 */
export const SEASON_THEMES = {
  aurora: {
    name: "Aurora Trails",
    color: "#9ff3d8",
    accent: "#b6a0ff",
    dark: "#25364d",
    entrance: "#9ff3d8",
    entranceCore: "#f2fff9",
    auraText:
      "Two little stars sled around you on a snowy trail between the pines",
    entranceText: "Stars roll down snowy trails and stop at your feet",
    victoryText: "Stars turn into a fox with a northern-lights tail",
  },
  ember: {
    name: "Ember Festival",
    color: "#ffb980",
    accent: "#ffe39d",
    dark: "#422a38",
    // Deeper and hotter than its peach, with a yellow core: the entrance's
    // stars and ring must read as fire on a light wooden court too (the
    // peach, then a plain orange, melted into the wood).
    entrance: "#ff6a1f",
    entranceCore: "#ffd23f",
    auraText:
      "A paper festival dragon sleeps curled up around you, all warm inside",
    entranceText: "Falling stars feed a festival bonfire behind you",
    victoryText: "A firebird rises from the coals and spreads its wings",
  },
  tide: {
    name: "Tidal Voyage",
    color: "#86deff",
    accent: "#b9f5e9",
    dark: "#20354d",
    entrance: "#86deff",
    entranceCore: "#f0fbff",
    auraText:
      "You stand on an old sea chart while a tiny ship sails around you",
    entranceText: "A wave lifts a paper boat up behind you",
    victoryText: "A whale made of stars leaps right behind you",
  },
  astral: {
    name: "Astral Carnival",
    color: "#d2b0ff",
    accent: "#ffb5da",
    dark: "#302a50",
    entrance: "#d2b0ff",
    entranceCore: "#fff3fd",
    auraText: "Your own carousel: three ponies ride up and down around you",
    entranceText: "A popcorn cart pops you a whole tub of stars",
    victoryText: "A Ferris wheel lights up beside you, star by star",
  },
} as const;
export type SeasonTheme = keyof typeof SEASON_THEMES;
export function seasonTheme(season: string): SeasonTheme {
  const [year, month] = season.split("-").map(Number);
  return (
    (Object.keys(SEASON_THEMES) as SeasonTheme[])[
      (((year * 12 + month - 1) % 4) + 4) % 4
    ] ?? "aurora"
  );
}
export interface JourneyItem {
  id: string;
  name: string;
  slot: RaidSlot;
  description: string;
  color: string;
  accent: string;
}
const rewardItem = (
  id: string,
  name: string,
  slot: RaidSlot,
  description: string,
  color = "#9ff3d8",
  accent = "#ffd991",
): JourneyItem => ({ id, name, slot, description, color, accent });
export const LEVEL_ITEMS: JourneyItem[] = [
  rewardItem(
    "wayfarer-frame",
    "Wayfarer frame",
    "frame",
    "A compass crest framed in mint and gold",
  ),
  rewardItem(
    "comet-arrival",
    "Comet arrival",
    "entrance",
    "A falling comet breaks into a trail of golden stars",
  ),
  rewardItem(
    "trailblazer-aura",
    "Trailblazer aura",
    "aura",
    "A little trail loops around you, with pawprints and flags on a rope",
  ),
  rewardItem(
    "meteor-finale",
    "Meteor finale",
    "victory",
    "Three falling stars hit the floor and shoot up sparks",
  ),
  rewardItem(
    "champion-laurel",
    "Champion laurel",
    "frame",
    "Golden laurels around a royal blue crest",
    "#ffd991",
    "#8cbaff",
  ),
  rewardItem(
    "astral-aura",
    "Astral aura",
    "aura",
    "Two brass hoops cross around you, a star riding each, over a turning dial",
    "#d2b0ff",
    "#ffb5da",
  ),
  // Lv 55–100: the endgame rewards. Mythical tier (cosmetic-tier.ts), each
  // with its own art rather than the shared journey ring and falling stars.
  rewardItem(
    "prism-frame",
    "Prism frame",
    "frame",
    "A faceted crystal ring that splits starlight into a rainbow",
    "#b9f6ff",
    "#ffd991",
  ),
  rewardItem(
    "nova-entrance",
    "Nova entrance",
    "entrance",
    "A star gathers into a point of light, then bursts into a nova",
    "#ffe7a3",
    "#b6a0ff",
  ),
  rewardItem(
    "solar-aura",
    "Solar aura",
    "aura",
    "A great golden sun turns under your feet while three baby suns ride around it",
    "#ffc85a",
    "#ff8a4c",
  ),
  rewardItem(
    "eclipse-finale",
    "Eclipse finale",
    "victory",
    "A dark moon crosses the sun and its corona flares into a diamond ring",
    "#ffd27a",
    "#b6a0ff",
  ),
  rewardItem(
    "prismatic-laurel",
    "Prismatic laurel",
    "frame",
    "Crystal laurels in every color around a golden crest",
    "#ffd991",
    "#b9f6ff",
  ),
  rewardItem(
    "element-master-frame",
    "Element Master frame",
    "frame",
    "A prismatic crown set with element gems",
    "#fff1c4",
    "#b6a0ff",
  ),
];
export const SEASON_ITEMS: JourneyItem[] = (
  Object.entries(SEASON_THEMES) as [
    SeasonTheme,
    (typeof SEASON_THEMES)[SeasonTheme],
  ][]
).flatMap(([theme, p]) => [
  rewardItem(
    `season-${theme}-frame`,
    `${p.name} frame`,
    "frame",
    "An illuminated crest in this season’s colors",
    p.color,
    p.accent,
  ),
  rewardItem(
    `season-${theme}-aura`,
    `${p.name} aura`,
    "aura",
    p.auraText,
    p.color,
    p.accent,
  ),
  rewardItem(
    `season-${theme}-entrance`,
    `${p.name} entrance`,
    "entrance",
    p.entranceText,
    p.entrance,
    p.accent,
  ),
  rewardItem(
    `season-${theme}-victory`,
    `${p.name} finale`,
    "victory",
    p.victoryText,
    p.color,
    p.accent,
  ),
]);
export const JOURNEY_ITEMS = [...LEVEL_ITEMS, ...SEASON_ITEMS];
/**
 * Reward frames for owning every skin of a champion-skin collection: never
 * sold, granted by arena_collection_bonus (migrations 071 and 072). They share the
 * reward items' lookup with the Journey's.
 */
export const COLLECTION_FRAMES = [
  {
    ...rewardItem(
      "void-frame",
      "Void Knight frame",
      "frame",
      "Black steel, violet runes and crossed swords: collect every Void Knight",
      "#b48cff",
      "#efe6ff",
    ),
    collection: "void" as const,
  },
  {
    ...rewardItem(
      "cyber-frame",
      "Cyber Mecha frame",
      "frame",
      "Chrome plates, neon circuits and a V-fin: collect every Cyber Mecha",
      "#3ff0ff",
      "#dfe6f0",
    ),
    collection: "cyber" as const,
  },
  {
    ...rewardItem(
      "arcade-frame",
      "Arcade frame",
      "frame",
      "Neon tubes, a synthwave grid and a joystick: collect all eight Arcade skins",
      "#ff4fd8",
      "#2ff3ff",
    ),
    collection: "arcade" as const,
  },
];
/**
 * The Weekend Cup's frame (docs/weekend-cup.md): only a weekend's winner
 * gets it, once (winning again adds nothing). Never sold: a reward-only row
 * of arena_shop_items (price 0, inactive), granted by arena_cup_settle
 * (migration 20261205130000). Legendary (cosmetic-tier.ts).
 */
export const CUP_FRAME = rewardItem(
  "weekend-cup-frame",
  "Weekend Cup frame",
  "frame",
  "Gold laurels, a red ribbon and the Cup on top: win a Weekend Cup",
  "#ffc83d",
  "#e0303a",
);
/**
 * The Founder pack's frame and aura (FOUNDER_PACK, docs/founder/): never
 * sold for coins, granted with the pack. Indigo and platinum, the Founder
 * colours (--founder in the client's tokens). Legendary (cosmetic-tier.ts).
 */
export const FOUNDER_ITEMS = [
  rewardItem(
    FOUNDER_PACK.frameId,
    "Founder frame",
    "frame",
    "Midnight indigo and platinum, a keystone gem holding a heart. You helped build this game, and it shows",
    "#8c9bff",
    "#eef2fb",
  ),
  rewardItem(
    FOUNDER_PACK.auraId,
    "Founder aura",
    "aura",
    "Eight small gems circle you like a turning crown, keystones holding a heart and platinum brilliants. Main character energy, earned by having our back",
    "#8c9bff",
    "#eef2fb",
  ),
];
/**
 * Story mode's own prizes (docs/story-rewards.md): never sold, paid once by
 * a chapter's star chests (packages/shared/src/story/chapters/). Reward-only
 * rows of arena_shop_items (price 0, inactive), as the Cup's frame is.
 *
 * Each chapter's frame comes with its 12-star chest (Epic): the place's own
 * stuff, in its Keeper's colour (scripts/story-frames/ draws them).
 */
const storyFrame = (
  id: string,
  name: string,
  text: string,
  keeper: string,
  accent: string,
) =>
  rewardItem(
    id,
    name,
    "frame",
    `${text}. Only Story mode hands these out`,
    keeper,
    accent,
  );
export const STORY_FRAMES = {
  c1: storyFrame(
    "stonewool-frame",
    "Stonewool frame",
    "Fitted stones, rolls of fleece and three amber crystals from Stonewool Vale",
    "#d9a35b",
    "#ffb43a",
  ),
  c2: storyFrame(
    "pearlwater-frame",
    "Pearlwater frame",
    "A seaside tea house: striped awning, dock out front, rowboat parked on the roof (don't ask), from Pearlwater Shallows",
    "#4fd6c8",
    "#f0705c",
  ),
  c3: storyFrame(
    "inkwell-frame",
    "Inkwell frame",
    "Black lacquer, one lit lantern and a tail that isn't yours, from Inkwell Gardens",
    "#9c7bff",
    "#ffb648",
  ),
  c4: storyFrame(
    "dozy-heights-frame",
    "Dozy Heights frame",
    "Dusk cloud, eight nightcap stars and a moon that hit snooze, from Dozy Heights",
    "#c9a3ff",
    "#ffd15c",
  ),
  c5: storyFrame(
    "promenade-frame",
    "Promenade frame",
    "White marble, golden bulbs and Prismell strolling over the top, shades on, from Prism Promenade",
    "#ffe27a",
    "#c6a5ff",
  ),
  c6: storyFrame(
    "candlewax-frame",
    "Candlewax frame",
    "Black basalt, warm wax dripping right off the edge and one small flame that won't quit, from Candlewax Peaks",
    "#ff8a4f",
    "#ffdca6",
  ),
  c7: storyFrame(
    "coilworks-frame",
    "Coilworks frame",
    "Tram track all the way round, a red tram on top, one blue lamp and one yellow that never agree, from Coilworks",
    "#ffd65b",
    "#5cc4ff",
  ),
};
/** Chapter 1's, by its own name (story/chapters/c1.ts). */
export const STORY_FRAME = STORY_FRAMES.c1;
/**
 * Chapter 1's entrance, for every star (the 24-star chest; Legendary,
 * cosmetic-tier.ts): the only chapter that gives one.
 */
export const STORY_ENTRANCE = rewardItem(
  "trails-end-entrance",
  "Trail's End entrance",
  "entrance",
  "A boulder thuds down, cracks open on a heap of fluffy wool and scatters amber sparks. Every star of Stonewool Vale, and it shows",
  "#f6eedb",
  "#ffb43a",
);
/**
 * Knockout finishes (docs/knockout-finishes.md): about a second played over
 * an opponent you knock out, in a Keeper's style. Won with every star of
 * that Keeper's chapter, never sold; looks only.
 */
export const KEEPER_KNOCKOUT = {
  cragmuff: rewardItem(
    "woolly-boulder-finish",
    "Woolly Boulder",
    "knockout",
    "Knock someone out and a woolly boulder drops in. It's mostly fluff. Cragmuff insists it's a mountain",
    "#d9a35b",
    "#f6eedb",
  ),
  tidelotl: rewardItem(
    "royal-bubble-finish",
    "Royal Bubble",
    "knockout",
    "Knock someone out and a bubble lifts them up by royal order, then pops. Tidelotl calls it a parade",
    "#4fc3e8",
    "#ffd65b",
  ),
  inkpurr: rewardItem(
    "copycat-splat-finish",
    "Copycat Splat",
    "knockout",
    "Knock someone out and three ink copycats pop up to strike a pose. Inkpurr swears none of them is the real one",
    "#6b3fc4",
    "#ffd65b",
  ),
  snoozaku: rewardItem(
    "nap-time-finish",
    "Nap Time",
    "knockout",
    "Knock someone out and they get a cushion, a quilt and one tiny snore. Snoozaku says it's self-care",
    "#6b57ba",
    "#ffd35a",
  ),
  prismell: rewardItem(
    "curtain-call-finish",
    "Curtain Call",
    "knockout",
    "Knock someone out and they get a rainbow, a spotlight and roses. Prismell says every exit deserves applause",
    "#ff9fc6",
    "#9fdcff",
  ),
  lumiwick: rewardItem(
    "lights-out-finish",
    "Lights Out",
    "knockout",
    "Knock someone out and a little lantern blows them out like a candle. Lumiwick says make a wish",
    "#ff8a5b",
    "#ffd35a",
  ),
  stormTwins: rewardItem(
    "bad-hair-day-finish",
    "Bad Hair Day",
    "knockout",
    "Knock someone out and the twins give them a brand-new hairdo. Free of charge. Well, one big charge",
    "#ffc83d",
    "#4fa8ff",
  ),
};
export const STORY_KNOCKOUTS = Object.values(KEEPER_KNOCKOUT);
/** The finale's two, the story's only Mythical pieces (docs/story-rewards.md). */
export const FINALE_AURA = rewardItem(
  "eighth-note-aura",
  "Eighth Note aura",
  "aura",
  "A wreath of root where seven buds sing up the scale, and the eighth note has sprouted a leaf. Finish the story, and it grows round you",
  "#7fcf6a",
  "#d9f7c4",
);
export const FINALE_ENTRANCE = rewardItem(
  "octave-entrance",
  "Octave entrance",
  "entrance",
  "Eight tree stumps rise like stairs, a seed hops up them note by note, and the last one sprouts. Finish the story, and it plays you in",
  "#7fcf6a",
  "#d9f7c4",
);
/** The title for finishing the story: a row of arena_titles in the aura's green. */
export const FINALE_TITLE = "Eighth Note";
export const STORY_ITEMS = [
  ...Object.values(STORY_FRAMES),
  STORY_ENTRANCE,
  FINALE_AURA,
  FINALE_ENTRANCE,
  ...STORY_KNOCKOUTS,
];
/**
 * What only winning with friends gives (docs/party-wins.md): the frame for
 * wins on 7 different days, the finale for 15. Never sold, Epic
 * (cosmetic-tier.ts); reward-only rows of arena_shop_items, as Story mode's.
 */
export const PARTY_FRAME = rewardItem(
  "besties-frame",
  "Besties frame",
  "frame",
  "One bracelet, two best friends. Win side by side on 7 different days and it's yours",
  "#5eead4",
  "#ff8fa8",
);
export const PARTY_FINALE = rewardItem(
  "high-five-finale",
  "High Five",
  "victory",
  "Two big paws meet right beside you. Win side by side on 15 different days and it's yours",
  "#ffd65b",
  "#8fd3ff",
);
export const PARTY_ITEMS = [PARTY_FRAME, PARTY_FINALE];
/** Every reward-only item: the Journey's, the collection frames, the Cup's, the Founder pack's, Story mode's and the ones won with friends. */
export const REWARD_ITEMS: JourneyItem[] = [
  ...JOURNEY_ITEMS,
  ...COLLECTION_FRAMES,
  CUP_FRAME,
  ...FOUNDER_ITEMS,
  ...STORY_ITEMS,
  ...PARTY_ITEMS,
];
export const JOURNEY_ITEM_BY_ID: Record<string, JourneyItem> =
  Object.fromEntries(REWARD_ITEMS.map((i) => [i.id, i]));
export const LEVEL_MILESTONES = [
  { level: 5, title: "Rising Spark", item: null },
  { level: 10, title: null, item: "wayfarer-frame" },
  { level: 15, title: null, item: "comet-arrival" },
  { level: 20, title: null, item: "trailblazer-aura" },
  // Lv 25 and 70 gave Colors until they were removed (owner, 16 Dec 2026):
  // now a Common and a Rare champion skin's price, once (migration
  // 20261217130000, arena_level_bonus).
  { level: 25, title: null, item: null, coins: 500 },
  { level: 30, title: "Arena Vanguard", item: null },
  { level: 35, title: null, item: "meteor-finale" },
  { level: 40, title: null, item: "champion-laurel" },
  { level: 45, title: null, item: "astral-aura" },
  { level: 50, title: "Elemental Legend", item: null },
  { level: 55, title: null, item: "prism-frame" },
  { level: 60, title: "Arena Veteran", item: null },
  { level: 65, title: null, item: "nova-entrance" },
  { level: 70, title: null, item: null, coins: 1500 },
  { level: 75, title: "Mythic Champion", item: null },
  { level: 80, title: null, item: "solar-aura" },
  { level: 85, title: null, item: "eclipse-finale" },
  { level: 90, title: "Ascendant", item: null },
  { level: 95, title: null, item: "prismatic-laurel" },
  // The top level gives both a title and a frame.
  { level: 100, title: "Element Master", item: "element-master-frame" },
] as const;
export type LevelMilestone = (typeof LEVEL_MILESTONES)[number];
/** What a milestone gives, by name: its title, its cosmetic, or both. */
export function milestoneNames(m: LevelMilestone): string[] {
  const names: string[] = [];
  if (m.title) names.push(m.title);
  if (m.item) names.push(JOURNEY_ITEM_BY_ID[m.item]?.name ?? m.item);
  return names;
}
/** The coins a milestone pays once, on top of its level-up coins (0: none). */
export const milestoneCoins = (m: LevelMilestone): number =>
  "coins" in m ? m.coins : 0;
/** The level a journey cosmetic unlocks at (undefined for season pieces). */
export function itemLevel(id: string): number | undefined {
  return LEVEL_MILESTONES.find((m) => m.item === id)?.level;
}
export const WEEKLY_GOALS = [
  { id: "play", text: "Finish 5 matches or raid attempts", target: 5 },
  { id: "skills", text: "Use 50 skills", target: 50 },
  { id: "raids", text: "Clear 2 raids", target: 2 },
  { id: "arcade", text: "Finish 3 weekly arcade matches", target: 3 },
] as const;
export interface Journey {
  xp: number;
  /** Recently saved XP events let the results screen show the exact award. */
  recent: { ref: string; amount: number; source: string; at: string }[];
  season: {
    id: string;
    xp: number;
    week: string;
    goals: Record<string, number>;
    completed: string[];
    /** This season's rules (migration 035); absent means 20 × 400. */
    tiers?: number;
    tierXp?: number;
    itemTiers?: number[];
  };
  /** Daily Spark use on the current Pacific day (migration 035). */
  spark?: { day: string; used: number; limit: number };
  /** Cosmetics unlocked through account levels or any previous season. */
  unlocked: string[];
}
const SEASON_ITEM_SLOTS = ["frame", "aura", "entrance", "victory"] as const;
export function seasonReward(
  tier: number,
  season: string,
  rules: SeasonRules = LEGACY_SEASON_RULES,
) {
  const suffix = SEASON_ITEM_SLOTS[rules.itemTiers.indexOf(tier)];
  return {
    coins: SEASON_TIER_COINS,
    item: suffix ? `season-${seasonTheme(season)}-${suffix}` : null,
  };
}
/** XP still doubled today by the Daily Spark. */
export function sparkLeft(j?: Pick<Journey, "spark">) {
  if (!j?.spark) return 0;
  return Math.max(0, Math.min(j.spark.limit, j.spark.limit - j.spark.used));
}
