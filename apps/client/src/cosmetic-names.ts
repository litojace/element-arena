/**
 * Every cosmetic's name and line in the player's language
 * (i18n/areas/shop/): champion skins, Look pieces, collections and sets,
 * Journey and collection rewards, pet skins, seasons, the weekly arcade and
 * titles. The data in packages/shared keeps its English, which is also the
 * fallback; tests/unit/i18n-shop.test.ts holds each English line to it.
 *
 * Raid rewards (and raid titles) are the raid area's: titleName() and
 * fitItem() leave them in English until it hooks them in.
 */
import { raidRewardName } from "./raid-words";
import {
  botTitleLevel,
  type BotTitleLevel,
} from "../../../packages/shared/src/bot-title";
import { currentTitle } from "../../../packages/shared/src/title-tier";
import { CHARACTERS, FIGHTER_IDS } from "@arena/shared";
import {
  CHAMPION_SKIN_BY_ID,
  COLLECTION_NAMES,
  LOOK_ITEM_BY_ID,
  BUNDLE_BY_ID,
  isSkinBundle,
  type ChampionSkin,
  type Collection,
  type LookItem,
  type ShopBundle,
} from "../../../packages/shared/src/shop";
import {
  JOURNEY_ITEM_BY_ID,
  SEASON_THEMES,
  milestoneCoins,
  type JourneyItem,
  type LevelMilestone,
  type SeasonTheme,
} from "../../../packages/shared/src/journey";
import { stickerPack } from "../../../packages/shared/src/stickers";
import { packName, packText } from "./story/stickers/pack-words";
import {
  PETS,
  PET_SKIN_BY_ID,
  classicPetSkin,
  type PetSkin,
} from "../../../packages/shared/src/pets";
import {
  ARCADE_EVENTS,
  type ArcadeId,
} from "../../../packages/shared/src/arcade";
import { ENGLISH, t, translated, type MessageKey } from "./i18n";

const has = (key: string) => key in ENGLISH;

/** A collection's name ("Candy", "Sky Pirates"). */
export const collectionName = (c: Collection) =>
  translated(`shop.collection.${c}`, COLLECTION_NAMES[c] ?? c);

/** A champion skin's name. */
export const skinName = (s: ChampionSkin) =>
  translated(`shop.skin.${s.id}`, s.name);

/**
 * The key of a champion skin's line: its own, or its collection's when the
 * whole collection shares one (Wayfarer, Sky Pirates…).
 */
export const skinTextKey = (s: ChampionSkin) =>
  has(`shop.skin.${s.id}.text`) || !s.collection
    ? `shop.skin.${s.id}.text`
    : `shop.collection.${s.collection}.skinText`;
export const skinText = (s: ChampionSkin) =>
  translated(skinTextKey(s), s.description);

/** A Look piece's name and line (colours, aura, entrance, frame, finale). */
export const lookName = (i: LookItem) =>
  translated(`shop.look.${i.id}`, i.name);
export const lookText = (i: LookItem) =>
  translated(`shop.look.${i.id}.text`, i.description);

/**
 * A Journey or collection reward's line: its own, or the one all four
 * seasons' pieces of its kind share ("season-aurora-frame" →
 * "season-frame"), as skins share their collection's.
 */
export const rewardTextKey = (id: string) => {
  const own = `shop.reward.${id}.text`,
    kind = /^season-[a-z]+-([a-z]+)$/.exec(id)?.[1];
  return kind && !has(own) ? `shop.reward.season-${kind}.text` : own;
};
export const rewardName = (i: JourneyItem) =>
  translated(`shop.reward.${i.id}`, i.name);
export const rewardText = (i: JourneyItem) =>
  translated(rewardTextKey(i.id), i.description);

/** A Journey or collection reward with its words in the player's language. */
export function rewardItem(id: string): JourneyItem | undefined {
  const item = JOURNEY_ITEM_BY_ID[id];
  return (
    item && { ...item, name: rewardName(item), description: rewardText(item) }
  );
}

/** What a level milestone gives, by name (journey.ts milestoneNames). */
export const milestoneWords = (m: LevelMilestone, withCoins = true) => [
  ...(m.title ? [titleName(m.title)] : []),
  ...(m.item && JOURNEY_ITEM_BY_ID[m.item]
    ? [rewardName(JOURNEY_ITEM_BY_ID[m.item])]
    : []),
  // A milestone's one-time coins (Lv 25, Lv 70). A level-up's line leaves
  // them out: its coin total (levelUpCoins) already has them.
  ...(withCoins && milestoneCoins(m)
    ? [
        t("progress.journey.tier.coins", {
          coins: milestoneCoins(m).toLocaleString("en-US"),
        }),
      ]
    : []),
];

