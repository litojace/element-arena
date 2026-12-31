import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  creatureLayers,
  creatureParts,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { profilePartOrder } from "../../apps/client/src/creature-profile";
import { isOnTheWing } from "../../apps/client/src/skins/carry-strap";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { drawOlder } from "./older-drawing";

// A skin's back piece (a cape, a pack, a fan of swords) is worn on the back
// (CLAUDE.md, "Layer each piece by where it really is in each view"): behind
// the body from the front and the side, over it from behind. Pieces are
// drawn for the "wings" layer, and go on "backpiece" for the champions whose
// own wings aren't a back layer (creature-design BACK_PIECE_LAYER).
// Mystowl's wings are its folded near wing, over the body in profile, so its
// Psi Core pack and its Oracle's cape and swords showed over its chest from
// the side until it joined (12 Dec).
const SKIN_PIECE = /skin-accessory|skin-awakening/;
/**
 * Whether a layer has a piece worn on the back. What is tied onto a wing itself
 * (Mystowl's star map: skins/carry-strap.ts, onTheWing) isn't: it lies wherever
 * the wing does, or it would stay in the air as the wing lifts.
 */
const wornOnBack = (layer: string) =>
  layer
    .split(/(?=<g class="skin-(?:accessory|awakening))/)
    .some((piece) => SKIN_PIECE.test(piece) && !isOnTheWing(piece));
const BACK_LAYERS: CreaturePart[] = ["wings", "backpiece"];
const DIRS = ["down", "left", "right", "up"] as const;

/** Every look that puts something on a back layer: [champion, skin, stage]. */
const LOOKS = CHAMPION_SKINS.flatMap((s) => {
  const art = SKIN_ART[s.id];
  if (!art) return [];
  const stages = art.mythic
    ? [1, 2, 3]
    : [1, ...(art.stageAccessories ?? []).map((a) => a.stage)];
  return stages.map((stage) => [s.champion, s.id, stage] as const);
});

describe("a skin's back pieces", () => {
  // Its tailored costume has no pack.
  drawOlder("mystowl-psi-core");

  it("are behind the body from the front and the side, over it from behind", () => {
    let checked = 0;
    for (const [id, skin, stage] of LOOKS)
      for (const dir of DIRS) {
        const { layers } = creatureLayers(id as CharacterId, dir, "normal", {
          skin,
          stage,
        });
        const order =
          dir === "down"
            ? creatureParts
            : profilePartOrder(dir, id as CharacterId);
        const body = order.indexOf("body");
        for (const part of BACK_LAYERS) {
          if (!wornOnBack(layers[part] ?? "")) continue;
          checked++;
          const where = `${skin} stage ${stage} ${dir}: on ${part}`;
          if (dir === "up")
            expect(order.indexOf(part), where).toBeGreaterThan(body);
          else expect(order.indexOf(part), where).toBeLessThan(body);
        }
      }
    // The Void Knights' capes and the packs: plenty, or the check is empty.
    expect(checked).toBeGreaterThan(50);
  });

  it("from behind, Mystowl's go over its folded wings", () => {
    const order = profilePartOrder("up", "mystowl");
    expect(order.indexOf("backpiece")).toBeGreaterThan(order.indexOf("wings"));
    const { layers } = creatureLayers("mystowl", "left", "normal", {
      skin: "mystowl-psi-core",
      stage: 1,
    });
    expect(layers.backpiece).toMatch(SKIN_PIECE);
    expect(layers.wings).not.toMatch(SKIN_PIECE);
  });
});
