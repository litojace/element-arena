import { carriedLayer } from "../../apps/client/src/art/creature-part-order";
import { svgMarkup } from "./svg-markup";
import { describe, expect, it } from "vitest";
import { FIGHTER_IDS } from "@arena/shared";
import {
  PROPORTIONS,
  creatureLayers,
  creatureSvg,
  proportioned,
} from "../../apps/client/src/creature-design";
import {
  partsFor,
  raisedKey,
  rigAnchors,
  rigAssets,
} from "../../apps/client/src/animation/assets";
import {
  ANIMATED_CRESTS,
  BACK_PIECE_LAYER,
} from "../../apps/client/src/creature-design";
import { rosterDetail, rosterGrid } from "./roster-markup";
import { holdsMallet, holdsPiece } from "../../apps/client/src/art/held-piece";
import {
  raisedDrawingsOf,
  redesignOf,
} from "../../apps/client/src/champion-redesign/registry";
import { dressesShoulders } from "../../apps/client/src/skins/tailored/preview";
import { drawClassic, drawInUse } from "./classic-cast";
import { borrowedParts, emptyParts } from "./shown-parts";
describe("cute proportions", () => {
  it("grows the face and shrinks the body while keeping the feet planted", () => {
    expect(PROPORTIONS.head.s).toBeGreaterThan(1);
    expect(PROPORTIONS.body.s).toBeLessThan(1);
    // Feet (y = 172) do not move; the chin line stays inside the body.
    expect(proportioned("legL", 80, 172)[1]).toBeCloseTo(172);
    expect(proportioned("head", 100, 121)[1]).toBeGreaterThan(
      proportioned("body", 100, 112)[1],
    );
  });
  it("bakes the transform into every drawn part", () => {
    for (const id of FIGHTER_IDS)
      for (const dir of ["up", "down", "left", "right"] as const) {
        const { layers } = creatureLayers(id, dir);
        for (const [part, markup] of Object.entries(layers))
          if (markup)
            expect(markup, `${id} ${dir} ${part}`).toMatch(
              /^<g transform="matrix\(/,
            );
      }
  });
  it("keeps front blush on every champion except the void-faced wisp", () => {
    // Warm light on both cheeks, below Shadopus's mask too.
    for (const id of FIGHTER_IDS) {
      const front = creatureLayers(id, "down").layers.head;
      const cheeks = id === "sunbara" ? /#ff8a72/g : /fill="url\(#[^)]*blush/g;
      expect(front.match(cheeks)?.length ?? 0, id).toBe(
        id === "duskveil" ? 0 : 2,
      );
    }
  });
  it("kept version 1's off the masked octopus as well", () => {
    drawClassic();
    for (const id of FIGHTER_IDS) {
      const front = creatureLayers(id, "down").layers.head;
      expect(front.includes('opacity=".5" stroke="none"'), id).toBe(
        id !== "duskveil" && id !== "shadopus",
      );
    }
    drawInUse();
  });
  it("keeps the rig attached: anchors follow the mapped pivots", () => {
    const head = proportioned("head", 100, 100)[1];
    expect(rigAnchors.headY).toBeCloseTo((head - 130) * 0.5);
    expect(rigAnchors.eyesLift).toBeCloseTo(
      (head - proportioned("eyes", 100, 93)[1]) * 0.5,
    );
    expect(rigAnchors.earsLift).toBeCloseTo(
      (head - proportioned("ears", 100, 65)[1]) * 0.5,
    );
  });
  it("crops every part with finite boxes", () => {
    for (const id of FIGHTER_IDS) {
      const assets = rigAssets(id);
      // 13 complete parts in 4 facings + 12 face expressions; no flattened
      // frames. Champions with an animated crest add a hat layer, those
      // whose own wings aren't a back layer, or who carry things behind their
      // arms, a back piece layer, one with
      // something on its shoulder a layer for that (4 more each),
      // and arms with a raised drawing have it beside the resting one. An arm
      // that holds a mallet is there again without it (held-mallet.test.ts),
      // and a layer that is another view's mirrored has no texture of its own
      // (mirrored-art.test.ts), nor has one with nothing on it
      // (empty-layers.test.ts).
      const raised = (["down", "up", "left", "right"] as const).flatMap((dir) =>
        raisedDrawingsOf(id, dir),
      );
      const mallets = assets.filter(
        (a) =>
          !a.key.includes("-raised") &&
          holdsMallet(svgMarkup(atob(a.url.split(",")[1]))),
      );
      // From the front both raised arms share one drawing, mirrored, unless the
      // left paw holds what its champion hugs (champion-redesign/hugged.ts).
      const hugged = assets.filter(
        (a) =>
          a.key === raisedKey(id, "down", "armL") &&
          holdsPiece(svgMarkup(atob(a.url.split(",")[1]))),
      );
      expect(assets).toHaveLength(
        partsFor(id).length * 4 -
          borrowedParts(id).length -
          emptyParts(id).length +
          12 +
          raised.length +
          mallets.length +
          hugged.length,
      );
      expect(partsFor(id).length).toBe(
        13 +
          +ANIMATED_CRESTS.has(id) +
          +(
            BACK_PIECE_LAYER.has(id) ||
            !!redesignOf(id)?.backWeapon ||
            carriedLayer(id) === "backpiece"
          ) +
          +(!!redesignOf(id)?.shoulderPiece || dressesShoulders(id)),
      );
      for (const a of assets) {
        expect(a.width, a.key).toBeGreaterThan(0);
        expect(a.height, a.key).toBeGreaterThan(0);
        for (const v of [a.originX, a.originY, a.x, a.y])
          expect(Number.isFinite(v)).toBe(true);
        expect(svgMarkup(atob(a.url.split(",")[1]))).not.toMatch(
          /NaN|undefined/,
        );
      }
      // Each crop is measured from what its part draws, so the enlarged
      // eyes fit theirs: tests/visual/rig-crops.spec.ts checks every pixel.
    }
  });
  it("gives cards a box tall enough for the bigger heads", () => {
    expect(creatureSvg("voltkit")).toContain('viewBox="0 -12 200 202"');
  });
});
describe("menu art", () => {
  it("no menu portrait wears an element aura (the Wardrobe's look only)", () => {
    expect(rosterGrid("tidefin") + rosterDetail("tidefin")).not.toContain(
      "trait-aura",
    );
  });
});
