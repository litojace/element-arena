import { describe, expect, it } from "vitest";
import { ART_IN_RIG, RIG_TALL } from "../../scripts/series/engine/rig-size";
import {
  AS_IN_THE_BAG,
  NUTS_FOR,
} from "../../scripts/series/episodes/ep2/cast/held-nut";
import { NUT_SIZE } from "../../scripts/series/props/arms";
import {
  IN_BAG,
  ON_ITS_OWN,
  sizeOfNut,
} from "../../scripts/series/props/nut-size";

describe("a chestnut in a paw of episode 2", () => {
  /** In heights of whoever holds it: the paw's nut, and the bag's. */
  const held = (big: number) =>
    (sizeOfNut(ON_ITS_OWN).wide * NUT_SIZE * big) / NUTS_FOR;
  const inBag = (sizeOfNut(IN_BAG).wide * ART_IN_RIG) / RIG_TALL;

  it("is as wide as those in the bag, within a twentieth", () => {
    expect(held(AS_IN_THE_BAG) / inBag).toBeGreaterThan(0.95);
    expect(held(AS_IN_THE_BAG) / inBag).toBeLessThan(1.05);
  });
  it("was not at the old size", () => {
    expect(held(1) / inBag).toBeGreaterThan(1.05);
  });
});
