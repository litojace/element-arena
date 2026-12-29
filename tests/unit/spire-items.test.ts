import { afterEach, describe, expect, it } from "vitest";
import { cosmeticTier } from "../../packages/shared/src/cosmetic-tier";
import {
  JOURNEY_ITEM_BY_ID,
  REWARD_ITEMS,
} from "../../packages/shared/src/journey";
import {
  PET_SKIN_BY_ID,
  PET_SPECIES_IDS,
} from "../../packages/shared/src/pets";
import { LOOK_ITEM_BY_ID } from "../../packages/shared/src/shop";
import {
  SPIRE_ITEMS,
  drawnSpireItems,
  nextSpirePrize,
  spireItemsAt,
} from "../../packages/shared/src/spire-items";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { setLocale } from "../../apps/client/src/i18n";
import { spirePrizes } from "../../apps/client/src/spire/prizes";

const drawnAll = SPIRE_ITEMS.map((i) => ({ ...i, drawn: true }));

describe("the Spire's seven prizes", () => {
  it("gives one at each zone's top floor, as the plan lists them", () => {
    const plan = SPIRE_ITEMS.filter(
      (i) => i.slot !== "pet-look" || i.species === PET_SPECIES_IDS[0],
    ).map((i) => [i.floor, i.slot, i.rarity]);
    expect(plan).toEqual([
      [10, "frame", "rare"],
      [20, "pet-look", "epic"],
      [30, "entrance", "epic"],
      [40, "aura", "epic"],
      [50, "victory", "legendary"],
      [60, "frame", "legendary"],
      [70, "victory", "mythical"],
    ]);
  });

  it("gives the pet's look for every species at once", () => {
    expect(
      SPIRE_ITEMS.flatMap((i) => (i.slot === "pet-look" ? [i.species] : [])),
    ).toEqual([...PET_SPECIES_IDS]);
  });

  it("is never on sale, and has an id nothing else uses", () => {
    expect(new Set(SPIRE_ITEMS.map((i) => i.id)).size).toBe(SPIRE_ITEMS.length);
    for (const i of SPIRE_ITEMS) expect(LOOK_ITEM_BY_ID[i.id]).toBeUndefined();
  });

  it("shows players a prize only once it is drawn", () => {
    for (const i of SPIRE_ITEMS) {
      const known =
        i.slot === "pet-look"
          ? i.id in PET_SKIN_BY_ID
          : REWARD_ITEMS.some((r) => r.id === i.id) &&
            i.id in JOURNEY_ITEM_BY_ID;
      expect(known, `${i.id}: drawn is ${i.drawn}`).toBe(i.drawn);
    }
    expect(spireItemsAt(10)).toEqual(
      drawnSpireItems().filter((i) => i.floor === 10),
    );
    expect(spireItemsAt(20, drawnAll)).toHaveLength(PET_SPECIES_IDS.length);
    expect(spireItemsAt(15, drawnAll)).toEqual([]);
  });

  it("wears its rarity", () => {
    expect(cosmeticTier("spire-stairwell-frame")).toBe("rare");
    expect(cosmeticTier("pet-quillpup-tiny-climber")).toBe("epic");
    expect(cosmeticTier("spire-summit-victory")).toBe("mythic");
  });

  it("has its name and line in all six languages, before its art comes", () => {
    for (const [lang, lines] of Object.entries(MESSAGES))
      for (const i of SPIRE_ITEMS) {
        const key = `shop.${i.slot === "pet-look" ? "pet" : "reward"}.${i.id}`;
        const words = lines as Record<string, string>;
        expect(words[key], `${lang} ${key}`).toBeTruthy();
        expect(words[`${key}.text`], `${lang} ${key}.text`).toContain(
          String(i.floor),
        );
        if (lang !== "en") continue;
        expect(words[key]).toBe(i.name);
        expect(words[`${key}.text`]).toBe(i.description);
      }
  });
});

describe("what a climb gave, on the results screen", () => {
  afterEach(() => setLocale("en"));
  const ids = [
    "spire-stairwell-frame",
    ...PET_SPECIES_IDS.map((s) => `pet-${s}-tiny-climber`),
  ];
  it("tells each thing once, the pet's look too", () => {
    expect(
      spirePrizes(ids, drawnAll).map(({ name, note, color }) => [
        name,
        note,
        color,
      ]),
    ).toEqual([
      ["Stairwell frame", "Portrait frame", "var(--r-rare)"],
      ["Tiny Climber", "Pet look", "var(--r-epic)"],
    ]);
  });
  it("leaves out what this build can't draw", () => {
    expect(spirePrizes(["spire-of-tomorrow"], drawnAll)).toEqual([]);
    expect(spirePrizes(ids)).toHaveLength(
      new Set(
        drawnSpireItems()
          .filter((i) => ids.includes(i.id))
          .map((i) => i.name),
      ).size,
    );
  });
});

describe("the next prize in sight", () => {
  it("is the nearest one above your highest floor, its pieces together", () => {
    expect(nextSpirePrize(0, drawnAll)).toMatchObject({
      floor: 10,
      items: [{ id: "spire-stairwell-frame" }],
    });
    expect(nextSpirePrize(10, drawnAll)).toMatchObject({ floor: 20 });
    expect(nextSpirePrize(19, drawnAll)!.items).toHaveLength(
      PET_SPECIES_IDS.length,
    );
    expect(nextSpirePrize(70, drawnAll)).toBeUndefined();
  });
  it("skips what isn't out yet", () => {
    const frameWaits = drawnAll.map((i) =>
      i.floor === 10 ? { ...i, drawn: false } : i,
    );
    expect(nextSpirePrize(0, frameWaits)?.floor).toBe(20);
  });
});
