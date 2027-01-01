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
import {
  hasDrape,
  liftedSeated,
  seatedArt,
  seatsApart,
} from "../../apps/client/src/skins/drape";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { aoDaiPanels, svgOf } from "../helpers/ao-dai-panels";
import { showCast } from "../visual/harness/casts";

vi.mock("phaser", () => ({ default: {} }));

const champions = Object.keys(CHARACTERS) as CharacterId[];
const WEAR_AO_DAI: CharacterId[] = ["astrabun", "lumoth", "sunbara", "tidefin"];

// Version 1's bodies: their áo dài are a top with a panel past the waist.
describe("long cloth on a seated champion", () => {
  beforeEach(() => showCast("classic"));

  // A test for each champion: drawing every costume in one took 7.5 of its
  // 10 s on a slow runner (25 Dec).
  it.each(champions)("is marked wherever %s hangs an áo dài's panel", (who) => {
    const bodies = aoDaiPanels(who);
    for (const a of bodies) expect(hasDrape(svgOf(a.url)), a.key).toBe(true);
    // The pattern finds them where costumes are known to hang them.
    if (WEAR_AO_DAI.includes(who)) expect(bodies.length).toBeGreaterThan(5);
  });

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

  it("lifts what hangs low on a body, and only while it sits", () => {
    const standing = liftedSeated('<path d="M0 0"/>', 4);
    expect(seatsApart(standing)).toBe(true);
    expect(standing).not.toContain("transform");
    expect(seatedArt(standing)).toContain('transform="translate(0 -4)"');
  });

  it("costs a look without long cloth its legs' copies and no more", () => {
    for (const who of ["tidefin", "cindrake"] as CharacterId[]) {
      const copies = seatedAssets(rigAssets(who)).map((c) => c.key);
      expect(copies.length, who).toBeGreaterThan(0);
      for (const key of copies)
        expect(key).toMatch(/-leg[LR](~[a-z0-9-]+)*~seated$/);
    }
    // One without legs to sit on needs nothing.
    expect(seatedAssets(rigAssets("shadopus"))).toEqual([]);
  });

  it("folds as the seat comes down, not before, and hangs again after", () => {
    expect(clothTucked(sinking(0))).toBe(false);
    expect(clothTucked(sinking(1))).toBe(true);
    expect(clothTucked(rising(1, 0))).toBe(true);
    expect(clothTucked(rising(1, 1))).toBe(false);
  });
});