/** A season's name ("Aurora Trails"). */
export const seasonName = (theme: SeasonTheme) =>
  translated(`shop.season.${theme}`, SEASON_THEMES[theme].name);

/** A season's colours with its name in the player's language. */
export const seasonLook = (theme: SeasonTheme) => ({
  ...SEASON_THEMES[theme],
  name: seasonName(theme),
});

/** A weekly arcade's name ("Crown Chase"). */
export const arcadeName = (id: ArcadeId) =>
  translated(`shop.arcade.${id}`, ARCADE_EVENTS[id].name);
/** A weekly arcade event's tip: what to watch for. */
export const arcadeTip = (id: ArcadeId) =>
  translated(`progress.journey.arcade.${id}.tip`, ARCADE_EVENTS[id].tip);

/** A set's name: "Candy set", "Sky Pirates skins". */
export const bundleName = (b: ShopBundle) =>
  t(isSkinBundle(b.id) ? "shop.bundle.skinSet" : "shop.bundle.lookSet", {
    collection: collectionName(b.collection),
  });

/** A pet skin's name: the species' own for its classic look. */
export const petSkinName = (s: PetSkin) =>
  s.id === classicPetSkin(s.species)
    ? PETS[s.species].name
    : translated(`shop.pet.${s.id}`, s.name);
export const petSkinText = (s: PetSkin) =>
  translated(`shop.pet.${s.id}.text`, s.description);

/** Each bot level's word (the Lobby's AI picker's: lobby-screen.ts AI_LEVELS). */
const BOT_LEVEL_WORDS: Record<BotTitleLevel, MessageKey> = {
  easy: "hub.ai.easy",
  normal: "hub.ai.normal",
  hard: "hub.ai.hard",
};
/** The key a title's name is kept under ("Rising Spark" → shop.title.rising-spark). */
export const titleKey = (name: string) =>
  `shop.title.${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;
const MASTERY = new Map(
  FIGHTER_IDS.map((id) => [`${CHARACTERS[id].name} Master`, id]),
);
/**
 * A title in the player's language, by its English name (the database
 * sends titles by name). Rank tiers (Sprout … Legend) and titles an
 * administrator made stay as they are.
 */
export function titleName(name: string): string {
  // A bot's ("AI · Easy"): its level's word as the Lobby's AI picker says it.
  const bot = botTitleLevel(name);
  if (bot) return t("hub.ai.botTitle", { level: t(BOT_LEVEL_WORDS[bot]) });
  const fighter = MASTERY.get(name);
  if (fighter)
    return t("shop.title.mastery", { fighter: CHARACTERS[fighter].name });
  const now = currentTitle(name);
  // Raid titles live in the raid area (raid-words.ts).
  return raidRewardName(now) ?? translated(titleKey(now), now);
}

/**
 * Any item's name by id, in the player's language: a champion skin, a Look
 * piece, a Journey or collection reward, a pet skin or a set. Undefined for
 * ids this build doesn't know (and raid rewards: the raid area's).
 */
export function cosmeticName(id: string): string | undefined {
  const pack = stickerPack(id);
  if (pack) return packName(pack);
  const skin = CHAMPION_SKIN_BY_ID[id];
  if (skin) return skinName(skin);
  const look = LOOK_ITEM_BY_ID[id];
  if (look) return lookName(look);
  const reward = JOURNEY_ITEM_BY_ID[id];
  if (reward) return rewardName(reward);
  const pet = PET_SKIN_BY_ID[id];
  if (pet) return petSkinName(pet);
  const set = BUNDLE_BY_ID[id];
  if (set) return bundleName(set);
  return undefined;
}

/** Any item's line by id, as cosmeticName(). */
export function cosmeticText(id: string): string | undefined {
  const pack = stickerPack(id);
  if (pack) return packText(pack);
  const skin = CHAMPION_SKIN_BY_ID[id];
  if (skin) return skinText(skin);
  const look = LOOK_ITEM_BY_ID[id];
  if (look) return lookText(look);
  const reward = JOURNEY_ITEM_BY_ID[id];
  if (reward) return rewardText(reward);
  const pet = PET_SKIN_BY_ID[id];
  if (pet) return petSkinText(pet);
  return undefined;
}
