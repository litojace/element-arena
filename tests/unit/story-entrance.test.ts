import { describe, expect, it } from "vitest";
import { playCollectionEntrance } from "../../apps/client/src/skins/collection-fx";
import {
  drawFxParticle,
  type FxParticle,
} from "../../apps/client/src/skins/skin-fx";
import { STORY_ENTRANCE } from "../../packages/shared/src/journey";

/**
 * The Trail's End entrance (Story mode's 24★ prize): its fleece read as
 * grey smoke when drawn as soft, swelling discs (LEAD review of PR B,
 * 21 Dec 2026). The wool is small solid tufts instead: cream over a
 * shaded lobe with an ink edge, none wider than about a fighter's head.
 */
const emitted = (sc: number) => {
  const out: FxParticle[] = [];
  playCollectionEntrance((p) => out.push(p), STORY_ENTRANCE.id, 0, 0, sc);
  return out;
};

/** A Graphics stand-in that records each fill's colour and alpha. */
function recorder() {
  const fills: { color: number; alpha: number }[] = [];
  let style = { color: 0, alpha: 0 };
  const g = {
    fillStyle(color: number, alpha: number) {
      style = { color, alpha };
      return g;
    },
    fillCircle() {
      fills.push(style);
      return g;
    },
  };
  return { g: g as never, fills };
}

describe("Trail's End entrance", () => {
  it("draws no soft smoke discs, and its wool is solid tufts", () => {
    const ps = emitted(1);
    expect(ps.filter((p) => p.shape === "puff")).toEqual([]);
    const tufts = ps.filter((p) => p.shape === "fleece");
    expect(tufts.length).toBeGreaterThan(0);
    for (const t of tufts) {
      expect(t.grow ?? 1).toBe(1);
      expect(t.color).toBe(0xf6eedb);
    }
  });

  it("keeps every tuft no wider than a fighter's head, at any scale", () => {
    for (const sc of [0.6, 1, 1.4]) {
      for (const t of emitted(sc).filter((p) => p.shape === "fleece")) {
        // The side lobes reach half a size out, with half a size of radius
        // and the 1-unit ink edge: two sizes plus 2 across.
        expect(t.size * 2 + 2).toBeLessThanOrEqual(18 * sc + 2);
      }
    }
  });

  it("draws an ink edge under cream wool and fades the ink faster", () => {
    const { g, fills } = recorder();
    const tuft = { ...emitted(1).find((p) => p.shape === "fleece")!, age: 0 };
    expect(drawFxParticle(g, tuft, 0.5)).toBe(true);
    const ink = fills.filter((f) => f.color === 0x0d0d0f);
    const wool = fills.filter((f) => f.color !== 0x0d0d0f);
    expect(ink.length).toBeGreaterThan(0);
    expect(wool.map((f) => f.color)).toContain(0xf6eedb);
    expect(wool.map((f) => f.color)).toContain(0xd8c7a4);
    // Ink first, wool over it.
    expect(fills.findIndex((f) => f.color !== 0x0d0d0f)).toBe(ink.length);
    // Half faded: the wool at half, the ink at a quarter.
    expect(ink.every((f) => f.alpha === 0.25)).toBe(true);
    expect(wool.every((f) => f.alpha === 0.5)).toBe(true);
  });
});
