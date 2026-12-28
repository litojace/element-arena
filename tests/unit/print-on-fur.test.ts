import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureLayers } from "../../apps/client/src/creature-design";

// A skin's print is on a redesigned champion's fur: Astrabun's clover patches
// lay over its mallet's handle, Shadopus's speckles over its blindfold.
const VIEWS = ["down", "left", "up"] as const;
const layersOf = (id: "astrabun" | "shadopus", dir: (typeof VIEWS)[number]) => {
  useRedesign(id, POLISHED[id]!);
  const skin = id === "astrabun" ? "astrabun-clover" : "shadopus-tide-pool";
  return creatureLayers(id, dir, "normal", { skin, stage: 1 }).layers;
};
/** The shapes a part's print is cut to, one mask a print. */
const printMask = (layer: string) =>
  /<mask id="[^"]*-m-(?:head|armL|armR)"[\s\S]*?<\/mask>/.exec(layer)?.[0] ??
  "";

describe("a print on a redesigned champion", () => {
  afterEach(() => {
    useRedesign("astrabun", null);
    useRedesign("shadopus", null);
  });
  it.each(VIEWS)("stays off the mallet in the paw (%s)", (dir) => {
    const { armL, armR } = layersOf("astrabun", dir);
    const arm = [armL, armR].find((art) => art.includes("data-held"))!;
    expect(printMask(arm)).not.toBe("");
    expect(printMask(arm)).not.toContain("data-held");
  });
  it.each(VIEWS)("goes round the blindfold (%s)", (dir) => {
    const { head } = layersOf("shadopus", dir);
    expect(head).toContain('data-cloth="1"');
    expect(head).toMatch(/<mask id="[^"]*-m-trim-head"/);
    expect(head).toMatch(/<g mask="url\(#[^"]*-m-trim-head\)">/);
  });
});
