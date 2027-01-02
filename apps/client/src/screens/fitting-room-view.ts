/**
 * The fitting room (UI remodel step 2, docs/ui-remodel/PLAN.md): the Shop
 * and the Wardrobe in one screen. The fighter stands on a stage on the left,
 * the catalogue is on the right and the action sits bottom right. The Shop
 * and the Wardrobe each have their own button on the Lobby rail (owner,
 * 16 Dec); going from one to the other only changes the catalogue: the
 * stage, what you are trying on and the action bar stay.
 *
 * This module is markup and rules only (no DOM, no network), so it can be
 * tested as plain functions. screens/fitting-room.ts wires it up. Every price
 * shown mirrors the database (`shopPrice`), and the server's answer to a
 * purchase or an equip is what the screen shows afterwards.
 */
import { raidRewardDescription, raidRewardName, bossName } from "../raid-words";
import { ownSceneMark } from "./own-scene-mark";
import { ownSceneIn, ownSceneNote } from "./own-scene-slot";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  AWAKENING,
  CHAMPION_SKINS,
  CHAMPION_SKIN_BY_ID,
  COINS,
  LOOK_ITEMS,
  LOOK_ITEM_BY_ID,
  MISSION_COINS,
  BOUNTY,
  MYTHIC_SHARDS,
  mythicalsOf,
  MYTHIC_TRIAL_WINS,
  RARITY_NAMES,
  SHOP_BUNDLES,
  SKIN_BUNDLES,
  BUNDLE_BY_ID,
  ALL_BUNDLES,
  isSkinBundle,
  itemListPrice,
  skinPrice,
  shopPrice,
  type Collection,
  type ChampionLook,
  type Economy,
  type Rarity,
} from "../../../../packages/shared/src/shop";
import {
  FRAME_MAX_STARS,
  FRAME_STAR_CLEARS,
  RAID_COSMETICS,
  RAID_REWARDS,
  bossClears,
  frameStars,
  rewardBoss,
  type RaidLoadout,
  type RaidProgress,
  isWornSlot,
  type WornSlot,
} from "../../../../packages/shared/src/raid";
import {
  COLLECTION_FRAMES,
  CUP_FRAME,
  FOUNDER_ITEMS,
  PARTY_ITEMS,
  STORY_ITEMS,
  JOURNEY_ITEM_BY_ID,
  REWARD_ITEMS,
} from "../../../../packages/shared/src/journey";
import { ACHIEVEMENT_ITEMS } from "../../../../packages/shared/src/achievements/items";
import { SPIRE_ITEMS } from "../../../../packages/shared/src/spire-items";
import {
  bundleName,
  collectionName,
  lookName,
  lookText,
  rewardName,
  rewardText,
  skinName,
  skinText,
} from "../cosmetic-names";
import {
  TIER_NAMES,
  cosmeticTier,
} from "../../../../packages/shared/src/cosmetic-tier";
import {
  fighterPortrait,
  liftedViewBox,
  scopeIds,
  stageLift,
} from "../fighter-art";
import { STAGE_FLOOR_Y } from "../ground";
import { stagePicture } from "../art/stage-picture";
import { bringsAny, withStillCosmetics } from "../art/still-cosmetics";
import { lowGraphics } from "../graphics-quality";
import { creatureSvg, type SkinLook } from "../creature-design";
import { REST_VIEW_BOX } from "../shop-stage/camera";
import { GOLDEN_HOUR } from "../../../../packages/shared/src/golden-hour";
import { MASTERY_REWARDS } from "../../../../packages/shared/src/accounts";
import { stageLight } from "../stage-light";
import { avatarImage, frameItemPortrait, framePortrait } from "../portraits";
import { itemPicture, picksCountdown } from "../shop-ui";
import { pricesNow } from "./price-list";
import type { ShopPriceList } from "../../../../packages/shared/src/shop-prices";
import { originalThumbnail } from "../skin-thumbnails";
import { isNewArrival } from "../shop-arrivals";
import { coinIcon, menuIcon } from "../menu-icons";
import {
  petStageMarkup,
  petsBody,
  petsFoot,
  petsManageView,
  type PetsView,
} from "./pets-view";
import type { PetState } from "../../../../packages/shared/src/pets";
import {
  actionBar,
  actions,
  attrs,
  avatar,
  bar,
  button,
  chips,
  emptyState,
  esc,
  iconButton,
  itemTile,
  price,
  shardPrice,
  rarityName,
  rarityTag,
  segmented,
  tabs,
  tag,
  timer,
  type RarityName,
} from "../ui/components";
import { t, translated, type MessageKey } from "../i18n";
import { coinTab, sellsCoins, shortActions } from "../iap/coin-tab";
import type { CoinsFrom } from "./coins-visit";
import { founderCard, founderRestoreRow } from "../iap/founder-card";
import { fitPlacesMarkup } from "./fit-places";
import { inWardrobe, type ItemPlace } from "../new-marks/item-place";
import {
  holdsNew,
  itemMark,
  newFirst,
  quietMark,
  type NewMarks,
} from "../new-marks/marks";
import { newPastEdges } from "../new-marks/row-edges";

/** A mastery tier's name (Bronze…) in the player's language. */
const tierName = (name: string) =>
  translated(`fighters.mastery.tier.${name.toLowerCase()}`, name);

/* ------------------------------------------------------------- the model */

/** The fitting room's three places: buy, dress your fighter, your pets. */
export type FitMode = "shop" | "wardrobe" | "pets";
/** The Wardrobe's two tabs: the outfit, and My Pets. */
export type WardrobeTab = Exclude<FitMode, "shop">;
export type ShopSection =
  "today" | "skins" | "mythic" | "collections" | "pets" | "coins";
export const SHOP_SECTIONS: [ShopSection, string][] = [
  ["today", t("fighters.section.today")],
  ["skins", t("fighters.tab.skins")],
  ["mythic", t("fighters.section.mythic")],
  ["collections", t("fighters.section.collections")],
  ["pets", t("fighters.section.pets")],
  // Only where coin packs are sold (shopSections).
  ["coins", t("shop.coins.tab")],
];
const shopSections = () =>
  SHOP_SECTIONS.filter(([id]) => id !== "coins" || sellsCoins());
/** The five things a fighter wears. "champion" is the fighter's own skin. */
export type FitSlot = "champion" | WornSlot;
export const FIT_SLOTS: [FitSlot, string][] = [
  ["champion", t("fighters.slot.champion")],
  ["aura", t("fighters.slot.aura")],
  ["entrance", t("fighters.slot.entrance")],
  ["victory", t("fighters.slot.victory")],
  ["frame", t("fighters.slot.frame")],
];
export const SLOT_NAME = Object.fromEntries(FIT_SLOTS) as Record<
  FitSlot,
  string
>;
const FIGHTERS = Object.keys(CHARACTERS) as CharacterId[];

export interface FitView extends PetsView {
  mode: FitMode;
  section: ShopSection;
  /** The Wardrobe's slot tab. */
  slot: FitSlot;
  /** The fighter on the stage. */
  champion: CharacterId;
  /**
   * The fighter you chose: the one the screen opened with, or one picked in
   * a fighter row. Trying on another fighter's skin puts that fighter on the
   * stage (champion) but doesn't change this one, so what Today's "New in
   * the Shop" offers stays put while you tap through the tiles.
   */
  fighter?: CharacterId;
  /**
   * What is being tried on, per slot: an item id, or null for "none" (the
   * original look for the skin slot). A slot that isn't here shows what is
   * equipped. Nothing here is saved until Equip.
   */
  tryOn: Partial<Record<FitSlot, string | null>>;
  /** The item (or set) the action bar is about. */
  selected: string | null;
  /** Awakening stage shown for a Mythical on the stage. */
  stage?: number;
  /** Boss frame stars shown on the stage (a preview only, never saved). */
  frameStars?: number;
  /** The animation the stage plays. */
  action: "idle" | "entrance" | "victory";
  ownership: "all" | "owned" | "unowned";
  /** The Skins grid's order: rarest first (the default), or cheapest. */
  sort: "rarity" | "price";
  rarity: Rarity | "all";
  collection: Collection;
  /** The Shop shows the cart in place of its catalogue. */
  cart?: boolean;
  /**
   * Its own Shop | Wardrobe tabs down the left side: where no Lobby rail
   * stands beside it, over the Plaza (fit-places.ts).
   */
  places?: boolean;
  /** The Coins tab was opened from an item: where to go back to. */
  coinsFrom?: CoinsFrom;
}
export interface FitData extends NewMarks {
  /** null: not loaded (yet), or the Shop isn't available. */
  economy: Economy | null;
  progress: RaidProgress | null;
  /** The equipped shared looks (Colors, aura, entrance, victory, frame). */
  look: RaidLoadout;
  /** Your avatar (null: the default), shown inside a frame being viewed. */
  avatar?: string | null;
  /** Why something is missing (a load failed). */
  problem?: string;
  /** Still loading the first copy. */
  loading?: boolean;
  /** Your pets (the Pets tab; null: not loaded or not available). */
  pets?: PetState | null;
  /** When `pets` arrived (this device's clock), for its timers. */
  petsAt?: number;
  petsLoading?: boolean;
  petsProblem?: string;
  /** Low graphics: a still fighter instead of the live rig. */
  low?: boolean;
  /** Today's picks seen already (the NEW tag on Today goes). */
  seenDay?: string;
  /** Skins' own scenes played already (own-scene-mark.ts). */
  watched?: ReadonlySet<string>;
  /** A phone held sideways (max-height 500 px): Mythic Hall picks one
   * fighter at a time instead of the grid of all of them. */
  compact?: boolean;
}

export function fitView(
  mode: FitMode,
  champion: CharacterId,
  extra: Partial<FitView> = {},
): FitView {
  return {
    mode,
    section: "today",
    slot: "champion",
    champion,
    fighter: champion,
    tryOn: {},
    selected: null,
    action: "idle",
    ownership: "all",
    sort: "rarity",
    rarity: "all",
    collection: SHOP_BUNDLES[0].collection,
    ...extra,
  };
}

/** The prizes that say where they were won; any other is the Journey's. */
const WON_BY: readonly {
  items: readonly { id: string }[];
  words: MessageKey;
}[] = [
  { items: [CUP_FRAME], words: "fighters.item.cupReward" },
  { items: FOUNDER_ITEMS, words: "fighters.item.founderReward" },
  { items: STORY_ITEMS, words: "fighters.item.storyReward" },
  { items: PARTY_ITEMS, words: "fighters.item.partyReward" },
  { items: SPIRE_ITEMS, words: "fighters.item.spireReward" },
  { items: ACHIEVEMENT_ITEMS, words: "fighters.item.achievementReward" },
];
/** Anything you can own or wear, with where it comes from. */
export interface FitItem {
  id: string;
  name: string;
  description: string;
  slot: FitSlot;
  source: string;
}
export function fitItem(id: string): FitItem | undefined {
  const skin = CHAMPION_SKIN_BY_ID[id];
  if (skin)
    return {
      id,
      name: skinName(skin),
      description: skinText(skin),
      slot: "champion",
      source: t("fighters.item.skinOf", {
        name: CHARACTERS[skin.champion].name,
      }),
    };
  // Retired Colors (the "skin" slot) are no item of the Wardrobe's.
  const piece = LOOK_ITEM_BY_ID[id];
  if (piece && isWornSlot(piece.slot))
    return {
      id,
      name: lookName(piece),
      description: lookText(piece),
      slot: piece.slot,
      source: t("fighters.item.forEveryone", {
        collection: collectionName(piece.collection),
      }),
    };
  const raid = RAID_COSMETICS[id as keyof typeof RAID_COSMETICS];
  if (raid && isWornSlot(raid.slot))
    return {
      id,
      name: raidRewardName(raid.name) ?? raid.name,
      description: raidRewardDescription(raid.name) ?? raid.description,
      slot: raid.slot,
      source: raid.boss
        ? t("fighters.item.bossRewardOf", { boss: bossName(raid.boss) })
        : t("fighters.item.bossReward"),
    };
  const journey = JOURNEY_ITEM_BY_ID[id];
  if (journey && isWornSlot(journey.slot)) {
    const set = COLLECTION_FRAMES.find((f) => f.id === id);
    return {
      id,
      name: rewardName(journey),
      description: rewardText(journey),
      slot: journey.slot,
      source: set
        ? t("fighters.item.collectionReward", {
            collection: collectionName(set.collection),
          })
        : t(
            WON_BY.find(({ items }) => items.some((i) => i.id === id))?.words ??
              "fighters.item.journeyReward",
          ),
    };
  }
}
const nameOf = (id: string) =>
  fitItem(id)?.name ?? (BUNDLE_BY_ID[id] ? bundleName(BUNDLE_BY_ID[id]) : id);
