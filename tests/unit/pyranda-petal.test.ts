import { describe, expect, it } from "vitest";
import { creatureSvg } from "../../apps/client/src/creature-design";
import "../../apps/client/src/skins/tailored/index";

// Pyranda's bead of worry sits on its left temple, so only its left side shows
// it (owner, 8 Dec). Hồn Việt's is a lotus petal, painted again on the scarf
// that covers it: the right side once wore one too.
const PETAL = "M0 -11Q6 -4 5 3Q3 8 0 8Q-3 8 -5 3Q-6 -4 0 -11Z";

describe("Pyranda's petal on its headscarf", () => {
  it.each([
    ["down", true],
    ["left", true],
    ["right", false],
    ["up", false],
  ] as const)("%s: %s", (dir, shown) => {
    const head = creatureSvg("pyranda", dir, "head", undefined, "normal", {
      skin: "pyranda-hon-viet",
      stage: 1,
    });
    expect(head.includes(PETAL)).toBe(shown);
  });
});
