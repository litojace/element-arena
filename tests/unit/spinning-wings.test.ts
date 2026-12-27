import { carriedLayer } from "../../apps/client/src/art/creature-part-order";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  BACK_PIECE_LAYER,
  SPINNING_WINGS,
  creatureLayers,
} from "../../apps/client/src/creature-design";
import { redesignOf } from "../../apps/client/src/champion-redesign/registry";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { shapesOf } from "../../apps/client/src/skins/svg-points";
import { drawOlder } from "./older-drawing";
import { isRedrawn } from "./redrawn-mythicals";
import { partsFor } from "../../apps/client/src/animation/assets";

// Auralynx's "wings" layer is its aura ring, which the battle rig and the
// portraits spin. A skin's cape, pack or sword fan drawn on that layer spun
// with it (owner, 7 Dec: the Mythic cape turned with the ring). Skin pieces
// go on the still "backpiece" layer instead (creature-design SPINNING_WINGS).
const DIRS = ["down", "up", "left", "right"] as const;
const SKIN_PIECE = /skin-accessory|skin-awakening/;
/** The middle of all a layer draws. */
const middle = (svg: string) => {
  const points = [...shapesOf(svg)].flat();
  return [0, 1].map((axis) => {
    const at = points.map((p) => p[axis]!);
    return (Math.min(...at) + Math.max(...at)) / 2;
  }) as [number, number];
};

describe("a champion whose wings spin wears its back pieces still", () => {
  // Its tailored costume has no pack on its tail.
  drawOlder("voltkit-arc-unit");

  it("lists every champion the rig or a portrait spins", () => {
    const rig = readFileSync("apps/client/src/animation/rig.ts", "utf8");
    // The rig's spin: `wings.rotation = this.auraRingAngle` under a
    // champion check.
    const spun = [
      ...rig.matchAll(
        /if \(this\.character === "([a-z]+)"\) \{[^}]*?auraRingAngle/g,
      ),
    ].map((m) => m[1]);
    const css = readFileSync("apps/client/src/style.css", "utf8");
    const portraits = [
      ...css.matchAll(
        /svg\[data-fighter="([a-z]+)"\]\s*\.fighter-wings\s*\{[^}]*fighter-aura-ring/g,
      ),
    ].map((m) => m[1]);
    expect(spun.length).toBeGreaterThan(0);
    expect(portraits.length).toBeGreaterThan(0);
    for (const id of [...spun, ...portraits])
      expect(SPINNING_WINGS.has(id as CharacterId), id).toBe(true);
  });

  it("puts no skin piece on the spinning layer, in any view or stage", () => {
    let still = 0;
    for (const id of SPINNING_WINGS)
      for (const s of CHAMPION_SKINS.filter((s) => s.champion === id)) {
        const art = SKIN_ART[s.id];
        const stages = art?.mythic
          ? [1, 2, 3]
          : [1, ...(art?.stageAccessories ?? []).map((a) => a.stage)];
        for (const stage of stages)
          for (const dir of DIRS) {
            const { layers } = creatureLayers(id, dir, "normal", {
              skin: s.id,
              stage,
            });
            const where = `${s.id} stage ${stage} ${dir}`;
            if (isRedrawn(s.id)) {
              // Drawn anew as a whole costume, the ring itself is the
              // costume's: it turns about its own middle, as the ring did.
              const [x, y] = middle(layers.wings),
                [ownX, ownY] = middle(creatureLayers(id, dir).layers.wings);
              expect(Math.abs(x - ownX), where).toBeLessThan(3);
              expect(Math.abs(y - ownY), where).toBeLessThan(3);
            } else expect(layers.wings, where).not.toMatch(SKIN_PIECE);
            if (SKIN_PIECE.test(layers.backpiece)) still++;
          }
      }
    // The Void Knight's cape and sword fan are drawn: on the still layer.
    expect(still).toBeGreaterThan(0);
    const { layers } = creatureLayers("auralynx", "up", "normal", {
      skin: "auralynx-celestial-sage",
      stage: 3,
    });
    expect(layers.backpiece).toMatch(SKIN_PIECE);
  });

  it("gives the still layer only to the champions that need it", () => {
    for (const id of Object.keys(CHARACTERS) as CharacterId[])
      expect(partsFor(id).includes("backpiece"), id).toBe(
        BACK_PIECE_LAYER.has(id) ||
          !!redesignOf(id)?.backWeapon ||
          carriedLayer(id) === "backpiece",
      );
    for (const id of SPINNING_WINGS)
      expect(BACK_PIECE_LAYER.has(id), id).toBe(true);
    // Champions without a spinning ring keep their back pieces on "wings".
    const { layers } = creatureLayers("voltkit", "up", "normal", {
      skin: "voltkit-arc-unit",
      stage: 2,
    });
    expect(layers.backpiece).toBe("");
    expect(layers.wings).toMatch(SKIN_PIECE);
  });
});