/**
 * Does this build know the item? The server's catalogue grows after a build
 * ships, so ids it sends (Today's picks, what is worn, the raid look) can be
 * ones this build has no name, picture or price for. Everything that takes
 * an id from the server asks this first and treats an unknown one as absent
 * (an unknown pick threw in shopTile and blanked Today,
 * the tab the Shop opens on).
 */
export const knownItem = (id: string | null | undefined): id is string =>
  !!id && !!fitItem(id);
/** A fighter's saved skin, if this build knows it (else the original look). */
export function wornSkin(
  e: Economy | null,
  c: CharacterId,
): ChampionLook | null {
  const look = e?.looks[c];
  return look && CHAMPION_SKIN_BY_ID[look.skin] ? look : null;
}

/**
 * What you own for a slot: bought skins and pieces, and boss rewards you
 * earned. The server decides ownership; this only lists what it sent.
 */
export function ownedFor(
  slot: FitSlot,
  champion: CharacterId,
  e: Economy,
  p: RaidProgress | null,
): FitItem[] {
  if (slot === "champion")
    return CHAMPION_SKINS.filter(
      (s) => s.champion === champion && e.owned.includes(s.id),
    ).map((s) => fitItem(s.id)!);
  const earned = new Set([...(p?.cosmetics ?? []), ...(p?.earned ?? [])]);
  const ids = [
    ...LOOK_ITEMS.filter((i) => i.slot === slot && e.owned.includes(i.id)).map(
      (i) => i.id,
    ),
    // Journey rewards (levels and seasons) and collection frames are owned
    // items too.
    ...REWARD_ITEMS.filter(
      (i) => i.slot === slot && e.owned.includes(i.id),
    ).map((i) => i.id),
    ...RAID_REWARDS.filter((r) => r.slot === slot && earned.has(r.id)).map(
      (r) => r.id,
    ),
  ];
  return [...new Set(ids)].map((id) => fitItem(id)!).filter(Boolean);
}
/** Is this item yours (bought, or earned in raids)? */
export function owns(id: string, d: FitData) {
  if (!d.economy) return false;
  if (d.economy.owned.includes(id)) return true;
  const earned = [
    ...(d.progress?.cosmetics ?? []),
    ...(d.progress?.earned ?? []),
  ];
  return earned.includes(id) && !!RAID_COSMETICS[id as never];
}
/** What a slot holds now (saved), for the fighter on the stage. */
export function wornIn(slot: FitSlot, view: FitView, d: FitData) {
  if (slot === "champion")
    return wornSkin(d.economy, view.champion)?.skin ?? null;
  const id = d.look[slot];
  return knownItem(id) ? id : null;
}
/** What a slot shows on the stage: the try-on, else what is worn. */
export function shownIn(slot: FitSlot, view: FitView, d: FitData) {
  if (!(slot in view.tryOn)) return wornIn(slot, view, d);
  const id = view.tryOn[slot] ?? null;
  return id && !knownItem(id) ? wornIn(slot, view, d) : id;
}
/** The highest Awakening stage you have reached with a Mythical. */
export function reachedStage(id: string, e: Economy | null) {
  if (!e) return 1;
  if (e.mythicTesting) return 3;
  return e.awakening[id]?.stage ?? 1;
}
/** The stage a skin shows on the stage. */
function stageOf(id: string, view: FitView, d: FitData) {
  if (CHAMPION_SKIN_BY_ID[id]?.rarity !== "mythical") return 1;
  if (view.stage) return view.stage;
  const worn = wornSkin(d.economy, view.champion);
  return worn?.skin === id ? worn.stage : reachedStage(id, d.economy);
}
/**
 * The whole outfit on the stage: equipped things plus every try-on, less the
 * Entrance or Victory a skin tried on in the Shop plays its own instead of.
 */
export function stageOutfit(view: FitView, d: FitData) {
  const skinId = shownIn("champion", view, d);
  const skin: SkinLook | null = skinId
    ? { skin: skinId, stage: stageOf(skinId, view, d) }
    : null;
  const look: RaidLoadout = {};
  for (const [slot] of FIT_SLOTS) {
    if (slot === "champion" || showsSkinsOwn(slot, skinId, view, d)) continue;
    const id = shownIn(slot, view, d);
    if (id) look[slot] = id as never;
  }
  return { skin, look };
}
/**
 * In the Shop, a skin tried on plays the Entrance and Victory it brings of
 * its own, though a picked one would play in a match: the scene is part of
 * what the player is deciding on. Not with the skin they already wear, and
 * not while a piece for that slot, or a set with one, is what they tapped to
 * see. The Wardrobe plays what a match will, and says so (own-scene-slot.ts).
 */
function showsSkinsOwn(
  slot: WornSlot,
  skin: string | null,
  view: FitView,
  d: FitData,
) {
  if (view.mode !== "shop" || !ownSceneIn(slot, skin)) return false;
  if (skin === wornIn("champion", view, d)) return false;
  const tapped = view.selected ?? "",
    pieces = BUNDLE_BY_ID[tapped]?.items ?? [tapped];
  return !pieces.some((id) => fitItem(id)?.slot === slot);
}

/** One change the Wardrobe would save. */
export interface FitChange {
  slot: FitSlot;
  from: string | null;
  to: string | null;
  /** Awakening stage to save with a Mythical. */
  stage?: number;
}
/**
 * The Wardrobe's pending changes: try-ons of things you own that differ
 * from what you wear. Try-ons of things you don't own aren't saved (they
 * are listed by notOwnedTryOns).
 */
export function pendingChanges(view: FitView, d: FitData): FitChange[] {
  if (!d.economy) return [];
  const out: FitChange[] = [];
  for (const [slot] of FIT_SLOTS) {
    if (!(slot in view.tryOn)) continue;
    const to = view.tryOn[slot] ?? null;
    const from = wornIn(slot, view, d);
    if (to && (!owns(to, d) || !knownItem(to))) continue;
    if (slot === "champion") {
      const worn = wornSkin(d.economy, view.champion);
      if (to) {
        // A Mythical can be saved at any stage you have reached.
        const stage = Math.min(
          stageOf(to, view, d),
          reachedStage(to, d.economy),
        );
        if (to !== from || (worn && stage !== worn.stage))
          out.push({ slot, from, to, stage });
        continue;
      }
    }
    if (to !== from) out.push({ slot, from, to });
  }
  return out;
}
/** Is anything on the stage that you don't wear (a try-on, another stage)? */
export const trying = (view: FitView) =>
  Object.keys(view.tryOn).length > 0 || view.stage !== undefined;
export const notOwnedTryOns = (view: FitView, d: FitData) =>
  Object.values(view.tryOn).filter((id): id is string => !!id && !owns(id, d));
/**
 * Going to the Wardrobe: it shows only what you own, so a Shop try-on of
 * something you don't own leaves the stage (it stayed on, while the slot
 * under it read "Original"). Try-ons of things you own stay, as changes
 * Equip can save; so does a frame picked to look at. True when a fighter
 * skin left, so the caller can bring your own fighter back.
 */
export function dropUnownedTryOns(view: FitView, d: FitData) {
  if (!d.economy) return false;
  let dropped = false;
  const skin = view.tryOn.champion;
  const skinDropped = !!skin && !owns(skin, d);
  for (const [slot] of FIT_SLOTS) {
    const id = view.tryOn[slot];
    if (!id || owns(id, d)) continue;
    delete view.tryOn[slot];
    dropped = true;
    if (slot === "champion") view.stage = undefined;
  }
  if (
    view.selected &&
    !owns(view.selected, d) &&
    fitItem(view.selected)?.slot !== "frame"
  ) {
    view.selected = null;
    dropped = true;
  }
  if (dropped) view.action = "idle";
  /** A skin you don't own left the stage (it may have brought its fighter). */
  return skinDropped;
}

/* ------------------------------------------------------------ prices */

const n = (v: number) => v.toLocaleString("en-US");
export const isMythic = (id: string) =>
  CHAMPION_SKIN_BY_ID[id]?.rarity === "mythical";
/**
 * A fighter's Void Shards so far (MYTHIC_SHARDS; migration 20261202090000).
 * A database from before them sends trial wins only: shown as shards the
 * way the migration turns them (10 a win).
 */
export const shardsOf = (e: Economy, c: CharacterId) =>
  Math.min(
    MYTHIC_SHARDS.need,
    e.shards
      ? (e.shards[c] ?? 0)
      : Math.min(MYTHIC_TRIAL_WINS, e.trialWins[c] ?? 0) *
          MYTHIC_SHARDS.trialWin,
  );
/** A Mythical you can't unlock yet (testers unlock any). */
export function shardLocked(id: string, e: Economy) {
  const skin = CHAMPION_SKIN_BY_ID[id];
  return (
    !!skin &&
    skin.rarity === "mythical" &&
    !e.mythicTesting &&
    !e.owned.includes(id) &&
    shardsOf(e, skin.champion) < MYTHIC_SHARDS.need
  );
}
/** "Void Shards 120/300" for a fighter. */
const shardsSoFar = (e: Economy, c: CharacterId) =>
  shardPrice(shardsOf(e, c), MYTHIC_SHARDS.need);
/** An item's price today (null once owned), on the list of the moment. */
const todaysPrice = (id: string, e: Economy, deal: string | null) =>
  shopPrice(id, e.owned, deal, pricesNow(e));
/**
 * The numbers a purchase confirmation shows. A preview only: the server
 * sets the price and checks the balance when the purchase is sent.
 */
export function purchase(id: string, e: Economy) {
  const cost = todaysPrice(id, e, e.picks.deal);
  if (cost === null) return null;
  // A Mythical costs its fighter's Void Shards, not coins.
  const skin = CHAMPION_SKIN_BY_ID[id];
  if (skin?.rarity === "mythical")
    return {
      price: 0,
      pays: MYTHIC_SHARDS.need,
      was: undefined,
      balance: e.balance,
      after: e.balance,
      unlimited: !!e.mythicTesting,
      short: 0,
      locked: shardLocked(id, e),
      shards: { need: MYTHIC_SHARDS.need, have: shardsOf(e, skin.champion) },
    };
  const set = BUNDLE_BY_ID[id];
  const full = set
    ? set.items
        .filter((i) => !e.owned.includes(i))
        .reduce((s, i) => s + (itemListPrice(i, pricesNow(e)) ?? 0), 0)
    : (todaysPrice(id, e, null) ?? cost);
  const unlimited = !!e.unlimitedCoins;
  return {
    price: cost,
    /** What the purchase names as the price shown: coins, or the shards. */
    pays: cost,
    /** The price before today's or the set's discount. */
    was: full > cost ? full : undefined,
    balance: e.balance,
    after: unlimited ? e.balance : e.balance - cost,
    unlimited,
    /** Coins still needed (0 when you can pay). */
    short: unlimited ? 0 : Math.max(0, cost - e.balance),
    locked: shardLocked(id, e),
    shards: undefined as { need: number; have: number } | undefined,
  };
}
/** Coins the unfinished missions still pay today. */
export const missionCoinsLeft = (e: Economy) =>
  e.missions.filter((m) => !m.done).reduce((s, m) => s + m.coins, 0);

/* ---------------------------------------------------------------- cart */

/**
 * The cart (owner, 3 Dec 2026: "a cart for what the player tries on, so
 * the bill is easy to add up"): everything on the stage that you don't own
 * and can buy with coins, one line per slot. It is read from the try-ons
 * (view.tryOn), so trying something on puts it in, taking it off (or Your
 * look) takes it out, and nothing is kept apart from the stage. A Mythical
 * (Void Shards), a boss reward and anything you own are on the stage but
 * not in the cart.
 *
 * A Look set whose unowned pieces (two or more) are all on the stage is one
 * line at the set's price, 20% off, when that is cheaper than the pieces
 * (today's deal can make a piece cheaper alone). A skin set is a line only
 * while it is the set you picked, its fighter's skin still on.
 */
