import { describe, expect, it } from "vitest";
import {
  ACHIEVEMENT_MILESTONES,
  ACHIEVEMENT_SECTION_GIFTS,
} from "../../packages/shared/src/achievements/catalogue";
import { ACHIEVEMENT_ITEMS } from "../../packages/shared/src/achievements/items";
import { achievementWords } from "../../packages/shared/src/achievements/look-items";
import { cosmeticTier } from "../../packages/shared/src/cosmetic-tier";
import { JOURNEY_ITEM_BY_ID } from "../../packages/shared/src/journey";
import { LOOK_ITEM_BY_ID } from "../../packages/shared/src/shop";
import { fitItem } from "../../apps/client/src/screens/fitting-room-view";
import { MESSAGES } from "../../apps/client/src/i18n/all";

const looks = achievementWords();

describe("what the achievements give to wear", () => {
  it("shows players a piece only once it is drawn", () => {
    expect(looks.length).toBeGreaterThan(10);
    for (const i of looks)
      expect(i.id in JOURNEY_ITEM_BY_ID, `${i.id}: drawn is ${i.drawn}`).toBe(
        i.drawn,
      );
  });

  it("is never on sale, and wears the rarity its table says", () => {
    for (const { id, tier } of ACHIEVEMENT_ITEMS) {
      expect(LOOK_ITEM_BY_ID[id]).toBeUndefined();
      expect(cosmeticTier(id)).toBe(tier);
    }
  });

  it("says in the Wardrobe that achievements gave it", () => {
    for (const i of looks.filter((i) => i.drawn))
      expect(fitItem(i.id)?.source, i.id).toBe(
        MESSAGES.en["fighters.item.achievementReward"],
      );
  });

  it("has its name and line in all six languages, before its art comes", () => {
    for (const [lang, lines] of Object.entries(MESSAGES))
      for (const i of looks) {
        const key = `shop.reward.${i.id}`;
        const words = lines as Record<string, string>;
        expect(words[key], `${lang} ${key}`).toBeTruthy();
        expect(words[`${key}.text`], `${lang} ${key}.text`).toBeTruthy();
        if (lang !== "en") continue;
        expect(words[key]).toBe(i.name);
        expect(words[`${key}.text`]).toBe(i.description);
      }
  });

  it("tells the number of medals its milestone asks for", () => {
    for (const { medals, item } of ACHIEVEMENT_MILESTONES) {
      if (!item || !looks.some((i) => i.id === item.id)) continue;
      for (const [lang, lines] of Object.entries(MESSAGES))
        expect(
          (lines as Record<string, string>)[`shop.reward.${item.id}.text`],
          `${lang} ${item.id}`,
        ).toContain(String(medals));
    }
  });

  it("names the section that gives a frame", () => {
    for (const { section, items } of ACHIEVEMENT_SECTION_GIFTS)
      for (const id of items ?? [])
        expect(
          looks.find((i) => i.id === id)?.description.toLowerCase(),
        ).toContain(`finish every ${section.replace("-", " ")} achievement`);
  });
});
