import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { OVER_CLOTHES } from "../../apps/client/src/champion-redesign/over-clothes";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  type CreaturePart,
  creatureLayers,
} from "../../apps/client/src/creature-design";
import { drawClassic } from "./classic-cast";
import { isRedrawn } from "./redrawn-mythicals";

drawClassic();
beforeEach(() => useRedesign("terradon", POLISHED.terradon!));
afterEach(() => useRedesign("terradon", null));

/** The transforms the first piece over the clothes is drawn under. */
function placed(part: CreaturePart, dir: "down" | "left", skin?: string) {
  const { layers } = creatureLayers(
    "terradon",
    dir,
    "normal",
    skin ? { skin } : undefined,
  );
  const open: string[] = [];
  for (const [tag] of layers[part].matchAll(/<g\b[^>]*>|<\/g>/g)) {
    if (tag === `<g ${OVER_CLOTHES}>`)
      return open.filter((g) => g.includes("transform"));
    if (tag === "</g>") open.pop();
    else open.push(tag);
  }
  return null;
}

// Lifted over the costume, the stones on Terradon's shoulders lost the body's
// scale: a sixth bigger and higher than on its own look, half under the chin.
describe("the stones on Terradon's shoulders", () => {
  // One drawn anew as a whole costume has shoulders of its own.
  const skins = CHAMPION_SKINS.filter(
    (s) => s.champion === "terradon" && !isRedrawn(s.id),
  );
  it.each(skins.map((s) => s.id))(
    "sit in %s where its own look has them",
    (skin) => {
      expect(placed("body", "down")).toHaveLength(1);
      expect(placed("body", "down", skin)).toEqual(placed("body", "down"));
    },
  );
  it("sit so in profile too, over the Astral Court's mantle", () => {
    expect(placed("shoulder", "left")).toHaveLength(1);
    expect(placed("shoulder", "left", "terradon-astral-court")).toEqual(
      placed("shoulder", "left"),
    );
  });
});