export interface CartLine {
  /** An item, or a set. */
  id: string;
  /** The stage slots it dresses (a set: several). */
  slots: FitSlot[];
  price: number;
  /** Before today's or the set's discount. */
  was?: number;
}
/** A try-on the cart can sell for coins: its price, else null. */
function coinPrice(id: string, d: FitData) {
  const e = d.economy;
  if (!e || !knownItem(id) || owns(id, d)) return null;
  const p = purchase(id, e);
  return p && !p.shards && !p.locked ? p : null;
}
export function cartLines(view: FitView, d: FitData): CartLine[] {
  const e = d.economy;
  if (!e || view.mode !== "shop") return [];
  const lines: CartLine[] = [];
  const taken = new Set<FitSlot>();
  const on = (slot: FitSlot, id: string) => view.tryOn[slot] === id;
  // Sets first: the slots they dress aren't sold again piece by piece.
  for (const set of ALL_BUNDLES) {
    const p = purchase(set.id, e);
    if (!p || p.locked || p.shards) continue;
    let slots: FitSlot[];
    if (isSkinBundle(set.id)) {
      const skin = setPreview(set.id, view.champion)[0];
      if (view.selected !== set.id || !skin || !on("champion", skin)) continue;
      slots = ["champion"];
    } else {
      const left = set.items.filter((i) => !e.owned.includes(i));
      if (left.length < 2) continue;
      const pieces = left.map((i) => fitItem(i));
      if (pieces.some((it) => !it || !on(it.slot, it.id))) continue;
      const alone = pieces.reduce(
        (sum, it) => sum + (coinPrice(it!.id, d)?.price ?? Infinity),
        0,
      );
      if (p.price >= alone) continue;
      slots = pieces.map((it) => it!.slot);
    }
    if (slots.some((slot) => taken.has(slot))) continue;
    slots.forEach((slot) => taken.add(slot));
    lines.push({ id: set.id, slots, price: p.price, was: p.was });
  }
  for (const [slot] of FIT_SLOTS) {
    const id = view.tryOn[slot];
    if (!id || taken.has(slot)) continue;
    const p = coinPrice(id, d);
    if (p) lines.push({ id, slots: [slot], price: p.price, was: p.was });
  }
  // In the order of the stage's slots (Skin, Colors, Aura...).
  const order = FIT_SLOTS.map(([slot]) => slot);
  return lines.sort(
    (a, b) => order.indexOf(a.slots[0]) - order.indexOf(b.slots[0]),
  );
}
/** The cart's bill: its total, your coins and what you'd have after. */
export function cartBill(view: FitView, d: FitData) {
  const lines = cartLines(view, d);
  const e = d.economy;
  const total = lines.reduce((sum, l) => sum + l.price, 0);
  const was = lines.reduce((sum, l) => sum + (l.was ?? l.price), 0);
  const unlimited = !!e?.unlimitedCoins;
  const balance = e?.balance ?? 0;
  return {
    lines,
    total,
    /** The total before discounts, when any line has one. */
    was: was > total ? was : undefined,
    balance,
    unlimited,
    after: unlimited ? balance : balance - total,
    /** Coins still needed (0 when you can pay). */
    short: unlimited ? 0 : Math.max(0, total - balance),
  };
}
/**
 * The bar's cart button: while the cart holds something other than the
 * one item the bar already sells (one Buy for one item is enough).
 */
export function cartShown(view: FitView, d: FitData) {
  const lines = cartLines(view, d);
  return (
    lines.length > 1 || (lines.length === 1 && lines[0].id !== view.selected)
  );
}

/* ---------------------------------------------------------------- art */

const RARITY_OF: Record<string, RarityName> = {
  common: "common",
  rare: "rare",
  epic: "epic",
  legendary: "legendary",
  mythic: "mythical",
  mythical: "mythical",
};
/** One rarity for every item: shop rarity, or the cosmetic tier (boss frames climb with stars). */
export function rarityOf(id: string, stars = 0): RarityName {
  const shop = CHAMPION_SKIN_BY_ID[id]?.rarity ?? LOOK_ITEM_BY_ID[id]?.rarity;
  return RARITY_OF[shop ?? cosmeticTier(id, stars)] ?? "common";
}
const starsOf = (id: string, d: FitData) =>
  frameStars(id, bossClears(d.progress));
export function pictureOf(
  id: string,
  view: FitView,
  d: FitData,
  scope: string,
  /** What draws a frame: worn, or with its star row (frameItemPortrait). */
  frame: typeof frameItemPortrait = framePortrait,
) {
  const skin = CHAMPION_SKIN_BY_ID[id];
  // A frame goes round a portrait: yours, as on the stage and everywhere
  // players see you. (It was an empty ring.)
  if (!skin && fitItem(id)?.slot === "frame")
    // With its tier in the markup, as cosmeticPicture writes it: the edge
    // and halo are right from the first frame, before the preview attaches.
    return frame(avatarImage(d.avatar), id, starsOf(id, d)).replace(
      /data-frame-stars="(\d+)"/,
      (all, stars) => `${all} data-tier="${cosmeticTier(id, Number(stars))}"`,
    );
  return itemPicture(
    id,
    scope,
    skin ? stageOf(id, { ...view, stage: undefined }, d) : 1,
    starsOf(id, d),
  );
}
/**
 * A still of a fighter in a look, framed like the live rig. At Low, where
 * it is all the stage shows, one picture in its box once drawn
 * (art/stage-picture.ts): inline, its ~270 elements, two copies (the look
 * and the original to compare), were styled with the Shop's and the
 * Wardrobe's every open and close. Above Low the live rig soon covers it
 * and it stays inline, as the stages' still does (fighter-selection.ts).
 */
function stillFighter(
  champion: CharacterId,
  skin: SkinLook | null,
  action: string,
  scope: string,
  /** Its Look; none for the champion as it comes. */
  look: Partial<Record<string, string | null>> = {},
  /** Its cosmetics painted in: where this picture is what the stage shows. */
  painted = lowGraphics(),
) {
  const svg = scopeIds(
    creatureSvg(
      champion,
      "down",
      undefined,
      // Raised onto the stage light's floor, as the live rig is
      // (fighter-art.ts stageLift): the feet on the rings' centre.
      liftedViewBox(REST_VIEW_BOX, stageLift(champion, STAGE_FLOOR_Y)),
      "normal",
      skin,
    ).replace("<svg ", '<svg aria-hidden="true" '),
    scope,
  );
  if (!painted) return svg;
  return withStillCosmetics(
    stagePicture(
      `fit ${champion} ${JSON.stringify(skin ?? null)} ${action}`,
      svg,
    ),
    { champion, skin, aura: look.aura },
    // The piece whose button is pressed, as one still moment of it.
    action === "entrance" || action === "victory"
      ? { slot: action, id: look[action], skin: skin?.skin }
      : undefined,
  );
}
export const elVar = (c: CharacterId) =>
  `var(--el-${CHARACTERS[c].element.toLowerCase()})`;

/* -------------------------------------------------------------- stage */

/** The stars a boss frame shows on the stage: the ones picked under it, else
 *  yours; none for any other frame. */
const frameStarsShown = (id: string, view: FitView, d: FitData) =>
  rewardBoss(id)
    ? Math.max(
        0,
        Math.min(
          FRAME_MAX_STARS,
          Math.trunc(view.frameStars ?? frameStars(id, bossClears(d.progress))),
        ),
      )
    : 0;
/** What stands on the stage: the fighter in the view's outfit, or a picked
 *  frame round your portrait. `scope`: ids of its own, where a second stage
 *  stands on the page. `painted`: its still picture shows all it wears and
 *  the scene it plays, for a stage that rests on it. */
