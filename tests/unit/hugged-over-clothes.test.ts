import { describe, expect, it } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { tailoredFor } from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored";

/**
 * What a champion hugs before its body lies over the costume (owner, 28 Dec:
 * Pyranda's raincoat covered its chestnut from the front). How much of it shows
 * is measured in tests/visual/held-from-every-side.spec.ts.
 */
const HELD = /<g data-held="1">[\s\S]*?<\/g>/g;
const bodyInFront = (id: "pyranda" | "tidefin", skin: string | null) =>
  creatureLayers(id, "down", "normal", skin ? { skin, stage: 1 } : null).layers
    .body;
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
    expect(bodyInFront("pyranda", skin).match(HELD)).toHaveLength(1);
  });
  it.each(skinsOf("pyranda"))("has nothing of %s's over it", (skin) => {
    const body = bodyInFront("pyranda", skin),
      held = body.match(HELD)?.at(-1);
    if (!held) return;
    expect(body.slice(body.lastIndexOf(held) + held.length)).toMatch(
      /^(<\/g>)*$/,
    );
  });
});

it("leaves the belt of Tidefin's blade under its coats", () => {
  for (const skin of skinsOf("tidefin")) {
    const body = bodyInFront("tidefin", skin),
      belt = body.match(HELD)?.at(-1);
    if (!belt || !tailoredFor(skin)) continue;
    expect(body.endsWith(`${belt}</g>`), skin).toBe(false);
  }
});
