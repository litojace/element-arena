import { shownBossWords } from "../../packages/shared/src/boss-shown-names";
import { describe, expect, it } from "vitest";
import { CHARACTERS, FIGHTER_IDS } from "@arena/shared";
import { setLocale } from "../../apps/client/src/i18n";
import { achievementWords } from "../../packages/shared/src/achievements/look-items";
import { SPIRE_ITEMS } from "../../packages/shared/src/spire-items";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import {
  ALL_BUNDLES,
  CHAMPION_SKINS,
  COLLECTION_NAMES,
  LOOK_ITEMS,
} from "../../packages/shared/src/shop";
import { REWARD_ITEMS, SEASON_THEMES } from "../../packages/shared/src/journey";
import { RAID_REWARDS } from "../../packages/shared/src/raid";
import { PET_SKIN_BY_ID, classicPetSkin } from "../../packages/shared/src/pets";
import { ARCADE_EVENTS } from "../../packages/shared/src/arcade";
import { TITLE_TIER_ROWS } from "../../packages/shared/src/title-tier";
import {
  cosmeticName,
  cosmeticText,
  rewardTextKey,
  skinTextKey,
  titleKey,
  titleName,
} from "../../apps/client/src/cosmetic-names";

// The Shop's items and every cosmetic's name in six languages
// (i18n/areas/shop/). The data lives in packages/shared and is translated
// here by id: each English line must still be the data's own words, or a
// player in another language reads the name of an item that changed. A new
// skin, Look piece, reward, pet skin or title fails here until it has its
// line (and i18n.test.ts then asks for it in every language).
const en = MESSAGES.en as Record<string, string>;
const shopKeys = Object.keys(en).filter((k) => k.startsWith("shop."));
// Titles that are names (rank tiers), the raid area's, or built from a
// fighter's name (shop.title.mastery).
const OWN_TITLES = TITLE_TIER_ROWS.filter(
  (r) => r.source !== "raid" && r.source !== "rank" && r.source !== "mastery",
);

