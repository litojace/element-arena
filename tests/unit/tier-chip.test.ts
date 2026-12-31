import { afterEach, describe, expect, it } from "vitest";
import { setLocale } from "../../apps/client/src/i18n";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { tierChip, titleTierChip } from "../../apps/client/src/tier-chip";
import {
  cosmeticTier,
  type CosmeticTier,
} from "../../packages/shared/src/cosmetic-tier";
import { titleTier } from "../../packages/shared/src/title-tier";

// The rarity chip on a new reward's card said "EPIC" in every language, over
// a button that was translated.
const LANGS = ["en", "es", "vi", "zh-Hans", "ja", "ko"] as const;
const ITEM = "galaxy-aura";
const TITLE = "Mountain Conqueror";

describe("the rarity chip", () => {
  afterEach(() => setLocale("en"));

  for (const lang of LANGS)
    it(`says an item's and a title's rarity in ${lang}`, async () => {
      await setLocale(lang);
      const word = (tier: CosmeticTier) =>
        MESSAGES[lang][
          `fighters.rarity.${tier === "mythic" ? "mythical" : tier}`
        ];
      expect(tierChip(ITEM)).toContain(`>${word(cosmeticTier(ITEM))}<`);
      expect(titleTierChip(TITLE)).toContain(`>${word(titleTier(TITLE))}<`);
    });
});
