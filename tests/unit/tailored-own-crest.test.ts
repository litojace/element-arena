import { describe, expect, it } from "vitest";
import {
  creatureParts,
  creatureSvgRenderer,
} from "../../apps/client/src/creature-design";
import "../../apps/client/src/skins/tailored";
import { takenOffBy } from "../../apps/client/src/skins/tailored/older-look";
import { previewUntailored } from "../../apps/client/src/skins/tailored/preview";

// The older drawing put Lumoth's turban in the place of the fluff on its
// crown. The tailored one is wound round it.
const SKIN = "lumoth-hon-viet";
/** The three curls of cloud (champion-redesign/plush/lumoth.ts). */
const FLUFF = "M83 62Q77 54 85 50";
const drawn = (dir: "down" | "left" | "up") => {
  const render = creatureSvgRenderer("lumoth", dir, "normal", {
    skin: SKIN,
    stage: 1,
  });
  return creatureParts.map((part) => render(part, "0 0 200 190")).join("");
};

describe("a tailored costume that keeps the champion's crest", () => {
  it.each(["down", "left", "up"] as const)("leaves the crest on, %s", (dir) => {
    expect(drawn(dir)).toContain(FLUFF);
  });
  it("leaves the older drawing as it was", () => {
    previewUntailored(SKIN, true);
    expect(drawn("down")).not.toContain(FLUFF);
    previewUntailored(SKIN, false);
  });
  it("takes a crest off that the older drawing kept, under a hat", () => {
    expect(takenOffBy("halcyra-nova-vanguard", ["scarf"])).toEqual([
      "scarf",
      "flame",
    ]);
    previewUntailored("halcyra-nova-vanguard", true);
    expect(takenOffBy("halcyra-nova-vanguard", ["scarf"])).toEqual(["scarf"]);
    previewUntailored("halcyra-nova-vanguard", false);
  });
  it("takes every other part off as before", () => {
    expect(takenOffBy(SKIN, ["flame", "scarf"])).toEqual(["scarf"]);
    expect(takenOffBy("tidefin-hon-viet", ["flame", "scarf"])).toEqual([
      "flame",
      "scarf",
    ]);
  });
});
