import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PAINTED } from "../../scripts/boss-redesign/picture-inputs";
import { WORLD_ART } from "../../packages/shared/src/world-art";

interface Frame {
  w: number;
  h: number;
  q: number;
}
const frameOf = (page: string, piece: string) => {
  const { frames } = JSON.parse(
    readFileSync(`${PAINTED}${page}.json`, "utf8"),
  ) as { frames: Record<string, Frame> };
  const frame = frames[piece];
  if (!frame) throw Error(`${page}: no piece "${piece}"`);
  return frame;
};

describe("the pools two bosses stand in", () => {
  // Hard-edged, so their shape shows: today's others are soft shades.
  it.each([
    ["inkpurr-pot", "puddle"],
    ["twins-umbrella", "puddle"],
  ])("%s: %s lies as the battle's floor does", (page, piece) => {
    const { w, h } = frameOf(page, piece);
    // Its edge isn't a true oval, and its outline is as thick all round.
    expect(Math.abs(h / w - WORLD_ART.groundY)).toBeLessThan(0.05);
  });
});
