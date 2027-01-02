/**
 * What the Shop and the Wardrobe are about (fitting-room-view.ts draws them):
 * the screen's state (FitView), what it is given (FitData), every item with
 * its name, whose it is, whether it is worn, its price today and its picture.
 * Rules only: no screen markup, no DOM, no network.
 */
import { raidRewardDescription, raidRewardName, bossName } from "../raid-words";
import { ownSceneIn } from "./own-scene-slot";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  CHAMPION_SKINS,
  CHAMPION_SKIN_BY_ID,
  LOOK_ITEMS,
  LOOK_ITEM_BY_ID,
  MYTHIC_SHARDS,
  MYTHIC_TRIAL_WINS,
  SHOP_BUNDLES,
  BUNDLE_BY_ID,
  isSkinBundle,
  itemListPrice,
  shopPrice,
  type Collection,
  type ChampionLook,
  type Economy,
  type Rarity,
} from "../../../../packages/shared/src/shop";
import {
  RAID_COSMETICS,
  RAID_REWARDS,
  bossClears,
  frameStars,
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
import { cosmeticTier } from "../../../../packages/shared/src/cosmetic-tier";
import { type SkinLook } from "../creature-design";
import { avatarImage, frameItemPortrait, framePortrait } from "../portraits";
import { itemPicture } from "../shop-ui";
import { pricesNow } from "./price-list";
import { type PetsView } from "./pets-view";
import type { PetState } from "../../../../packages/shared/src/pets";
import { shardPrice, type RarityName } from "../ui/components";
import { t, type MessageKey } from "../i18n";
import { type NewMarks } from "../new-marks/marks";

/* ------------------------------------------------------------- the model */

/** The fitting room's three places: buy, dress your fighter, your pets. */
export type FitMode = "shop" | "wardrobe" | "pets";
/** The Wardrobe's two tabs: the outfit, and My Pets. */
export type WardrobeTab = Exclude<FitMode, "shop">;
export type ShopSection = "today" | "skins" | "mythic" | "collections" | "pets";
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
export const FIGHTERS = Object.keys(CHARACTERS) as CharacterId[];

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
  /** The cart's line chosen: on the stage, and what the bar's Buy buys. */
  cartPick?: string;
  /** What was just taken out of the cart, and where it stood: Undo. */
  cartUndo?: { id: string; at: number };
  /**
   * Its own Shop | Wardrobe tabs down the left side: where no Lobby rail
   * stands beside it, over the Plaza (fit-places.ts).
   */
  places?: boolean;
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
  /** What is in the cart, newest first: ids (cart/cart-store.ts). */
  cart?: readonly string[];
  /** Low graphics: a still fighter instead of the live rig. */
  low?: boolean;
  /** Today's picks seen already (the NEW tag on Today goes). */
  seenDay?: string;
  /** The sale's mark on the tab that has it: waiting, or fading out. */
  saleTab?: "on" | "gone";
  /** The Shop itself hasn't been opened for it yet. */
  saleShop?: boolean;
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
export const nameOf = (id: string) =>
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
export function stageOf(id: string, view: FitView, d: FitData) {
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

export const n = (v: number) => v.toLocaleString("en-US");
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
export const shardsSoFar = (e: Economy, c: CharacterId) =>
  shardPrice(shardsOf(e, c), MYTHIC_SHARDS.need);
/** An item's price today (null once owned), on the list of the moment. */
export const todaysPrice = (id: string, e: Economy, deal: string | null) =>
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
/** Rarest first: what a Shop leads with. */
export const RARITY_RANK: Record<RarityName, number> = {
  mythical: 0,
  mythic: 0,
  legendary: 1,
  epic: 2,
  rare: 3,
  common: 4,
};
/** A set is as rare as its rarest piece (Look sets were all "epic"). */
export const setRarity = (id: string) =>
  BUNDLE_BY_ID[id].items
    .map((i) => rarityOf(i))
    .reduce((a, b) => (RARITY_RANK[b] < RARITY_RANK[a] ? b : a));
export const starsOf = (id: string, d: FitData) =>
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
