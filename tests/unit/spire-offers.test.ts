/**
 * Which cards a climber is dealt (packages/shared/src/spire-offers.ts): the
 * rares now and then, three of them after an elite, always a card that fits,
 * and only ordinary ones for a build that doesn't know the rares.
 */
import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "../../packages/shared/src/index";
import {
  SPIRE_BLESSINGS,
  SPIRE_COMMON_IDS,
  type SpireBlessings,
} from "../../packages/shared/src/spire";
import {
  SPIRE_PAIRS,
  SPIRE_RARE_IDS,
  holdsPair,
  pairCompletedBy,
} from "../../packages/shared/src/spire-rares";
import {
  SPIRE_RARE_CHANCE,
  kitHeals,
  spireCardFits,
  spireOffer,
  spireRaresFor,
} from "../../packages/shared/src/spire-offers";

const SEEDS = Array.from({ length: 400 }, (_, i) => i * 7919 + 1);
const all = SPIRE_RARE_IDS;
const isRare = (id: keyof typeof SPIRE_BLESSINGS) => !!SPIRE_BLESSINGS[id].rare;

describe("the Spire's cards", () => {
  it("are three different ones, the same for the same climb, choice and seat", () => {
    for (const seed of SEEDS)
      for (const allRare of [false, true]) {
        const deal = { seed, deal: 6, seat: 1, rares: all, allRare };
        const three = spireOffer(deal);
        expect(new Set(three).size).toBe(3);
        expect(spireOffer(deal)).toEqual(three);
      }
  });
  it("hold a rare now and then", () => {
    const dealt = SEEDS.flatMap((seed) =>
      [2, 3, 4, 5].map((deal) =>
        spireOffer({ seed, deal, seat: 0, rares: all, owned: { focus: 1 } }),
      ),
    );
    for (const three of dealt)
      expect(three.filter(isRare).length).toBeLessThanOrEqual(1);
    const share =
      dealt.filter((three) => three.some(isRare)).length / dealt.length;
    expect(share).toBeGreaterThan(SPIRE_RARE_CHANCE - 0.05);
    expect(share).toBeLessThan(SPIRE_RARE_CHANCE + 0.05);
  });
  it("hold no rare in a climb's first choice", () => {
    for (const seed of SEEDS)
      expect(
        spireOffer({ seed, deal: 2, seat: 0, rares: all }).some(isRare),
      ).toBe(false);
  });
  it("are three rares after an elite, with half of a pair among them", () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const three = spireOffer({
        seed,
        deal: 6,
        seat: 0,
        rares: all,
        allRare: true,
      });
      expect(three.every(isRare)).toBe(true);
      expect(three.some((id) => SPIRE_PAIRS.some((p) => p.rare === id))).toBe(
        true,
      );
      three.forEach((id) => seen.add(id));
    }
    expect([...seen].sort()).toEqual([...all].sort());
  });
  it("after an elite, offer the rare that completes a pair right away", () => {
    for (const pair of SPIRE_PAIRS)
      for (const seed of SEEDS.slice(0, 100))
        expect(
          spireOffer({
            seed,
            deal: 6,
            seat: 0,
            rares: all,
            allRare: true,
            owned: { [pair.common]: 1 },
          }),
        ).toContain(pair.rare);
  });
  it("after an elite, offer every rare still left to one who holds most of them", () => {
    for (let held = 1; held <= all.length; held++)
      for (const seed of SEEDS.slice(0, 100)) {
        const owned = Object.fromEntries(
          all.slice(0, held).map((id) => [id, 1]),
        );
        const deal = { seed, deal: 6, seat: 0, rares: all, owned };
        const three = spireOffer({ ...deal, allRare: true });
        expect(new Set(three).size).toBe(3);
        expect(three.filter(isRare)).toHaveLength(
          Math.min(3, all.length - held),
        );
      }
  });
  it("keep offering a pair's missing half until it is taken", () => {
    for (const pair of SPIRE_PAIRS)
      for (const seed of SEEDS)
        expect(
          spireOffer({
            seed,
            deal: 8,
            seat: 2,
            rares: all,
            owned: { [pair.rare]: 1 },
          }),
        ).toContain(pair.common);
  });
  it("always hold a card that fits what the climber has", () => {
    for (const seed of SEEDS) {
      const owned: SpireBlessings = {};
      for (let deal = 2; deal <= 10; deal++) {
        const three = spireOffer({
          seed,
          deal,
          seat: 0,
          rares: all,
          owned,
          allRare: deal === 6,
        });
        if (deal > 2 && deal !== 6)
          expect(three.some((id) => spireCardFits(id, owned))).toBe(true);
        // The worst luck: they never take the one that fits.
        const pick = three.find((id) => !spireCardFits(id, owned)) ?? three[0];
        owned[pick] = (owned[pick] ?? 0) + 1;
      }
    }
  });
  it("never hold a rare for a build that doesn't know them, elite or not", () => {
    for (const seed of SEEDS)
      for (const allRare of [false, true])
        for (const id of spireOffer({
          seed,
          deal: 6,
          seat: 0,
          rares: [],
          allRare,
        }))
          expect(SPIRE_COMMON_IDS).toContain(id);
  });
  it("never offer a rare twice, nor one that would do nothing", () => {
    for (const seed of SEEDS)
      expect(
        spireOffer({
          seed,
          deal: 6,
          seat: 0,
          rares: all,
          allRare: true,
          owned: { domino: 1, finish: 1 },
        }).filter((id) => id === "domino" || id === "finish"),
      ).toEqual([]);
    expect(spireRaresFor({ heal: false, pet: false })).not.toContain(
      "overflow",
    );
    expect(spireRaresFor({ heal: false, pet: false })).not.toContain("buddy");
    expect(spireRaresFor({ heal: true, pet: true })).toEqual(all);
  });
  it("leave out Rally for someone climbing alone, even one they could stack", () => {
    const rally = (alone: boolean) =>
      SEEDS.filter((seed) =>
        spireOffer({
          seed,
          deal: 4,
          seat: 0,
          alone,
          owned: { rally: 1 },
        }).includes("rally"),
      ).length;
    expect(rally(true)).toBe(0);
    expect(rally(false)).toBeGreaterThan(0);
  });
  it("know which kits heal", () => {
    const healers = (Object.keys(CHARACTERS) as CharacterId[]).filter((id) =>
      kitHeals(CHARACTERS[id]),
    );
    expect(healers.length).toBeGreaterThan(2);
    expect(healers.length).toBeLessThan(18);
  });
});

describe("the pairs", () => {
  it("each join one ordinary blessing and one rare", () => {
    for (const p of SPIRE_PAIRS) {
      expect(isRare(p.common)).toBe(false);
      expect(isRare(p.rare)).toBe(true);
      expect(holdsPair({ [p.common]: 1 }, p.id)).toBe(false);
      expect(holdsPair({ [p.common]: 1, [p.rare]: 1 }, p.id)).toBe(true);
      expect(pairCompletedBy(p.rare, { [p.common]: 2 })?.id).toBe(p.id);
      expect(pairCompletedBy(p.common, { [p.rare]: 1 })?.id).toBe(p.id);
      expect(pairCompletedBy(p.common, {})).toBeUndefined();
      // Another stack of a half they hold completes nothing.
      expect(
        pairCompletedBy(p.common, { [p.common]: 1, [p.rare]: 1 }),
      ).toBeUndefined();
    }
  });
});
