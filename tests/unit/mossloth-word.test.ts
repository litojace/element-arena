import { describe, expect, it } from "vitest";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { offerWaiting } from "../../apps/client/src/skins/tailored/waiting";

offerWaiting();

// The scholar's red paper carries a word people read. The right view is the
// left one mirrored, and the word was once mirrored with it.
const FLIP = /scale\((-?[\d.]+)/g;
/** The scale of every group the word is drawn in, outermost first. */
const flipsOf = (svg: string) => {
  const open: number[] = [];
  for (const [tag, close] of svg.matchAll(/<(\/?)g\b[^>]*>|data-word="1"/g)) {
    if (tag.startsWith("data-word")) continue;
    if (close) open.pop();
    else {
      const flips = [...tag.matchAll(FLIP)].filter(([, x]) => +x < 0).length;
      const matrix = /matrix\((-?[\d.]+)/.exec(tag);
      open.push(flips + (matrix && +matrix[1] < 0 ? 1 : 0));
      if (tag.includes('data-word="1"')) return open.reduce((a, b) => a + b, 0);
    }
  }
  return undefined;
};

describe("Mossloth's word on red paper", () => {
  it.each(["down", "left", "right"] as const)(
    "reads the right way round from %s",
    (dir) => {
      const arm = creatureSvg("mossloth", dir, "armL", undefined, "normal", {
        skin: "mossloth-hon-viet",
        stage: 1,
      });
      const flips = flipsOf(arm);
      expect(flips, "the word is drawn").toBeDefined();
      expect(flips! % 2).toBe(0);
    },
  );
});
