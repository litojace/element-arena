// A costume's long cloth folds away under a champion who sits
// (apps/client/src/animation/seat-cloth.ts).
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  artOrigins,
  lumeLayers,
  rigAssets,
} from "../../apps/client/src/animation/assets";
import {
  clothTucked,
  rising,
  sinking,
} from "../../apps/client/src/animation/champion-sits";
import {
  seatedAssets,
  seatedKey,
} from "../../apps/client/src/animation/seat-cloth";
import { hasDrape } from "../../apps/client/src/skins/drape";
import type { CharacterId } from "../../packages/shared/src/index";
import { aoDaiPanels, svgOf } from "../helpers/ao-dai-panels";
import { showCast } from "../visual/harness/casts";

vi.mock("phaser", () => ({ default: {} }));

// Version 1's bodies: their áo dài are a top with a panel past the waist.
describe("long cloth on a seated champion", () => {
  beforeEach(() => showCast("classic"));

  it("is marked in every costume that hangs an áo dài's panel", () => {
    const bodies = aoDaiPanels();
    for (const a of bodies) expect(hasDrape(svgOf(a.url)), a.key).toBe(true);
    expect(bodies.length).toBeGreaterThan(20);
  }, 60_000);

  it("has a copy without it, light layers too, where the body was", () => {
    const own = rigAssets("tidefin", { skin: "tidefin-hon-viet" });
    const copies = seatedAssets(own);
    expect(copies.length).toBeGreaterThan(4);
    for (const c of copies) {
      expect(hasDrape(svgOf(c.url)), c.key).toBe(false);
      expect(artOrigins.get(c.key), c.key).toEqual([c.originX, c.originY]);
    }
    const front = "rig-tidefin-down-body~tidefin-hon-viet";
    const keys = new Set(copies.map((c) => c.key));
    expect(keys).toContain(seatedKey(front));
    for (const l of lumeLayers.get(seatedKey(front)) ?? [])
      expect(keys).toContain(l.key);
  });

  it("costs a look without long cloth nothing", () => {
    for (const who of ["tidefin", "cindrake"] as CharacterId[])
      expect(seatedAssets(rigAssets(who))).toEqual([]);
  });

  it("folds as the seat comes down, not before, and hangs again after", () => {
    expect(clothTucked(sinking(0))).toBe(false);
    expect(clothTucked(sinking(1))).toBe(true);
    expect(clothTucked(rising(1, 0))).toBe(true);
    expect(clothTucked(rising(1, 1))).toBe(false);
  });
});
