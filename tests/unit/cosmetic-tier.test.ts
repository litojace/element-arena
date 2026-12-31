import { expect, it } from "vitest";
import {
  cosmeticTier,
  knownTier,
  tierRank,
} from "../../packages/shared/src/cosmetic-tier";
import {
  CUP_FRAME,
  JOURNEY_ITEM_BY_ID,
} from "../../packages/shared/src/journey";
import { RAID_REWARDS } from "../../packages/shared/src/raid";
import {
  CHAMPION_SKIN_BY_ID,
  CHAMPION_SKINS,
  LOOK_ITEMS,
  lookPrice,
} from "../../packages/shared/src/shop";
import { STICKER_PACKS } from "../../packages/shared/src/stickers";
import {
  SHOP_PRICES,
  SHOP_PRICES_1X,
} from "../../packages/shared/src/shop-prices";

it("shop pieces follow their rarity, and pricier sets rank higher", () => {
  expect(cosmeticTier("candy-colours")).toBe("common");
  expect(cosmeticTier("candy-frame")).toBe("rare");
  expect(cosmeticTier("winter-frame")).toBe("epic");
  expect(cosmeticTier("galaxy-frame")).toBe("mythic");
  // Within a slot, a higher tier always costs more.
  for (const slot of ["frame", "aura", "entrance", "victory", "skin"]) {
    const pieces = LOOK_ITEMS.filter((i) => i.slot === slot);
    for (const a of pieces)
      for (const b of pieces)
        if (tierRank(cosmeticTier(a.id)) > tierRank(cosmeticTier(b.id)))
          for (const list of [SHOP_PRICES, SHOP_PRICES_1X])
            expect(lookPrice(a, list), `${a.id} vs ${b.id}`).toBeGreaterThan(
              lookPrice(b, list),
            );
  }
});

it("a champion's skin has its own rarity, not Common", () => {
  expect(CHAMPION_SKINS.length).toBeGreaterThan(400);
  for (const { id } of CHAMPION_SKINS) {
    const { rarity } = CHAMPION_SKIN_BY_ID[id];
    expect(cosmeticTier(id), id).toBe(
      rarity === "mythical" ? "mythic" : rarity,
    );
  }
});

it("no item there is falls through to Common", () => {
  const ids = [
    ...CHAMPION_SKINS.map((s) => s.id),
    ...LOOK_ITEMS.map((i) => i.id),
    ...RAID_REWARDS.map((r) => r.id),
    ...Object.keys(JOURNEY_ITEM_BY_ID),
    ...STICKER_PACKS.map((p) => p.item),
    CUP_FRAME.id,
  ];
  expect(ids.filter((id) => !knownTier(id))).toEqual([]);
});

it("boss rewards follow how hard they are, and boss frames climb with stars", () => {
  expect(cosmeticTier("mountainborn")).toBe("rare"); // first clear
  expect(cosmeticTier("cragbound")).toBe("epic"); // 5 clears
  expect(cosmeticTier("cragstone")).toBe("legendary"); // 10 clears
  expect(cosmeticTier("mountain-aura")).toBe("legendary"); // no downs
  expect(cosmeticTier("rockslide-flex")).toBe("legendary"); // feat
  expect(cosmeticTier("conqueror")).toBe("epic");
  expect(cosmeticTier("conqueror", 3)).toBe("legendary");
  expect(cosmeticTier("conqueror", 5)).toBe("mythic");
});

it("journey rewards follow their level (Lv 55–100 Mythical); season pieces are Epic", () => {
  expect(cosmeticTier("wayfarer-frame")).toBe("rare"); // level 10
  expect(cosmeticTier("meteor-finale")).toBe("epic"); // level 35
  expect(cosmeticTier("astral-aura")).toBe("legendary"); // level 45
  // Lv 55–100: the endgame set is Mythical.
  for (const id of [
    "prism-frame",
    "nova-entrance",
    "solar-aura",
    "eclipse-finale",
    "prismatic-laurel",
    "element-master-frame",
  ])
    expect(cosmeticTier(id), id).toBe("mythic");
  expect(cosmeticTier("season-ember-frame")).toBe("epic");
  expect(cosmeticTier("season-ember-entrance")).toBe("epic");
  // An id from a newer version than this one.
  expect(knownTier("unknown")).toBeUndefined();
  expect(cosmeticTier("unknown")).toBe("common");
});
