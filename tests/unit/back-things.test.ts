import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { drawClassic } from "./classic-cast";

drawClassic();
const CARRIED = [
  ["mossloth", "hon-viet", "scroll"],
  ["mossloth", "hero-squad", "clock"],
  ["wombolder", "hon-viet", "gui"],
  ["halcyra", "nova-vanguard", "vane"],
  ["halcyra", "wa-no-kokoro", "bow"],
  ["lumoth", "nova-vanguard", "lamp"],
  ["mystowl", "nova-vanguard", "projector"],
] as const;
type Champion = (typeof CARRIED)[number][0];
/** Where a champion stands. */
const FLOOR = 172;
/** Where the shell on its moss ends in profile, facing left. */
const SHELL_ENDS = 146;
const VIEWS = ["down", "left", "up"] as const;
afterEach(() =>
  [...CARRIED.map(([id]) => id), "pangrove" as const].forEach((id) =>
    useRedesign(id, null),
  ),
);

const drawn = (id: Champion, collection: string, dir: (typeof VIEWS)[number]) =>
  Object.values(
    creatureLayers(id, dir, "normal", { skin: `${id}-${collection}` }).layers,
  ).join("");
const ties = (svg: string) => (svg.match(/data-(loop|strap)=/g) ?? []).length;

describe("what a costume carries on its back or at its hip", () => {
  it.each(CARRIED)("%s %s: the %s is tied on", (id, collection) => {
    useRedesign(id, POLISHED[id]!);
    expect(ties(drawn(id, collection, "up"))).toBeGreaterThan(0);
  });

  it.each(CARRIED)("%s %s: version 1 keeps its drawing", (id, collection) => {
    for (const dir of VIEWS)
      expect(ties(drawn(id, collection, dir)), dir).toBe(0);
  });

  it("keeps Mystowl's projector above its feet in every view", () => {
    useRedesign("mystowl", POLISHED.mystowl!);
    for (const dir of VIEWS) {
      const svg = drawn("mystowl", "nova-vanguard", dir),
        [, y, height] = / y="([\d.]+)"[^>]*height="([\d.]+)"[^>]*fill="#b8862a"/
          .exec(svg)!
          .map(Number);
      expect(y + height, dir).toBeLessThan(FLOOR);
    }
  });

  it("leaves Mossloth's snail in sight beside the scroll, tied to the moss", () => {
    useRedesign("mossloth", POLISHED.mossloth!);
    const svg = drawn("mossloth", "hon-viet", "left"),
      // The scroll's top roller, and the end of the snail's shell on the moss.
      [, roller] = /data-prop="scroll"><rect x="[\d.]+"[^>]*><rect x="([\d.]+)"/
        .exec(svg)!
        .map(Number);
    expect(roller).toBeGreaterThan(SHELL_ENDS);
    expect(ties(svg)).toBeGreaterThan(0);
  });

  it("ties Pangrove's paper lantern round its tail", () => {
    const lantern = (dir: (typeof VIEWS)[number]) =>
      creatureLayers("pangrove", dir, "normal", {
        skin: "pangrove-lantern-night",
      }).layers.tail;
    for (const dir of VIEWS) expect(ties(lantern(dir)), dir).toBe(0);
    useRedesign("pangrove", POLISHED.pangrove!);
    for (const dir of VIEWS) expect(ties(lantern(dir)), dir).toBe(1);
  });
});