export function stageFigure(
  view: FitView,
  d: FitData,
  scope = "fit",
  painted = d.low,
) {
  const selected = view.selected ? fitItem(view.selected) : undefined;
  if (selected?.slot === "frame") {
    // A frame is shown large on the portrait it goes around: your avatar,
    // as everyone sees you (identityPortrait), whatever fighter is chosen.
    // The buttons under it say its stars.
    const stars = frameStarsShown(selected.id, view, d);
    const tier = cosmeticTier(selected.id, stars);
    return `<div class="shop-live-stage is-item is-frame portrait-review-stage fit-frame-stage" data-preview-champion="${view.champion}" data-preview-item="${esc(selected.id)}" data-preview-action="idle" data-tier="${tier}" role="img" aria-label="${esc([t("fighters.stage.yourPortrait"), selected.name, ...(rewardBoss(selected.id) ? [t("fighters.stars.count", { n: stars })] : []), tierWord(tier)].join(" · "))}"><div class="shop-preview-fallback"><div class="portrait-review-avatar fit-frame-avatar">${framePortrait(avatarImage(d.avatar), selected.id, stars)}</div></div></div>`;
  }
  const outfit = stageOutfit(view, d);
  const name = CHARACTERS[view.champion].name;
  const look = outfit.skin;
  const still = stillFighter(
    view.champion,
    look,
    view.action,
    `${scope}-stage`,
    outfit.look,
    painted,
  );
  return `<div class="shop-live-stage fit-live${d.low ? " is-still" : ""}" data-preview-champion="${view.champion}" data-preview-item="${esc(view.selected ?? look?.skin ?? "")}" data-preview-skin="${esc(look?.skin ?? "")}" data-preview-stage="${look?.stage ?? 1}" data-preview-look="${encodeURIComponent(JSON.stringify(outfit.look))}" data-preview-action="${view.action}" role="img" aria-label="${esc(look?.skin ? t("fighters.stage.wearing", { name, skin: nameOf(look.skin) }) : name)}">${stageLight(REST_VIEW_BOX, scope)}<div class="shop-preview-fallback">${still}</div>${d.low ? `<div class="shop-preview-fallback fit-original" hidden>${stillFighter(view.champion, null, view.action, `${scope}-original`)}</div>` : ""}</div>`;
}
/** Under a boss frame: the buttons that show it at each star level. */
function frameStarsMarkup(id: string, view: FitView, d: FitData) {
  const boss = rewardBoss(id);
  if (!boss) return "";
  const clears = bossClears(d.progress);
  const mine = frameStars(id, clears);
  const stars = frameStarsShown(id, view, d);
  const have = clears[boss] ?? 0;
  return `<div class="fit-stars" role="group" aria-label="${t("fighters.stars.group")}">${Array.from(
    { length: FRAME_MAX_STARS + 1 },
    (_, level) =>
      `<button type="button" class="ui-btn is-s" data-fit-stars="${level}" aria-pressed="${level === stars}" aria-label="${esc(
        [
          t("fighters.stars.preview", { n: level }),
          tierWord(cosmeticTier(id, level)),
          level
            ? t("fighters.stars.wins", { n: level * FRAME_STAR_CLEARS })
            : t("fighters.stars.base"),
          ...(level === mine
            ? [t("fighters.stars.yours")]
            : level > mine
              ? [t("fighters.stars.notYet")]
              : []),
        ].join(" · "),
      )}"${level > mine ? ' data-locked="true"' : ""}>${level}★</button>`,
  ).join(
    "",
  )}</div><small class="ui-note fit-stars-note" role="status">${t("fighters.stars.level", { stars: mine })} · ${stars > mine ? t("fighters.stars.unlockAt", { wins: stars * FRAME_STAR_CLEARS }) : mine >= FRAME_MAX_STARS ? t("fighters.stars.max") : t("fighters.stars.clears", { have, need: (mine + 1) * FRAME_STAR_CLEARS })}</small>`;
}

function stageMarkup(view: FitView, d: FitData) {
  const e = d.economy;
  const outfit = stageOutfit(view, d);
  const selected = view.selected ? fitItem(view.selected) : undefined;
  // Something picked that this build doesn't know isn't on the stage.
  if (view.selected && !selected && !BUNDLE_BY_ID[view.selected])
    view = { ...view, selected: null };
  const frameView = selected?.slot === "frame";
  const name = CHARACTERS[view.champion].name;
  const live = stageFigure(view, d);
  const extra = frameView ? frameStarsMarkup(selected.id, view, d) : "";
  // Top: the animations that only play on the stage. (No portrait frame
  // badge: portraits are preset avatars, and the Frame slot picks frames.)
  // Low's still fighter plays only what it wears or its skin brings: with
  // neither, the button would change nothing.
  const playable = (slot: "entrance" | "victory") =>
    !d.low ||
    bringsAny({ slot, id: outfit.look[slot], skin: outfit.skin?.skin });
  const play = (slot: "entrance" | "victory", icon: "enter" | "sparkle") => {
    const label = t(`fighters.slot.${slot}`),
      own = ownSceneMark(
        slot,
        { skin: outfit.skin?.skin, worn: outfit.look[slot] },
        d.watched,
      );
    return button(label, {
      size: "s",
      icon,
      after: own?.mark,
      attrs: {
        "data-fit-play": slot,
        "aria-pressed": String(view.action === slot),
        "aria-label": own?.label,
        title: own?.label ?? label,
      },
    });
  };
  const animations = frameView
    ? ""
    : [
        playable("entrance") && play("entrance", "enter"),
        playable("victory") && play("victory", "sparkle"),
      ]
        .filter(Boolean)
        .join("");
  // Back to what you wear, while something you haven't equipped is on.
  const back = trying(view)
    ? button(t("fighters.yourLook"), {
        size: "s",
        icon: "again",
        attrs: { "data-fit-revert": true, title: t("fighters.yourLook.title") },
      })
    : "";
  const plays =
    animations || back
      ? `<span class="fit-plays">${animations}${back}</span>`
      : "";
  // Bottom: what is on the stage, Hold to compare, awakening stages.
  const focus = view.selected ?? outfit.skin?.skin ?? null;
  const info = focus ? fitItem(focus) : undefined;
  const set = view.selected ? BUNDLE_BY_ID[view.selected] : undefined;
  const state = !focus
    ? t("fighters.look.wearing")
    : e && owns(focus, d)
      ? wornIn(info?.slot ?? "champion", view, d) === focus
        ? t("fighters.state.equipped")
        : t("fighters.state.yoursTrying")
      : t("fighters.state.trying");
  const compare =
    !frameView && outfit.skin
      ? button(t("fighters.compare"), {
          icon: "swap",
          size: "s",
          attrs: {
            "data-preview-compare": "hold",
            "aria-pressed": "false",
            disabled: !d.low,
            title: t("fighters.compare.title"),
          },
        })
      : "";
  const mythic = outfit.skin && isMythic(outfit.skin.skin) && !frameView;
  const reached = mythic ? reachedStage(outfit.skin!.skin, e) : 1;
  const awaken = mythic
    ? `<span class="fit-awaken" role="group" aria-label="${t("fighters.awaken.group")}">${[
        1, 2, 3,
      ]
        .map(
          (s) =>
            `<button type="button" class="ui-btn is-s" data-fit-awaken="${s}" aria-pressed="${s === outfit.skin!.stage}" aria-label="${t(s > reached ? "fighters.awaken.showLocked" : "fighters.awaken.show", { stage: "I".repeat(s) })}"${s > reached ? ' data-locked="true"' : ""}>${"I".repeat(s)}</button>`,
        )
        .join("")}</span>`
    : "";
  const awakenNote = mythic
    ? `<small class="ui-note fit-awaken-note">${esc(awakeningNote(outfit.skin!.skin, e))}</small>`
    : "";
  const title = set
    ? bundleName(set)
    : (info?.name ?? (outfit.skin ? nameOf(outfit.skin.skin) : name));
  const sub = set
    ? setNote(set.id)
    : (info?.source ??
      (outfit.skin ? "" : t("fighters.stage.originalLook", { name })));
  const rarity =
    focus && !set ? rarityTag(rarityOf(focus, starsOf(focus, d))) : "";
  // The stage dresses up with what stands on it: the item in focus, else
  // the skin worn (fitting-room.css, "the stage by rarity").
  const stageRarity = set
    ? ""
    : focus
      ? rarityOf(focus, starsOf(focus, d))
      : "";
  // Buttons in the stage's right-hand rail beside the fighter's body, not
  // only by its head: a Mythical's awakening stages (III / II / I). Only
  // then does a phone's stage stand the fighter left of the rail
  // (themes/poster/shop-stage.css); otherwise it stands in the middle. The
  // stage picker alone decides it: Entrance and Victory are in the corner
  // above the head (owner, 15 Dec).
  const tallRail = !!awaken;
  return `<section class="ui-split-stage fit-stage${frameView ? " is-frame" : ""}${tallRail ? " has-tall-rail" : ""}" style="--el:${elVar(view.champion)}"${stageRarity ? ` data-rarity="${stageRarity}"` : ""} aria-label="${t("fighters.stage.label")}" data-fit-region="stage">${live}${plays ? `<div class="fit-stage-top">${plays}</div>` : ""}<div class="fit-stage-info"><span class="fit-row">${rarity}<span class="ui-note">${state}</span></span><b class="fit-stage-name">${esc(title)}</b>${sub ? `<small class="ui-note fit-stage-sub">${esc(sub)}</small>` : ""}${extra}${compare || awaken ? `<span class="fit-row fit-stage-tools">${compare}${awaken}</span>` : ""}${awakenNote}</div></section>`;
}
export function awakeningNote(id: string, e: Economy | null) {
  if (e?.mythicTesting) return t("fighters.awaken.testing");
  const a = e?.awakening[id];
  if (!a)
    return t("fighters.awaken.start", {
      two: AWAKENING.stage2Wins,
      three: AWAKENING.stage3Wins,
    });
  if (a.stage >= 3) return t("fighters.awaken.done", { wins: a.wins });
  return t(
    a.stage === 2 && !a.peril3
      ? "fighters.awaken.nextRaid"
      : "fighters.awaken.next",
    {
      stage: "I".repeat(a.stage),
      wins: a.wins,
      need: a.stage < 2 ? AWAKENING.stage2Wins : AWAKENING.stage3Wins,
    },
  );
}

/* --------------------------------------------------------------- head */

/**
 * Mythic Hall's tab: the short word ("Mythic") always, the rest only where
 * there is room. In a language whose short word ends the name ("Salón
 * Mítico"), the start is the part that hides. One run of text: as two
 * pieces of the tab, its gap parted names with no space ("신화 의 전당").
 */
const MYTHIC_HALL = t("fighters.section.mythic");
const MYTHIC_TAB = (() => {
  const short = t("fighters.section.mythicShort");
  const name = (words: string) => `<span>${words}</span>`;
  const more = (words: string) =>
    words ? `<span class="fit-tab-more">${esc(words)}</span>` : "";
  if (MYTHIC_HALL.startsWith(short))
    return name(`${esc(short)}${more(MYTHIC_HALL.slice(short.length))}`);
  if (MYTHIC_HALL.endsWith(short))
    return name(`${more(MYTHIC_HALL.slice(0, -short.length))}${esc(short)}`);
  return name(esc(MYTHIC_HALL));
})();
/** A cosmetic tier's word (TIER_NAMES), as the rarity tags say it. */
const tierWord = (tier: keyof typeof TIER_NAMES) =>
  rarityName(tier as RarityName);

/**
 * The Wardrobe's switch: what you own, in two tabs (owner, 16 Dec). The
 * Shop only sells and has its own place on the Lobby rail, so it shows no
 * switch; an owned item there jumps here (itemFoot's data-fit-to-wardrobe).
 */
const WARDROBE_TABS: [WardrobeTab, string][] = [
  ["wardrobe", t("fighters.outfit")],
  // My Pets (owner, 6 Dec): beside the outfit, the pets you have.
  ["pets", t("fighters.myPets")],
];
/** The Lobby rail's place a mode belongs to: the Shop, or the Wardrobe. */
export const fitPlace = (mode: FitMode): "shop" | "wardrobe" =>
  mode === "shop" ? "shop" : "wardrobe";
function headMarkup(view: FitView, d: FitData) {
  const mode =
    view.mode === "shop"
      ? ""
      : `<div class="ui-seg is-display fit-modes" role="group" aria-label="${esc(t("fighters.mode.label"))}">${WARDROBE_TABS.map(
          ([id, label]) =>
            `<button type="button" aria-pressed="${view.mode === id}" data-ui-mode="${id}">${esc(label)}${quietMark(d, (p) => p.picker === id)}</button>`,
        ).join("")}</div>`;
  const fresh = d.economy && d.seenDay !== d.economy.picks.day;
  const sections =
    view.mode === "shop"
      ? tabs(
          shopSections().map(([id, label]) => ({
            id,
            label,
            lead: id === "coins" ? coinIcon("fit-tab-coin") : undefined,
            selected: id === view.section,
            attrs: id === "today" && fresh ? { "data-new": true } : undefined,
          })),
          t("fighters.sections"),
          "section",
        )
          .replace(
            /(data-new[^>]*>[^<]*)/,
            `$1${tag(t("fighters.new"), "new")}`,
          )
          // The narrowest phones say "Mythic": five tabs beside Shop |
          // Wardrobe at 667 px (themes/poster/shop-stage.css).
          .replace(`>${esc(MYTHIC_HALL)}<`, `>${MYTHIC_TAB}<`)
      : `<span class="ui-note fit-hint">${t(view.mode === "pets" ? "fighters.myPets.hint" : "fighters.wardrobe.hint")}</span>`;
  return `<header class="ui-panel-head fit-head${view.mode === "shop" && sellsCoins() ? " has-coins" : ""}" data-fit-region="head">${mode}${sections}${iconButton("cancel", t("fighters.back"), { class: "ui-close", "data-ui-close": true })}</header>`;
}

/* ------------------------------------------------------------- tiles */

/**
 * What a Shop tile says in its corner: today's deal, or that it is new.
 * `inNewRow`: its heading says NEW for it. On a small phone the tag there
 * covered the fighter's ear and brow (23 Dec 2026).
 */
function tileCorner(id: string, d: FitData, inNewRow: boolean) {
  if (owns(id, d)) return "";
  if (id === d.economy!.picks.deal) return tag("−20%", "sale");
  return isNewArrival(id) && !inNewRow ? tag(t("fighters.new"), "new") : "";
}
function shopTile(id: string, view: FitView, d: FitData, inNewRow = false) {
  const e = d.economy!;
  const skin = CHAMPION_SKIN_BY_ID[id];
  const item = fitItem(id);
  // An id this build doesn't know (see knownItem): no tile.
  if (!item) return "";
  const worn = wornFor(id, d);
  let foot: string;
  let footKind: "default" | "ok" | "trial" | "dim" = "default";
  if (owns(id, d)) {
    foot = worn
      ? `${menuIcon("check")}${t("fighters.state.equipped")}`
      : t("fighters.look.owned");
    footKind = "ok";
  } else if (shardLocked(id, e)) {
    foot = shardsSoFar(e, skin!.champion);
    footKind = "trial";
  } else {
    // Known but with no price (a reward, never sold): say so, don't throw.
    const p = purchase(id, e);
    foot = p
      ? p.shards
        ? shardPrice(p.shards.need)
        : price(p.price, p.was)
      : t("fighters.notForSale");
    if (!p) footKind = "dim";
  }
  return itemTile({
    id,
    art: pictureOf(id, view, d, `fit-${id}`),
    name: item.name,
    sub: skin ? skinSub(skin) : SLOT_NAME[item.slot],
    rarity: rarityOf(id),
    foot,
    footKind,
    corner: tileCorner(id, d, inNewRow),
    pressed: view.selected === id,
    attrs: { "data-slot": item.slot },
  });
}
/**
 * A skin's second line: its collection where it has one (two Wombolder
 * skins are both "Bulldozer": Hero Squad and Cyber Mecha), else whose it is.
 */
const skinSub = (skin: (typeof CHAMPION_SKINS)[number]) =>
  skin.collection
    ? `${collectionName(skin.collection)} · ${CHARACTERS[skin.champion].name}`
    : t("fighters.item.skinOf", { name: CHARACTERS[skin.champion].name });
/** Rarest first: what a Shop leads with. */
const RARITY_RANK: Record<RarityName, number> = {
  mythical: 0,
  mythic: 0,
  legendary: 1,
  epic: 2,
  rare: 3,
  common: 4,
};
/**
 * The Skins grid's order. Rarest first, new arrivals leading their rarity,
 * then the catalogue's order (it used to be the catalogue's order alone:
 * the 500-coin skins sat in the middle of a fighter's page). Or cheapest
 * first, at the list price: today's deal doesn't move a skin.
 */
export function sortSkins<T extends (typeof CHAMPION_SKINS)[number]>(
  skins: readonly T[],
  sort: FitView["sort"],
  prices: ShopPriceList,
  isNew: (id: string) => boolean = isNewArrival,
): T[] {
  const fresh = new Map(skins.map((s) => [s.id, isNew(s.id)]));
  return skins
    .map((s, i) => ({ s, i }))
    .sort((x, y) =>
      sort === "price"
        ? skinPrice(x.s, prices) - skinPrice(y.s, prices) || x.i - y.i
        : RARITY_RANK[x.s.rarity] - RARITY_RANK[y.s.rarity] ||
          Number(fresh.get(y.s.id)) - Number(fresh.get(x.s.id)) ||
          x.i - y.i,
    )
    .map(({ s }) => s);
}
/** Is this item worn now (on any fighter for a skin)? */
function wornFor(id: string, d: FitData) {
  const skin = CHAMPION_SKIN_BY_ID[id];
  if (skin) return wornSkin(d.economy, skin.champion)?.skin === id;
  const item = fitItem(id);
  return !!item && item.slot !== "champion" && d.look[item.slot] === id;
}
const section = (title: string, note = "") =>
  `<div class="fit-section"><h3 class="ui-h">${esc(title)}</h3>${note}</div>`;
const grid = (tiles: string, cols = 4, cls = "") =>
  `<div class="ui-grid fit-grid${cls ? ` ${cls}` : ""}" style="--cols:${cols}">${tiles}</div>`;

function fighterRow(
  view: FitView,
  d: FitData,
  label: string,
  /** A mark on a fighter's avatar and words added to its name for screen
   * readers (Mythic Hall: whose Mythical you own). */
  mark?: (c: CharacterId) => { badge: string; say: string } | null,
) {
  return `<div class="ui-chips fit-fighters" role="group" aria-label="${esc(label)}">${FIGHTERS.map(
    (c) => {
      const m = mark?.(c);
      // A picture of each fighter, drawn once (fighterPortrait): the row is
      // rebuilt on every tap, and eighteen inline fighters cost each time.
      return `<button type="button" class="fit-fighter" data-fit-fighter="${c}" aria-pressed="${c === view.champion}" aria-label="${esc(CHARACTERS[c].name + (m?.say ? `, ${m.say}` : ""))}" style="--el:${elVar(c)}">${avatar(fighterPortrait(c, wornSkin(d.economy, c)), { element: CHARACTERS[c].element, size: 34 })}${m?.badge ?? ""}<span>${esc(CHARACTERS[c].name)}</span></button>`;
    },
  ).join("")}</div>`;
}

/* --------------------------------------------------------- shop body */

/**
 * Today's "New in the Shop": recent arrivals (shop-arrivals.ts) you don't
 * own yet, rarest first. New collections stay out of Today's Picks until
 * the database opens them (in_picks, migration 20261125120000), so without
 * this row a new collection only showed to someone who went through Skins
 * fighter by fighter. One skin per new skin collection: the one for the
 * fighter you chose (view.fighter), else the first you don't own (a
 * collection dresses all eighteen, and eighteen tiles would bury the rest).
 * Not the fighter on the stage: tapping a Daily pick of another fighter put
 * that fighter on, and the row's skins changed under your finger (owner,
 * 26 Nov). Look pieces one by one. Nothing already shown above it (the
 * deal, the picks).
 */
export function newInShop(
  view: FitView,
  d: FitData,
  isNew: (id: string) => boolean = isNewArrival,
  max = 6,
) {
  const e = d.economy;
  if (!e) return [];
  const shown = new Set([e.picks.deal, ...e.picks.items]);
  const fresh = (id: string) => isNew(id) && !owns(id, d) && !shown.has(id);
  const mine = view.fighter ?? view.champion;
  const skins = new Map<string, string>();
  for (const s of CHAMPION_SKINS) {
    if (!fresh(s.id)) continue;
    const key = s.collection ?? s.id;
    const held = skins.get(key);
    if (
      !held ||
      (s.champion === mine && CHAMPION_SKIN_BY_ID[held].champion !== mine)
    )
      skins.set(key, s.id);
  }
  const pieces = LOOK_ITEMS.filter((i) => fresh(i.id)).map((i) => i.id);
  return [...skins.values(), ...pieces]
    .map((id, i) => ({ id, i, rank: RARITY_RANK[rarityOf(id)] }))
    .sort((x, y) => x.rank - y.rank || x.i - y.i)
    .slice(0, max)
    .map(({ id }) => id);
}
/** The collections the new items come from, by name (the row's note). */
function arrivalNames(ids: string[]) {
  const names = ids
    .map(
      (id) =>
        CHAMPION_SKIN_BY_ID[id]?.collection ?? LOOK_ITEM_BY_ID[id]?.collection,
    )
    .filter((c): c is Collection => !!c)
    .map((c) => collectionName(c));
  return [...new Set(names)].join(" · ");
}

function todayBody(view: FitView, d: FitData) {
  const e = d.economy!;
  const countdown = picksCountdown();
  // Only the picks this build knows (see knownItem).
  const known = e.picks.items.filter(knownItem);
  const deal = known.find(
    (id) => id === e.picks.deal && todaysPrice(id, e, e.picks.deal) !== null,
  );
  const dealPrice = deal ? purchase(deal, e) : null;
  const dealItem = deal ? fitItem(deal) : undefined;
  let featured = "";
  if (deal && dealPrice && dealItem) {
    const p = dealPrice;
    const item = dealItem;
    const cost = p.locked
      ? `<span class="ui-tile-foot is-trial">${shardsSoFar(e, CHAMPION_SKIN_BY_ID[deal].champion)}</span>`
      : p.shards
        ? shardPrice(p.shards.need)
        : price(p.price, p.was);
    const skin = CHAMPION_SKIN_BY_ID[deal];
    featured = `<button type="button" class="fit-deal" data-ui-item="${esc(deal)}" data-slot="${esc(item.slot)}" data-rarity="${rarityOf(deal)}" aria-pressed="${view.selected === deal}"><span class="fit-deal-art">${pictureOf(deal, view, d, `fit-deal-${deal}`)}</span><span class="fit-deal-text"><span class="fit-row">${rarityTag(rarityOf(deal))}${tag(t("fighters.deal.off"), "sale")}<span class="fit-deal-timer">${timer(t("fighters.deal.ends", { time: countdown }))}</span></span><b class="fit-deal-name">${esc(item.name)}</b><small class="ui-note">${esc(`${skin ? t("fighters.item.skinOf", { name: CHARACTERS[skin.champion].name }) : item.source} · ${item.description}`)}</small><span class="fit-deal-price">${cost}</span></span></button>`;
  }
  const picks = featured ? known.filter((id) => id !== deal) : known;
  const bundles = ALL_BUNDLES.filter((b) => todaysPrice(b.id, e, null) !== null)
    .map((b) => ({
      b,
      have: b.items.filter((i) => e.owned.includes(i)).length,
    }))
    .sort((x, y) => y.have - x.have)
    .slice(0, 3);
  const left = missionCoinsLeft(e);
  const earn = `<div class="fit-earn" role="note"><b>${t("fighters.earn")}</b><span>${t("fighters.earn.pvp", { win: `<b>+${COINS.pvpWin}</b>`, loss: `<b>+${COINS.pvpLoss}</b>` })}</span><span>${t("fighters.earn.raid", { coins: `<b>+${COINS.raidClear[3]}</b>` })}</span><span>${t("fighters.earn.missions", { coins: `<b>+${MISSION_COINS.easy} / ${MISSION_COINS.medium} / ${MISSION_COINS.hard}</b>` })}</span><span class="fit-earn-left">${t("fighters.earn.left", { coins: price(left) })}</span></div>`;
  const arrivals = newInShop(view, d);
  const fresh = arrivals.length
    ? `${section(t("fighters.today.new"), `<small class="ui-note">${esc(arrivalNames(arrivals))}</small>`)}${grid(
        arrivals.map((id) => shopTile(id, view, d, true)).join(""),
        3,
        "fit-picks fit-new",
      )}`
    : "";
  const daily = picks.length
    ? `${section(t("fighters.today.picks"), timer(t("fighters.today.picksIn", { time: countdown })))}${grid(
        picks.map((id) => shopTile(id, view, d)).join(""),
        3,
        "fit-picks",
      )}`
    : "";
  // The Founder pack (iap/founder-card.ts): only where it is on sale, its
  // Restore row alone while the store gives no price.
  return `${founderCard(view.champion)}${featured}${fresh}${daily}${bundles.length ? `${section(t("fighters.today.bundles"), `<small class="ui-note">${t("fighters.today.bundlesNote")}</small>`)}${bundles.map(({ b }) => bundleRow(b.id, view, d)).join("")}` : ""}${earn}${founderRestoreRow()}`;
}
/** What a set holds, in a few words. */
export function setNote(id: string) {
  const set = BUNDLE_BY_ID[id];
  return isSkinBundle(id)
    ? t("fighters.set.skins", { n: set.items.length })
    : t("fighters.set.pieces", { n: set.items.length });
}
/**
 * The pieces a set's row and confirmation show: a Look set's five pieces;
 * a skin set's skin for the fighter you're looking at (the other seventeen
 * are the same design), so a row never draws eighteen fighters.
 */
export function setPreview(id: string, champion: CharacterId) {
  const set = BUNDLE_BY_ID[id];
  if (!isSkinBundle(id)) return set.items;
  const mine = set.items.find(
    (i) => CHAMPION_SKIN_BY_ID[i]?.champion === champion,
  );
  return mine ? [mine] : set.items.slice(0, 1);
}
function bundleRow(id: string, view: FitView, d: FitData, card = false) {
  const e = d.economy!;
  const set = BUNDLE_BY_ID[id];
  const have = set.items.filter((i) => e.owned.includes(i)).length;
  const p = purchase(id, e);
  // A set is as rare as its rarest piece (Look sets were all "epic").
  const rarity = set.items
    .map((i) => rarityOf(i))
    .reduce((a, b) => (RARITY_RANK[b] < RARITY_RANK[a] ? b : a));
  return `<button type="button" class="fit-bundle" data-ui-item="${esc(id)}" data-rarity="${rarity}" aria-pressed="${view.selected === id}"><span class="fit-bundle-art">${setPreview(
    id,
    view.champion,
  )
    .map((i) => `<span>${pictureOf(i, view, d, `fit-set-${i}`)}</span>`)
    .join(
      "",
    )}</span><span class="fit-bundle-text"><b class="ui-h">${esc(card ? collectionName(set.collection) : bundleName(set))}</b><small class="ui-note">${card ? t("fighters.set.ownedOf", { have, all: set.items.length }) : esc(t("fighters.set.owned", { note: setNote(id), have }))}</small></span><span class="fit-bundle-price">${p ? price(p.price, p.was) : `<span class="ui-tag is-ok">${menuIcon("check")}${t("fighters.set.complete")}</span>`}</span></button>`;
}
function filters(
  view: FitView,
  count: number,
  rarity: boolean,
  noun: "skin" | "mythical",
  sortable = false,
) {
  // The order, as a switch of two halves (owner's pick B, 25 Nov): both
  // orders in sight, the lit one is the order shown, one tap changes it. A
  // long toggle button used to fill a phone's row for two choices. The
  // marks are the tiles' own: the rarity diamond and the coin of a price;
  // the words show where there is room (fitting-room.css).
  const sort = sortable
    ? `<div class="ui-seg fit-sort" role="group" aria-label="${t("fighters.order")}">${(
        [
          [
            "rarity",
            t("fighters.order.rarest"),
            t("fighters.order.rarestFirst"),
            '<i class="fit-gem" aria-hidden="true"></i>',
          ],
          [
            "price",
            t("fighters.order.cheapest"),
            t("fighters.order.cheapestFirst"),
            coinIcon(),
          ],
        ] as const
      )
        .map(
          ([id, word, first, mark]) =>
            `<button type="button" data-fit-sort="${id}" aria-pressed="${view.sort === id}" aria-label="${first}" title="${first}">${mark}<span class="fit-sort-word">${word}</span></button>`,
        )
        .join("")}</div>`
    : "";
  const own = segmented(
    (
      [
        ["all", t("fighters.filter.all")],
        ["owned", t("fighters.look.owned")],
        ["unowned", t("fighters.own.not")],
      ] as const
    ).map(([id, label]) => ({ id, label, selected: view.ownership === id })),
    t("fighters.own.label"),
    "own",
  );
  const rare = rarity
    ? chips(
        [
          {
            id: "all",
            label: t("fighters.rarity.all"),
            selected: view.rarity === "all",
          },
          ...(Object.keys(RARITY_NAMES) as Rarity[]).map((id) => ({
            id,
            label: rarityName(id),
            selected: view.rarity === id,
          })),
        ],
        t("fighters.rarity.label"),
        "rarity",
      )
    : "";
  return `<div class="fit-filters${sortable ? " has-sort" : ""}">${own}${sort}${rare}<small class="ui-note fit-count" role="status">${t(`fighters.count.${noun}.${count === 1 ? "one" : "other"}`, { n: count })}</small></div>`;
}
const ownershipMatch = (id: string, view: FitView, d: FitData) =>
  view.ownership === "all" ||
  (view.ownership === "owned") === !!d.economy?.owned.includes(id);
const noMatch = () =>
  emptyState(
    t("fighters.noMatch.title"),
    t("fighters.noMatch.text"),
    button(t("fighters.noMatch.clear"), {
      icon: "cancel",
      size: "s",
      attrs: { "data-fit-reset": true },
    }),
  );
function skinsBody(view: FitView, d: FitData) {
  // A fighter with no skins in the Shop yet (the newest champions).
  if (!CHAMPION_SKINS.some((s) => s.champion === view.champion))
    return `${fighterRow(view, d, t("fighters.fighter"))}${emptyState(
      t("fighters.noSkins.title"),
      t("fighters.noSkins.text", { name: CHARACTERS[view.champion].name }),
      button(t("fighters.section.collections"), {
        icon: "sparkle",
        size: "s",
        attrs: { "data-ui-section": "collections" },
      }),
    )}`;
  // A phone held sideways has one row for the filters: ownership and the
  // order. Sorted rarest first, a fighter's 18 skins already stand grouped
  // by rarity, so the rarity chips are left to wider screens.
  const rarity = d.compact ? "all" : view.rarity;
  const skins = sortSkins(
    CHAMPION_SKINS.filter(
      (s) =>
        s.champion === view.champion &&
        ownershipMatch(s.id, view, d) &&
        (rarity === "all" || s.rarity === rarity),
    ),
    view.sort,
    pricesNow(d.economy),
  );
  // The skins come first; the collection rewards follow them. (Above the
  // grid they filled a phone's first screen: no skin showed until you
  // scrolled.)
  return `${fighterRow(view, d, t("fighters.fighter"))}${filters(view, skins.length, !d.compact, "skin", true)}${
    skins.length
      ? grid(skins.map((s) => shopTile(s.id, view, d)).join(""))
      : noMatch()
  }${collectionReward("cyber", view, d)}${
    // The Arcade frame, on the fighters with an Arcade skin.
    CHAMPION_SKINS.some(
      (s) => s.champion === view.champion && s.collection === "arcade",
    )
      ? collectionReward("arcade", view, d)
      : ""
  }`;
}
/**
 * Full-roster skin sets, in Collections with the other sets for every
 * fighter: a compact grid of cards (two or three to a row, so eleven sets
 * fit in a few rows on a phone instead of a long scroll), each shown with
 * the fighter you're trying on in its skin. Highest rarity first, newest
 * first within it; complete sets drop to the end.
 */
const SET_RANK: Record<string, number> = {
  legendary: 0,
  epic: 1,
  rare: 2,
  common: 3,
};
function skinSets(view: FitView, d: FitData) {
  const e = d.economy!;
  const rank = (id: string) =>
    SET_RANK[rarityOf(BUNDLE_BY_ID[id].items[0])] ?? 4;
  const cards = SKIN_BUNDLES.map((b, i) => ({ b, i }))
    .sort(
      (x, y) =>
        Number(todaysPrice(x.b.id, e, null) === null) -
          Number(todaysPrice(y.b.id, e, null) === null) ||
        rank(x.b.id) - rank(y.b.id) ||
        y.i - x.i,
    )
    .map(({ b }) => bundleRow(b.id, view, d, true))
    .join("");
  return `${section(t("fighters.skinSets"), `<small class="ui-note">${t("fighters.skinSets.note")}</small>`)}<div class="fit-skin-sets">${cards}</div>`;
}
/** A skin collection's reward frame: how close you are, with its picture. */
function collectionReward(
  collection: (typeof COLLECTION_FRAMES)[number]["collection"],
  view: FitView,
  d: FitData,
) {
  const e = d.economy!;
  const frame = COLLECTION_FRAMES.find((f) => f.collection === collection)!;
  const skins = CHAMPION_SKINS.filter((s) => s.collection === collection);
  const have = skins.filter((s) => e.owned.includes(s.id)).length;
  const text = e.owned.includes(frame.id)
    ? t("fighters.reward.yours", {
        frame: `<b>${esc(rewardName(frame))}</b>`,
        have,
        all: skins.length,
        collection: esc(collectionName(collection)),
      })
    : t("fighters.reward.goal", {
        frame: `<b>${esc(rewardName(frame))}</b>`,
        have,
        all: skins.length,
        collection: esc(collectionName(collection)),
      });
  return `<div class="fit-set-reward" data-fit-reward="${frame.id}"><span class="fit-set-reward-art">${pictureOf(frame.id, view, d, `fit-reward-${collection}`)}</span><p class="ui-note">${text}</p></div>`;
}
function mythicBody(view: FitView, d: FitData) {
  if (d.compact) return mythicPick(view, d);
  const e = d.economy!;
  const skins = CHAMPION_SKINS.filter(
    (s) => s.rarity === "mythical" && ownershipMatch(s.id, view, d),
  );
  const intro = e.mythicTesting
    ? `<p class="ui-note">${t("fighters.mythic.testing")}</p>`
    : shardsIntro(e);
  return `${intro}${collectionReward("void", view, d)}${filters(view, skins.length, false, "mythical")}${
    skins.length
      ? grid(skins.map((s) => mythicTile(s.id, view, d)).join(""))
      : noMatch()
  }`;
}
/**
 * Mythic Hall on a phone: the fighter row (a gold mark on those whose
 * Mythicals you all own, a ring on shards under way), then the chosen
 * fighter's Mythicals, each with its three awakening stages. One screen
 * instead of a grid of tall tiles; the row still shows where you stand
 * overall. A fighter can have two Mythicals (the Void Knight and the
 * Goldmend: mythicalsOf), so every check here reads the list.
 */
function mythicPick(view: FitView, d: FitData) {
  const e = d.economy!;
  const row = fighterRow(view, d, t("fighters.fighter"), (c) => {
    const mine = mythicalsOf(c);
    if (!mine.length) return null;
    if (mine.every((m) => e.owned.includes(m.id)))
      return {
        badge: '<i class="fit-fighter-mark is-owned" aria-hidden="true"></i>',
        say: t("fighters.mythic.owned"),
      };
    const have = shardsOf(e, c);
    if (have >= MYTHIC_SHARDS.need && !e.mythicTesting)
      return {
        badge: '<i class="fit-fighter-mark is-ready" aria-hidden="true"></i>',
        say: t("fighters.mythic.ready"),
      };
    return have > 0 && mine.some((m) => shardLocked(m.id, e))
      ? {
          badge: '<i class="fit-fighter-mark is-trial" aria-hidden="true"></i>',
          say: t("fighters.mythic.shardsSay", {
            have,
            need: MYTHIC_SHARDS.need,
          }),
        }
      : null;
  });
  const have = CHAMPION_SKINS.filter(
    (s) => s.rarity === "mythical" && e.owned.includes(s.id),
  ).length;
  const all = CHAMPION_SKINS.filter((s) => s.rarity === "mythical").length;
  const intro = e.mythicTesting
    ? `<p class="ui-note">${t("fighters.mythic.testing")}</p>`
    : shardsIntro(e, t("fighters.mythic.yoursOf", { have, all }));
  const mine = mythicalsOf(view.champion);
  if (!mine.length)
    return `${intro}${row}${emptyState(
      t("fighters.mythic.none"),
      t("fighters.mythic.noneText", { name: CHARACTERS[view.champion].name }),
    )}`;
  return `${intro}${row}${mine
    .map(
      (m) =>
        `<div class="fit-mythic-one">${mythicTile(m.id, view, d)}${mythicStages(m.id, e)}</div>`,
    )
    .join("")}${collectionReward("void", view, d)}`;
}
/** A Mythical's three awakening stages, with where you are. */
function mythicStages(id: string, e: Economy) {
  const champ = CHAMPION_SKIN_BY_ID[id]!.champion;
  const owned = e.owned.includes(id) || e.mythicTesting;
  const a = e.awakening[id];
  const wins = a?.wins ?? 0;
  const reached = owned ? reachedStage(id, e) : 0;
  const shards = shardsOf(e, champ);
  const open = shardLocked(id, e)
    ? t("fighters.mythic.shardsWith", {
        have: shards,
        need: MYTHIC_SHARDS.need,
        name: esc(CHARACTERS[champ].name),
      })
    : owned
      ? t("fighters.mythic.yours")
      : t("fighters.mythic.readyShort");
  const steps: [number, string][] = [
    [1, open],
    [2, t("fighters.mythic.stage2", { wins: AWAKENING.stage2Wins })],
    [3, t("fighters.mythic.stage3", { wins: AWAKENING.stage3Wins })],
  ];
  return `<div class="fit-mythic-stages"><ol>${steps
    .map(
      ([n, text]) =>
        `<li${n <= reached ? ' class="is-reached"' : ""}><b>${t("fighters.mythic.stage", { stage: "I".repeat(n) })}</b><small>${text}</small></li>`,
    )
    .join("")}</ol>${
    owned && !e.mythicTesting
      ? bar(wins, AWAKENING.stage3Wins, {
          label: t("fighters.mythic.awakening", {
            wins,
            need: AWAKENING.stage3Wins,
          }),
        }) +
        `<small class="ui-note">${t(a?.peril3 ? "fighters.mythic.winsRaid" : "fighters.mythic.wins", { wins, need: AWAKENING.stage3Wins })}</small>`
      : ""
  }${
    shardLocked(id, e)
      ? bar(shards, MYTHIC_SHARDS.need, {
          label: t("fighters.mythic.shardsBar", {
            have: shards,
            need: MYTHIC_SHARDS.need,
          }),
        })
      : ""
  }</div>`;
}
/**
 * Mythic Hall's one line (owner, 1 Dec: the paragraph was too much to
 * read): what unlocks a Mythical, and How to earn, which opens the details
 * (shardsGuide, in a dialog: fitting-room.ts).
 */
function shardsIntro(e: Economy, owned?: string) {
  const mine = CHAMPION_SKINS.filter(
    (s) => s.rarity === "mythical" && e.owned.includes(s.id),
  ).length;
  const all = CHAMPION_SKINS.filter((s) => s.rarity === "mythical").length;
  return `<div class="fit-shards-intro"><p class="ui-note">${t("fighters.mythic.intro", { shards: shardPrice(MYTHIC_SHARDS.need), owned: esc(owned ?? t("fighters.mythic.yoursOf", { have: mine, all })) })}</p>${button(t("fighters.mythic.howToEarn"), { icon: "help", size: "s", attrs: { "data-fit-shards-help": true } })}</div>`;
}
/**
 * How a fighter collects Void Shards (MYTHIC_SHARDS, GOLDEN_HOUR, BOUNTY,
 * MASTERY_REWARDS) and today's caps: the lines of the How to earn dialog.
 */
export function shardsGuide(e: Economy) {
  const [a, , c] = MYTHIC_SHARDS.raid;
  const today = e.shardsToday;
  return {
    lines: [
      [
        t("fighters.guide.raid"),
        t("fighters.guide.raidValue", {
          low: a,
          high: c,
          party: MYTHIC_SHARDS.party,
        }),
      ],
      [t("fighters.guide.raidTry"), `${MYTHIC_SHARDS.raidTry}`],
      [
        t("fighters.guide.spire"),
        t("fighters.guide.spireValue", {
          floor: MYTHIC_SHARDS.spireFloor,
          boss: MYTHIC_SHARDS.spireBoss,
        }),
      ],
      [
        t("fighters.guide.pvp"),
        t("fighters.guide.pvpValue", {
          win: MYTHIC_SHARDS.pvpWin,
          loss: MYTHIC_SHARDS.pvpLoss,
        }),
      ],
      [
        t("fighters.guide.golden"),
        t("fighters.guide.goldenValue", { n: GOLDEN_HOUR.shards }),
      ],
      [
        t("fighters.guide.bounty"),
        t("fighters.guide.bountyValue", { n: BOUNTY.shardsMax }),
      ],
      [
        t("fighters.guide.mastery", {
          silver: tierName("Silver"),
          gold: tierName("Gold"),
          crystal: tierName("Crystal"),
        }),
        `${MASTERY_REWARDS.Silver.shards}, ${MASTERY_REWARDS.Gold.shards}, ${MASTERY_REWARDS.Crystal.shards}`,
      ],
    ] as [string, string][],
    total: [
      t("fighters.section.today"),
      today
        ? t("fighters.guide.todayValue", {
            raid: today.raid,
            raidMax: MYTHIC_SHARDS.raidPerDay,
            pvp: today.pvp,
            pvpMax: MYTHIC_SHARDS.pvpPerDay,
          })
        : t("fighters.guide.capValue", {
            raidMax: MYTHIC_SHARDS.raidPerDay,
            pvpMax: MYTHIC_SHARDS.pvpPerDay,
          }),
    ] as [string, string],
    note: t("fighters.guide.note", {
      two: AWAKENING.stage2Wins,
      three: AWAKENING.stage3Wins,
    }),
  };
}
function mythicTile(id: string, view: FitView, d: FitData) {
  const e = d.economy!;
  const a = e.awakening[id];
  // The foot already says the trial or the price; an owned Mythical shows
  // how far it has awakened instead of whose skin it is.
  if (e.mythicTesting || !e.owned.includes(id)) return shopTile(id, view, d);
  const progress = t("fighters.mythic.progress", {
    stage: "I".repeat(a?.stage ?? 1),
    wins: a?.wins ?? 0,
    need: AWAKENING.stage3Wins,
  });
  return shopTile(id, view, d).replace(
    /<small class="ui-tile-sub">[^<]*<\/small>/,
    `<small class="ui-tile-sub">${esc(progress)}</small>`,
  );
}
/**
 * Look pieces sold on their own, outside any set (LOOK_SINGLES in shop.ts):
 * the last chip of the Collections row, with no set row and no bonus.
 */
const SINGLES = LOOK_ITEMS.filter((i) => i.collection === "singles").map(
  (i) => i.id,
);
function collectionsBody(view: FitView, d: FitData) {
  const e = d.economy!;
  const chip = (collection: FitView["collection"], items: string[]) =>
    `<button type="button" class="ui-chip" data-fit-collection="${collection}" aria-pressed="${collection === view.collection}">${esc(collectionName(collection))}<span class="ui-tag">${items.filter((i) => e.owned.includes(i)).length}/${items.length}</span></button>`;
  const picker = `<div class="ui-chips fit-collections" role="group" aria-label="${t("fighters.collections.label")}">${SHOP_BUNDLES.map(
    (b) => chip(b.collection, b.items),
  ).join("")}${SINGLES.length ? chip("singles", SINGLES) : ""}</div>`;
  const fighter = esc(CHARACTERS[view.champion].name);
  if (view.collection === "singles")
    return `<p class="ui-note">${t("fighters.collections.singles", { fighter })}</p>${picker}${grid(
      SINGLES.map((id) => shopTile(id, view, d)).join(""),
      4,
    )}${skinSets(view, d)}`;
  const set = SHOP_BUNDLES.find((b) => b.collection === view.collection)!;
  const skins = CHAMPION_SKINS.filter((c) => c.collection === set.collection);
  const have = skins.filter((c) => e.owned.includes(c.id)).length;
  const bonus = skins.length
    ? `<p class="ui-note">${t("fighters.collections.bonus", { all: skins.length, collection: esc(collectionName(set.collection)), have })}</p>`
    : "";
  return `<p class="ui-note">${t("fighters.collections.note", { fighter })}</p>${picker}${bundleRow(set.id, view, d)}${bonus}${grid(
    set.items.map((id) => shopTile(id, view, d)).join(""),
    5,
  )}${skinSets(view, d)}`;
}

/* ----------------------------------------------------- wardrobe body */

function wardrobeBody(view: FitView, d: FitData) {
  const e = d.economy!;
  const skin = shownIn("champion", view, d);
  const slots = `<div class="fit-slots" role="tablist" aria-label="${t("fighters.wardrobe.slots")}">${FIT_SLOTS.map(
    ([slot, label]) => {
      const id = shownIn(slot, view, d);
      const on = slot === view.slot;
      // Empty, a slot plays what the skin brings of its own.
      const own = id ? undefined : ownSceneIn(slot, skin);
      const rarity = id ? rarityOf(id, starsOf(id, d)) : own?.rarity;
      return `<button type="button" class="fit-slot" role="tab" aria-selected="${on}" tabindex="${on ? 0 : -1}" data-fit-slot="${slot}"${slot in view.tryOn && id !== wornIn(slot, view, d) ? ' data-changed="true"' : ""}><span class="fit-slot-art">${id ? pictureOf(id, view, d, `fit-slot-${slot}`) : slot === "champion" ? originalThumbnail(view.champion) : (own?.picture ?? "<i>—</i>")}</span><small>${esc(label)}</small><b class="${rarity ? "" : "is-none"}"${rarity ? ` data-rarity="${rarity}"` : ""}>${esc(id ? nameOf(id) : slot === "champion" ? t("fighters.wardrobe.original") : (own?.name ?? t("fighters.wardrobe.none")))}</b>${quietMark(d, (p) => p.picker === "wardrobe" && p.slot === slot)}</button>`;
    },
  ).join("")}</div>`;
  // What is new leads, in today's order; Original or None stays first.
  const items = newFirst(ownedFor(view.slot, view.champion, e, d.progress), d);
  const worn = wornIn(view.slot, view, d);
  // The tile for what is tried on in this slot is pressed (undefined: none).
  const tried =
    view.slot in view.tryOn ? (view.tryOn[view.slot] ?? null) : undefined;
  const fighter = CHARACTERS[view.champion].name;
  const own = ownSceneIn(view.slot, skin);
  const ownsOwn = !!own && owns(skin!, d);
  const equipped = `${menuIcon("check")}${t("fighters.state.equipped")}`;
  const plain =
    view.slot === "champion"
      ? itemTile({
          id: "original",
          art: originalThumbnail(view.champion),
          name: t("fighters.look.original"),
          sub: t("fighters.wardrobe.always"),
          foot: worn ? t("fighters.look.owned") : equipped,
          footKind: "ok",
          pressed: tried === null,
        })
      : itemTile({
          id: "none",
          art: own?.picture ?? `<i class="fit-none" aria-hidden="true">—</i>`,
          name: own?.name ?? t(`fighters.slot.none.${view.slot as WornSlot}`),
          sub: t(own ? "fighters.wardrobe.own" : "fighters.wardrobe.takeItOff"),
          rarity: own?.rarity,
          foot: !worn ? equipped : ownsOwn ? t("fighters.look.owned") : "",
          footKind: "ok",
          pressed: tried === null,
        });
  const tiles = items
    .map((i) => {
      const stars = starsOf(i.id, d);
      const isWorn = worn === i.id;
      return itemTile({
        id: i.id,
        corner: itemMark(d, i.id),
        art: pictureOf(i.id, view, d, `fit-own-${i.id}`, frameItemPortrait),
        name: i.name,
        // A boss frame's stars are on its picture (phones hide this line).
        sub: i.source,
        rarity: rarityOf(i.id, stars),
        foot: isWorn ? equipped : t("fighters.look.owned"),
        footKind: "ok",
        pressed: tried === i.id,
        attrs: { "data-slot": i.slot },
      });
    })
    .join("");
  // Owned items only (owner's decision 3); the rest are in the Shop.
  const missing =
    view.slot === "champion"
      ? CHAMPION_SKINS.filter(
          (s) => s.champion === view.champion && !e.owned.includes(s.id),
        ).length
      : LOOK_ITEMS.filter(
          (i) => i.slot === view.slot && !e.owned.includes(i.id),
        ).length;
  const more =
    view.slot === "champion"
      ? t("fighters.slot.more.champion", { n: missing, fighter })
      : t(`fighters.slot.more.${view.slot}`, { n: missing });
  const noSkins =
    view.slot === "champion" &&
    !CHAMPION_SKINS.some((s) => s.champion === view.champion);
  const moreTile = `<button type="button" class="ui-tile fit-more" data-fit-more="${noSkins ? "skin" : view.slot}"><span class="ui-tile-art">${menuIcon("shop")}</span><span class="ui-rarity is-none"></span><b class="ui-tile-name">${t("fighters.wardrobe.more")}</b><small class="ui-tile-sub">${esc(noSkins ? t("fighters.wardrobe.noSkinsYet", { fighter }) : missing ? more : t("fighters.wardrobe.seeNew"))}</small><span class="ui-tile-foot is-dim">${t("fighters.wardrobe.openShop")}</span></button>`;
  const heading =
    view.slot === "champion"
      ? t("fighters.wardrobe.skins", { fighter })
      : SLOT_NAME[view.slot];
  // Whose new skin it is.
  const newSkin = (c: CharacterId) => {
    const theirs = (p: ItemPlace) =>
      p.picker === "wardrobe" && p.slot === "champion" && p.champion === c;
    const badge = quietMark(d, theirs);
    return badge
      ? { badge, say: holdsNew(d, theirs) ? t("fighters.new") : "" }
      : null;
  };
  return `${newPastEdges(fighterRow(view, d, t("fighters.fighter"), newSkin))}${slots}${section(heading, `<small class="ui-note">${t("fighters.wardrobe.owned", { n: items.length + (view.slot === "champion" || ownsOwn ? 1 : 0) })}</small>`)}${own ? ownSceneNote(own, !!shownIn(view.slot, view, d)) : ""}${grid(plain + tiles + moreTile)}${!items.length ? `<p class="ui-note fit-empty-note">${view.slot === "frame" || view.slot === "aura" ? t("fighters.wardrobe.emptyRaid") : t("fighters.wardrobe.empty")}</p>` : ""}`;
}

/* -------------------------------------------------------- action bar */

function footArt(id: string, view: FitView, d: FitData) {
  return `<span class="fit-foot-art">${pictureOf(id, view, d, `fit-foot-${id}`)}</span>`;
}
const footText = (title: string, note: string, top = "") =>
  `<span class="fit-foot-text">${top}<b class="ui-h">${esc(title)}</b><small class="ui-note">${note}</small></span>`;
const status =
  '<p class="fit-status ui-note" role="status" aria-live="polite"></p>';

/** The bar's cart button: its count, and its total where there is room. */
function cartButton(view: FitView, d: FitData) {
  const bill = cartBill(view, d);
  const count = bill.lines.length;
  return `<button type="button" class="ui-btn fit-cart-btn" data-fit-cart aria-pressed="${!!view.cart}" aria-label="${esc(t(count === 1 ? "fighters.cart.aria.one" : "fighters.cart.aria.other", { n: count, coins: n(bill.total) }))}" title="${t("fighters.cart.title")}"><i class="fit-cart-icon">${menuIcon("cart")}<b class="fit-cart-count">${count}</b></i><span class="fit-cart-sum">${price(bill.total)}</span></button>`;
}
/** The Shop's bar, with the cart's button before its own when it has one. */
function shopFoot(view: FitView, d: FitData) {
  const bar = itemFoot(view, d);
  if (!cartShown(view, d)) return bar;
  const cart = cartButton(view, d);
  // (An idle bar folds away on phones: with a cart it is not idle.)
  const shown = bar
    .replace(" data-idle", "")
    .replace(
      '<footer class="ui-panel-foot"',
      '<footer class="ui-panel-foot" data-cart',
    );
  // Beside the bar's buttons, not one of them: an icon, it keeps its own
  // size where they share the widest label's.
  return shown.includes('<div class="ui-actions">')
    ? shown.replace(
        '<div class="ui-actions">',
        `${cart}<div class="ui-actions">`,
      )
    : shown.replace(/<\/footer>$/, `${cart}</footer>`);
}
/** A cart line's picture in its square: a set shows its piece on the stage. */
export function cartArt(id: string, view: FitView, d: FitData) {
  const shown = BUNDLE_BY_ID[id] ? setPreview(id, view.champion)[0] : id;
  return `<span class="fit-cart-art">${pictureOf(shown, view, d, `fit-cart-${id}`)}</span>`;
}
/** One line of the cart: the item (or set), its price, and Take off. */
function cartRow(line: CartLine, view: FitView, d: FitData) {
  const set = BUNDLE_BY_ID[line.id];
  const item = fitItem(line.id);
  const name = nameOf(line.id);
  const sub = set
    ? t(
        isSkinBundle(line.id)
          ? "fighters.cart.setSkins"
          : "fighters.cart.setPieces",
        {
          n: set.items.filter((i) => !d.economy!.owned.includes(i)).length,
          pct: Math.round(set.discount * 100),
        },
      )
    : item?.slot === "champion"
      ? item.source
      : t("fighters.cart.slotEveryone", { slot: SLOT_NAME[item!.slot] });
  const rarity = set ? "" : rarityTag(rarityOf(line.id, starsOf(line.id, d)));
  const tier = set ? "set" : rarityOf(line.id, starsOf(line.id, d));
  return `<li class="fit-cart-row" data-fit-cart-line="${esc(line.id)}" data-rarity="${tier}">${cartArt(line.id, view, d)}<span class="fit-cart-text">${rarity}<b class="fit-cart-name">${esc(name)}</b><small class="ui-note">${esc(sub)}</small></span><span class="fit-cart-price">${price(line.price, line.was)}</span>${iconButton("cancel", t("fighters.cart.takeOff", { name }), { class: "fit-cart-remove", "data-fit-uncart": line.id })}</li>`;
}
/**
 * The cart, in the catalogue's place: the stage beside it still shows the
 * whole outfit. What is on the stage but can't be bought here is named
 * under the lines, so nothing tried on goes missing from the bill unsaid.
 */
function cartBody(view: FitView, d: FitData) {
  const bill = cartBill(view, d);
  const count = bill.lines.length;
  const inCart = new Set(bill.lines.flatMap((l) => l.slots));
  const elsewhere = FIT_SLOTS.map(([slot]) => view.tryOn[slot])
    .filter(
      (id, i): id is string =>
        !!id && knownItem(id) && !owns(id, d) && !inCart.has(FIT_SLOTS[i][0]),
    )
    .map((id) =>
      isMythic(id)
        ? t("fighters.cart.shards", { name: nameOf(id) })
        : t("fighters.cart.notCoins", { name: nameOf(id) }),
    );
  const head = `<div class="fit-cart-head">${button(t("fighters.cart.keep"), { size: "s", icon: "back", attrs: { "data-fit-cart-back": true } })}<b class="ui-h fit-cart-title">${t(count === 1 ? "fighters.cart.heading.one" : "fighters.cart.heading.other", { n: count })}</b></div>`;
  const list = count
    ? `<ul class="fit-cart-list" aria-label="${t("fighters.cart.title")}">${bill.lines.map((l) => cartRow(l, view, d)).join("")}</ul>`
    : emptyState(t("fighters.cart.empty"), t("fighters.cart.emptyText"));
  const note = elsewhere.length
    ? `<p class="ui-note fit-cart-note">${esc(t("fighters.cart.also", { list: elsewhere.join(" · ") }))}</p>`
    : `<p class="ui-note fit-cart-note">${t("fighters.cart.free")}</p>`;
  return `<div class="fit-cart">${head}${list}${note}</div>`;
}
/** The cart's bar: the outfit's fighter, the bill, and Buy all. */
function cartFoot(view: FitView, d: FitData) {
  const bill = cartBill(view, d);
  const count = bill.lines.length;
  const outfit = stageOutfit(view, d);
  const art = `<span class="fit-foot-art">${fighterPortrait(view.champion, outfit.skin)}</span>`;
  const top = `<small class="fit-foot-count">${t("fighters.cart.title")}</small>`;
  const note = bill.unlimited
    ? t("fighters.testingCoins")
    : bill.short
      ? t("fighters.needCoins", { n: n(bill.short) })
      : t("fighters.haveAfter", {
          balance: n(bill.balance),
          after: n(bill.after),
        });
  const buy = button(t("fighters.cart.buyAll"), {
    kind: "primary",
    after: price(bill.total),
    disabled: !count || bill.short > 0,
    attrs: {
      "data-fit-buy-all": true,
      title: bill.short
        ? t("fighters.needCoins", { n: n(bill.short) })
        : undefined,
    },
  });
  return actionBar(
    `${art}${footText(t(count === 1 ? "fighters.cart.items.one" : "fighters.cart.items.other", { n: count }), note, top)}${status}`,
    bill.short ? shortActions(t("fighters.earn"), buy) : actions(buy),
  );
}
function itemFoot(view: FitView, d: FitData) {
  const e = d.economy;
  const id = view.selected;
  if (!e || !id)
    // Nothing picked yet: an action bar with nothing to act on, which
    // phones fold away (data-idle, ui/components.css).
    return actionBar(
      `${footText(t("fighters.foot.try"), t("fighters.foot.tryNote"))}${status}`,
      "",
    ).replace(
      '<footer class="ui-panel-foot"',
      '<footer class="ui-panel-foot" data-idle',
    );
  const set = BUNDLE_BY_ID[id];
  const p = purchase(id, e);
  const name = nameOf(id);
  if (set) {
    const info = footText(
      name,
      p
        ? t("fighters.foot.setNote", { note: setNote(id) })
        : t("fighters.foot.ownAll"),
    );
    return actionBar(
      `${info}${status}`,
      p
        ? buyActions(id, p)
        : actions(
            button(t("fighters.set.complete"), {
              icon: "check",
              disabled: true,
            }),
          ),
    );
  }
  const item = fitItem(id);
  if (!item) return itemFoot({ ...view, selected: null }, d);
  const art = footArt(id, view, d);
  const top = rarityTag(rarityOf(id, starsOf(id, d)));
  if (owns(id, d)) {
    // The worn Mythical at another reached stage: Equip saves that stage.
    const restage =
      wornFor(id, d) &&
      isMythic(id) &&
      view.tryOn.champion === id &&
      pendingChanges(view, d).some((c) => c.slot === "champion");
    const worn = wornFor(id, d) && !restage;
    return actionBar(
      `${art}${footText(name, worn ? t("fighters.state.equipped") : t("fighters.foot.inCollection"), top)}${status}`,
      actions(
        // The Shop only sells (owner, 16 Dec): what you own is worn in the
        // Wardrobe. One button there, on this item: Equip puts it on as it
        // goes; one already worn just opens it. (The Wardrobe's own bar
        // saves its changes: wardrobeFoot.)
        button(t(worn ? "fighters.wardrobe" : "fighters.equip"), {
          kind: worn ? undefined : "ok",
          icon: "wardrobe",
          attrs: {
            "data-fit-to-wardrobe": id,
            "data-fit-to-wardrobe-equip": worn ? undefined : true,
          },
        }),
      ),
    );
  }
  if (!p)
    return actionBar(
      `${art}${footText(name, t("fighters.notForSale"), top)}${status}`,
      "",
    );
  if (p.locked) {
    const c = CHAMPION_SKIN_BY_ID[id].champion;
    return actionBar(
      `${art}${footText(name, t("fighters.foot.shardsAs", { have: shardsOf(e, c), need: MYTHIC_SHARDS.need, name: esc(CHARACTERS[c].name) }), top)}${status}`,
      actions(
        button(t("fighters.playAs", { name: CHARACTERS[c].name }), {
          icon: "enter",
          attrs: { "data-fit-play-as": c },
        }),
      ),
    );
  }
  const note = p.shards
    ? p.unlimited
      ? t("fighters.testingShards")
      : t("fighters.foot.unlockWith", {
          name: esc(CHARACTERS[CHAMPION_SKIN_BY_ID[id].champion].name),
        })
    : p.unlimited
      ? t("fighters.testingCoins")
      : p.short
        ? t("fighters.needCoins", { n: n(p.short) })
        : p.was
          ? t("fighters.foot.was", {
              was: `<s>${n(p.was)}</s>`,
              price: n(p.price),
            })
          : t("fighters.foot.free");
  return actionBar(
    `${art}${footText(item.name, note, top)}${status}`,
    buyActions(id, p),
  );
}
function buyActions(id: string, p: NonNullable<ReturnType<typeof purchase>>) {
  const buy = button(p.shards ? t("fighters.unlock") : t("fighters.buy"), {
    kind: "primary",
    after: p.shards ? shardPrice(p.shards.need) : price(p.price),
    disabled: p.short > 0,
    attrs: {
      "data-fit-buy": id,
      title: p.short ? t("fighters.needCoins", { n: n(p.short) }) : undefined,
    },
  });
  return p.short ? shortActions(t("fighters.earn"), buy) : actions(buy);
}
function wardrobeFoot(view: FitView, d: FitData) {
  const changes = pendingChanges(view, d);
  const away = notOwnedTryOns(view, d);
  const fighter = CHARACTERS[view.champion].name;
  const list = changes
    .map((c) => {
      const label = SLOT_NAME[c.slot];
      // Nothing worn is what the skin of then, or of now, brings of its own.
      const none = (skin: string | null) =>
        c.slot === "champion"
          ? t("fighters.wardrobe.original")
          : (ownSceneIn(c.slot, skin)?.name ?? t("fighters.wardrobe.none"));
      const to = c.to ? nameOf(c.to) : none(shownIn("champion", view, d));
      if (c.from === c.to && c.stage)
        return t("fighters.change.stage", {
          slot: label,
          stage: "I".repeat(c.stage),
        });
      return t("fighters.change.to", {
        slot: label,
        from: c.from ? nameOf(c.from) : none(wornIn("champion", view, d)),
        to,
      });
    })
    .join(" · ");
  const note = changes.length
    ? list
    : away.length
      ? t(
          away.length === 1
            ? "fighters.foot.away.one"
            : "fighters.foot.away.other",
          { names: away.map(nameOf).join(", ") },
        )
      : t("fighters.foot.tryEquip");
  const outfit = stageOutfit(view, d);
  const art = `<span class="fit-foot-art">${fighterPortrait(view.champion, outfit.skin)}</span>`;
  // How many changes above the fighter's name, as the Shop's bar puts the
  // rarity above the item's: "Voltkit · no changes" on one line was cut to
  // "VOLTKI…" on a 667 px phone, where the note under it is hidden.
  const count = changes.length
    ? t(
        changes.length === 1
          ? "fighters.foot.changes.one"
          : "fighters.foot.changes.other",
        { n: changes.length },
      )
    : t("fighters.foot.noChanges");
  const top = `<small class="fit-foot-count"${changes.length ? ' data-changes="true"' : ""}>${count}</small>`;
  return actionBar(
    `${art}${footText(fighter, esc(note), top)}${status}`,
    actions(
      button(t("fighters.revert"), {
        icon: "again",
        disabled: !Object.keys(view.tryOn).length,
        attrs: { "data-fit-revert": true },
      }),
      button(t("fighters.equip"), {
        kind: "ok",
        icon: "check",
        disabled: !changes.length,
        attrs: { "data-fit-save": true },
      }),
    ),
  );
}

/* ------------------------------------------------------------ the screen */

export interface FitParts {
  stage: string;
  head: string;
  body: string;
  foot: string;
}
const onCoins = (view: FitView) =>
  view.mode === "shop" && view.section === "coins";
export function fittingRoomParts(view: FitView, d: FitData): FitParts {
  const e = d.economy;
  // The Shop's Pets tab and My Pets: the pet on the stage, its own
  // catalogue and action bar.
  const place =
    view.mode === "pets"
      ? "mine"
      : view.mode === "shop" && view.section === "pets"
        ? "shop"
        : null;
  if (place) {
    const pd = {
      pets: d.pets,
      petsAt: d.petsAt,
      economy: e,
      loading: d.petsLoading,
      problem: d.petsProblem,
      fresh: d.fresh,
      led: d.led,
    };
    const shown = place === "mine" ? petsManageView(view, pd) : view;
    return {
      stage: petStageMarkup(shown, pd),
      head: headMarkup(view, d),
      body: `<div class="ui-panel-body fit-body" data-fit-region="body" data-mode="${view.mode}" data-section="pets">${petsBody(view, pd, place)}</div>`,
      foot: petsFoot(view, pd, place).replace(
        '<footer class="ui-panel-foot"',
        '<footer class="ui-panel-foot" data-fit-region="foot"',
      ),
    };
  }
  if (onCoins(view)) {
    // No fighter to try anything on, and no item to buy: the packs take the
    // whole width, the tabs stay where they are.
    const { corner, packs } = coinTab(!!view.coinsFrom);
    return {
      stage: `<div class="ui-split-stage" data-fit-region="stage">${corner}</div>`,
      head: headMarkup(view, d),
      body: `<div class="ui-panel-body fit-body" data-fit-region="body" data-mode="shop" data-section="coins">${packs}</div>`,
      foot: "",
    };
  }
  const cart = !!e && view.mode === "shop" && !!view.cart;
  let body: string;
  if (!e)
    body = d.loading
      ? `<p class="ui-note" role="status">${t("fighters.loading")}</p>`
      : emptyState(
          t("fighters.unavailable"),
          d.problem || t("fighters.unavailable.text"),
          button(t("fighters.tryAgain"), {
            icon: "again",
            size: "s",
            attrs: { "data-fit-retry": true },
          }),
        );
  else if (view.mode === "wardrobe") body = wardrobeBody(view, d);
  else if (view.cart) body = cartBody(view, d);
  else
    body = {
      today: todayBody,
      skins: skinsBody,
      mythic: mythicBody,
      collections: collectionsBody,
      // (Drawn above, with its own stage and action bar.)
      pets: () => "",
      coins: () => "",
    }[view.section](view, d);
  // With coins loaded, a problem is the raid rewards: it only matters for
  // what the Wardrobe lists.
  const warn =
    e && d.problem && view.mode === "wardrobe"
      ? `<p class="fit-warning" role="alert">${esc(d.problem)}</p>`
      : "";
  return {
    // The cart's stage is the whole outfit on the fighter, even when the
    // last thing picked was a frame (shown large on its own otherwise).
    stage: stageMarkup(cart ? { ...view, selected: null } : view, d),
    head: headMarkup(view, d),
    body: `<div class="ui-panel-body fit-body" data-fit-region="body"${attrs({ "data-mode": view.mode, "data-section": view.mode === "shop" ? (cart ? "cart" : view.section) : view.slot })}>${warn}${body}</div>`,
    foot: (view.mode === "wardrobe"
      ? wardrobeFoot(view, d)
      : cart
        ? cartFoot(view, d)
        : shopFoot(view, d)
    ).replace(
      '<footer class="ui-panel-foot"',
      '<footer class="ui-panel-foot" data-fit-region="foot"',
    ),
  };
}
/** The screen's name, as the Lobby rail says it: the Shop or the Wardrobe. */
export const fitTitle = (mode: FitMode) =>
  t(fitPlace(mode) === "shop" ? "fighters.shop" : "fighters.wardrobe");
/** The whole screen: the stage beside the catalogue, in one panel. */
export function fittingRoomMarkup(view: FitView, d: FitData) {
  const p = fittingRoomParts(view, d);
  const places = view.places
    ? fitPlacesMarkup(fitPlace(view.mode), quietMark(d, inWardrobe))
    : "";
  return `<section class="ui-panel is-split fit-room${places ? " has-places" : ""}${onCoins(view) ? " is-coins" : ""}" role="dialog" aria-label="${fitTitle(view.mode)}" data-fit-mode="${view.mode}">${places}${p.stage}<div class="ui-split-main">${p.head}${p.body}${p.foot}</div></section>`;
}
