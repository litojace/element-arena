import { describe, expect, it } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { frontPartOrder } from "../../apps/client/src/art/creature-part-order";
import { tailoredFor } from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored";

/**
 * What a champion hugs before its body lies over the costume (owner, 28 Dec:
 * Pyranda's raincoat covered its chestnut from the front). How much of it shows
 * is measured in tests/visual/held-from-every-side.spec.ts.
 */
const HELD = /<g data-held="1">[\s\S]*?<\/g>/g;
const inFront = (id: "pyranda" | "tidefin", skin: string | null) =>
  creatureLayers(id, "down", "normal", skin ? { skin, stage: 1 } : null).layers;
const skinsOf = (id: string) =>
  CHAMPION_SKINS.filter((s) => s.champion === id).map((s) => s.id);

/** Costumes made to keep the chestnut (the brief of 28 Dec names them). */
const KEPT = [
  "wayfarer",
  "moonlit-tea",
  "astral-court",
  "hon-viet",
  "hero-squad",
  "rainy-day",
  "chestnut-grove",
  "street-vendor",
].map((skin) => `pyranda-${skin}`);

describe("the chestnut in Pyranda's paws", () => {
  it.each(KEPT)("is kept by %s, once", (skin) => {
    expect(inFront("pyranda", skin).armL.match(HELD)).toHaveLength(1);
  });
  // The paw's layer lies over the body's, with all that is worn there.
  it.each(skinsOf("pyranda"))("has nothing of %s's over it", (skin) => {
    expect(inFront("pyranda", skin).body).not.toMatch(HELD);
    const order = frontPartOrder("pyranda");
    expect(order.indexOf("armL")).toBeGreaterThan(order.indexOf("body"));
  });
});

it("leaves the belt of Tidefin's blade under its coats", () => {
  for (const skin of skinsOf("tidefin")) {
    const body = inFront("tidefin", skin).body,
      belt = body.match(HELD)?.at(-1);
    if (!belt || !tailoredFor(skin)) continue;
    expect(body.endsWith(`${belt}</g>`), skin).toBe(false);
  }
});
