// The finale's prizes (docs/story-rewards.md, "The finale"): what its last
// stage gives can be drawn and named before it is won, is never on sale,
// and is made by the migration that lets the server give it.
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import {
  FIRST_NOTE,
  PET_SKINS,
  petStateOf,
} from "../../packages/shared/src/pets";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { FINALE_T5 } from "../../packages/shared/src/story/chapters/finale";
import { titleTier } from "../../packages/shared/src/title-tier";
import { setLocale } from "../../apps/client/src/i18n";
import { itemFacts } from "../../apps/client/src/item-preview";
import {
  FIT_SLOTS,
  ownedFor,
} from "../../apps/client/src/screens/fitting-room-view";
import { petsBody } from "../../apps/client/src/screens/pets-view";
import { rewardBits } from "../../apps/client/src/story/world/reward-view";

const MIGRATION = readFileSync(
  "supabase/migrations/20261223220000_story_finale_prizes.sql",
  "utf8",
);
const { items = [], titles = [] } = FINALE_T5.firstClear;

beforeAll(() => setLocale("en"));

describe("the finale's prizes", () => {
  it("are an aura, an entrance, a pet's look and a title", () => {
    expect(items).toHaveLength(3);
    expect(titles).toHaveLength(1);
  });

  it.each(items.map((i) => i.id))("%s: shown, named and never sold", (id) => {
    expect(rewardBits(FINALE_T5.firstClear)).toContain(`data-wm-item="${id}"`);
    expect(itemFacts(id).name).not.toBe(id);
    expect(
      [...LOOK_ITEMS, ...PET_SKINS].map((sold): string => sold.id),
    ).not.toContain(id);
    expect(MIGRATION).toMatch(new RegExp(`\\('${id}',[^)]*, 0, false\\)`));
  });

  it("the title is Legendary, here and in the database", () => {
    expect(titleTier(titles[0]!.id)).toBe("legendary");
    expect(MIGRATION).toMatch(
      new RegExp(`\\('${titles[0]!.id}',[^)]*'legendary'\\)`),
    );
  });

  it("are in the Wardrobe and the Pets rooms only once they are yours", () => {
    const wardrobe = (owned: string[]) =>
      FIT_SLOTS.flatMap(([slot]) =>
        ownedFor(slot, "voltkit", { owned, looks: {} } as never, null),
      ).map((i) => i.id);
    const pets = (skins: string[], place: "shop" | "mine") =>
      petsBody(
        { petSpecies: "sproutling" },
        {
          pets: petStateOf({
            pets: { sproutling: { adopted: true, trialUsed: true } },
            active: "sproutling",
            skins,
          }),
          economy: null,
        },
        place,
      );
    const worn = items.map((i) => i.id).filter((id) => id !== FIRST_NOTE.id);
    expect(wardrobe([])).toEqual([]);
    expect(wardrobe(worn)).toEqual(expect.arrayContaining(worn));
    for (const place of ["shop", "mine"] as const) {
      expect(pets([], place)).not.toContain(FIRST_NOTE.id);
      expect(pets([FIRST_NOTE.id], place)).toContain(FIRST_NOTE.id);
    }
  });
});