describe("shop lines follow the shared data", () => {
  it("names every collection as the data does", () => {
    for (const [id, name] of Object.entries(COLLECTION_NAMES))
      expect(en[`shop.collection.${id}`], id).toBe(name);
  });

  it("has every champion skin's name and line, word for word", () => {
    for (const s of CHAMPION_SKINS) {
      expect(en[`shop.skin.${s.id}`], s.id).toBe(s.name);
      expect(en[skinTextKey(s)], s.id).toBe(s.description);
    }
  });

  it("keeps a collection's shared line only where every skin shares it", () => {
    for (const k of shopKeys.filter((k) => k.endsWith(".skinText"))) {
      const c = k.split(".")[2];
      const skins = CHAMPION_SKINS.filter((s) => s.collection === c);
      expect(skins.length, c).toBeGreaterThan(1);
      for (const s of skins) expect(s.description, s.id).toBe(en[k]);
    }
  });

  it("has every Look piece's name and line", () => {
    for (const i of LOOK_ITEMS) {
      expect(en[`shop.look.${i.id}`], i.id).toBe(i.name);
      expect(en[`shop.look.${i.id}.text`], i.id).toBe(i.description);
    }
  });

  it("has every Journey and collection reward, and each season", () => {
    for (const i of REWARD_ITEMS) {
      expect(en[`shop.reward.${i.id}`], i.id).toBe(i.name);
      expect(en[rewardTextKey(i.id)], i.id).toBe(i.description);
    }
    for (const [id, s] of Object.entries(SEASON_THEMES))
      expect(en[`shop.season.${id}`], id).toBe(s.name);
  });

  it("tells each season's aura, entrance and finale apart in every language", () => {
    const ids = Object.keys(SEASON_THEMES).flatMap((theme) => [
      `season-${theme}-aura`,
      `season-${theme}-entrance`,
      `season-${theme}-victory`,
    ]);
    for (const [lang, lines] of Object.entries(MESSAGES)) {
      const texts = ids.map(
        (id) => (lines as Record<string, string>)[rewardTextKey(id)],
      );
      expect(new Set(texts).size, `${lang}: ${texts}`).toBe(ids.length);
    }
  });

  it("gives a season's piece with no line of its own its kind's", () => {
    expect(rewardTextKey("season-aurora-frame")).toBe(
      "shop.reward.season-frame.text",
    );
    expect(rewardTextKey("season-aurora-entrance")).toBe(
      "shop.reward.season-aurora-entrance.text",
    );
  });

  it("names every weekly arcade", () => {
    for (const [id, a] of Object.entries(ARCADE_EVENTS))
      expect(en[`shop.arcade.${id}`], id).toBe(a.name);
  });

  it("has every pet skin's name (classic: the species') and line", () => {
    for (const s of Object.values(PET_SKIN_BY_ID)) {
      const classic = s.id === classicPetSkin(s.species);
      expect(`shop.pet.${s.id}` in en, s.id).toBe(!classic);
      if (!classic) expect(en[`shop.pet.${s.id}`], s.id).toBe(s.name);
      expect(en[`shop.pet.${s.id}.text`], s.id).toBe(s.description);
    }
  });

  it("has every title outside ranks and raids, and builds mastery ones", () => {
    const seen = new Map<string, string>();
    for (const r of OWN_TITLES) {
      const key = titleKey(r.name);
      expect(seen.get(key) ?? r.name, `${key} is two titles`).toBe(r.name);
      seen.set(key, r.name);
      expect(en[key], r.name).toBe(shownBossWords(r.name));
      expect(titleName(r.name)).toBe(shownBossWords(r.name));
    }
    for (const r of TITLE_TIER_ROWS.filter((r) => r.source === "mastery"))
      expect(titleName(r.name), r.name).toBe(r.name);
    for (const id of FIGHTER_IDS)
      expect(titleName(`${CHARACTERS[id].name} Master`)).toBe(
        `${CHARACTERS[id].name} Master`,
      );
  });

  it("shows a renamed raid title by its raid name, in every language", async () => {
    const names: Record<string, string> = {
      Wingbreaker: "raid.reward.wingbreaker",
      "Lone Phoenix": "raid.reward.lone-phoenix",
    };
    try {
      for (const lang of Object.keys(MESSAGES) as (keyof typeof MESSAGES)[]) {
        await setLocale(lang);
        for (const [old, key] of Object.entries(names))
          expect(titleName(old), `${lang} ${old}`).toBe(
            (MESSAGES[lang] as Record<string, string>)[key],
          );
      }
    } finally {
      await setLocale("en");
    }
  });

  it("gives every item a name and line by id, and every set a name", () => {
    const ids = [
      ...CHAMPION_SKINS.map((s) => s.id),
      ...LOOK_ITEMS.map((i) => i.id),
      ...REWARD_ITEMS.map((i) => i.id),
      ...Object.keys(PET_SKIN_BY_ID),
    ];
    for (const id of ids) {
      expect(cosmeticName(id), id).toBeTruthy();
      expect(cosmeticText(id), id).toBeTruthy();
    }
    for (const b of ALL_BUNDLES)
      expect(cosmeticName(b.id), b.id).toContain(
        COLLECTION_NAMES[b.collection],
      );
  });

  it("keeps no line for an item that is gone", () => {
    const wanted = new Set<string>([
      ...Object.keys(COLLECTION_NAMES).map((c) => `shop.collection.${c}`),
      ...CHAMPION_SKINS.flatMap((s) => [`shop.skin.${s.id}`, skinTextKey(s)]),
      ...LOOK_ITEMS.flatMap((i) => [
        `shop.look.${i.id}`,
        `shop.look.${i.id}.text`,
      ]),
      ...REWARD_ITEMS.flatMap((i) => [
        `shop.reward.${i.id}`,
        rewardTextKey(i.id),
      ]),
      ...Object.keys(SEASON_THEMES).map((s) => `shop.season.${s}`),
      ...Object.keys(ARCADE_EVENTS).map((a) => `shop.arcade.${a}`),
      ...Object.values(PET_SKIN_BY_ID).flatMap((s) => [
        ...(s.id === classicPetSkin(s.species) ? [] : [`shop.pet.${s.id}`]),
        `shop.pet.${s.id}.text`,
      ]),
      ...OWN_TITLES.map((r) => titleKey(r.name)),
      // The Spire's prizes and the achievements' have their words before
      // their art.
      ...achievementWords().flatMap((i) => [
        `shop.reward.${i.id}`,
        `shop.reward.${i.id}.text`,
      ]),
      ...SPIRE_ITEMS.map(
        (i) => `shop.${i.slot === "pet-look" ? "pet" : "reward"}.${i.id}`,
      ).flatMap((key) => [key, `${key}.text`]),
    ]);
    const data = shopKeys.filter((k) =>
      /^shop\.(collection|skin|look|reward|season|arcade|pet|title)\./.test(k),
    );
    const stale = data.filter(
      (k) =>
        !wanted.has(k) && k !== "shop.title.mastery" && k !== "shop.title.tier",
    );
    expect(stale).toEqual([]);
  });

  // The Wardrobe lists the sold and the earned auras together.
  it("gives no two auras one name, in any language", () => {
    const keys = (items: { id: string; slot: string }[], area: string) =>
      items.filter((i) => i.slot === "aura").map((i) => `${area}.${i.id}`);
    const auras = [
      ...keys(LOOK_ITEMS, "shop.look"),
      ...keys(REWARD_ITEMS, "shop.reward"),
      ...keys(RAID_REWARDS, "raid.reward"),
    ];
    for (const [lang, lines] of Object.entries(MESSAGES)) {
      const names = auras.map((k) => (lines as Record<string, string>)[k]);
      const twice = auras.filter((_, i) => names.indexOf(names[i]) !== i);
      expect(twice, lang).toEqual([]);
    }
  });

  it("translates each language's every shop line", () => {
    for (const [lang, lines] of Object.entries(MESSAGES)) {
      if (lang === "en") continue;
      const missing = shopKeys.filter(
        (k) => !(lines as Record<string, string>)[k],
      );
      expect(missing, lang).toEqual([]);
    }
  });
});
