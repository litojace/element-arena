import { afterEach, describe, expect, it, vi } from "vitest";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { creatureProfile } from "../../apps/client/src/creature-profile";
import { crackLines } from "../../apps/client/src/skins/goldmend-cracks";
import { drawClassic, drawInUse } from "./classic-cast";

vi.mock("../../apps/client/src/creature-profile", async (original) => {
  const real = await original<{ creatureProfile: typeof creatureProfile }>();
  return { ...real, creatureProfile: vi.fn(real.creatureProfile) };
});

// Writing a drawing is work the phone does before a match and for each skin
// in the Shop: nothing is written to be thrown away, or worked out twice.
describe("writing a champion's drawing", () => {
  afterEach(() => {
    drawInUse();
    vi.mocked(creatureProfile).mockClear();
  });

  it("leaves version 1's body out of a 2.0 champion's", () => {
    creatureLayers("pyranda", "left");
    expect(creatureProfile).not.toHaveBeenCalled();
    drawClassic(["pyranda"]);
    creatureLayers("pyranda", "left");
    expect(creatureProfile).toHaveBeenCalledOnce();
  });

  it("finds a part's cracks once, and others for another shape or seed", () => {
    const shape = { cx: 100, cy: 140, rx: 30, ry: 28 };
    const lines = crackLines("body", shape, 3, "a");
    expect(lines.length).toBeGreaterThan(0);
    expect(crackLines("body", { ...shape }, 3, "a")).toBe(lines);
    expect(crackLines("body", { ...shape, rx: 20 }, 3, "a")).not.toEqual(lines);
    expect(crackLines("body", shape, 3, "b")).not.toEqual(lines);
  });
});
