import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { OVER_CLOTHES } from "../../apps/client/src/champion-redesign/over-clothes";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { previewUntailored } from "../../apps/client/src/skins/tailored/preview";
import { drawClassic } from "./classic-cast";

drawClassic();
// The 2.0 champions wear tailored costumes instead: this is the drawing from before.
for (const id of ["voltkit", "glacelle", "terradon"] as const)
  previewUntailored(`${id}-astral-court`, true);
afterEach(() => {
  for (const id of ["voltkit", "glacelle", "terradon"] as const)
    useRedesign(id, null);
});

const arm = (
  name: string,
  dir: "down" | "left",
  arms: "rest" | "raised",
  id: CharacterId = "voltkit",
) => {
  useRedesign(id, POLISHED[id]!);
  const look = { skin: `${id}-${name}` };
  return creatureSvgRenderer(id, dir, "normal", look, false, arms)("armR");
};

/** Where the group that opens at `from` closes. */
function closing(svg: string, from: number) {
  let depth = 0;
  for (const tag of svg.slice(from).matchAll(/<(\/?)g\b/g))
    if (!(depth += tag[1] ? -1 : 1)) return from + tag.index;
  throw new Error("the group never closes");
}

describe("an arm in the Astral Court", () => {
  it.each(["down", "left"] as const)(
    "comes out from under the mantle on its shoulders (%s)",
    (dir) => {
      const svg = arm("astral-court", dir, "rest");
      expect(svg).toContain("under-mantle");
      // Only what lies on the mantle goes: a thing held beside it stays whole.
      expect(svg).toMatch(/clip-rule="evenodd" d="M-100 -100H300V300H-100ZM/);
      expect(arm("moonlit-tea", dir, "rest")).not.toContain("under-mantle");
    },
  );
  it("goes over it when it is raised", () => {
    expect(arm("astral-court", "left", "raised")).not.toContain("under-mantle");
  });
  // A cut turns with the arm: a wide fan that swings would show a bite.
  it.each(["down", "left"] as const)(
    "is whole where it is a fin (%s)",
    (dir) => {
      expect(arm("astral-court", dir, "rest", "glacelle")).not.toContain(
        "under-mantle",
      );
    },
  );
  it("is whole in the tailored costume, which has no mantle", () => {
    previewUntailored("voltkit-astral-court", false);
    expect(arm("astral-court", "down", "rest")).not.toContain("under-mantle");
    previewUntailored("voltkit-astral-court", true);
  });
  it("wears a stone of its own on the mantle, not half under it", () => {
    // On a layer of its own (shoulder-piece.test.ts), over the arm that is cut.
    expect(arm("astral-court", "left", "rest", "terradon")).toContain(
      "under-mantle",
    );
    const look = { skin: "terradon-astral-court" };
    const svg = creatureSvgRenderer("terradon", "left", "normal", look)();
    expect(svg.indexOf(OVER_CLOTHES)).toBeGreaterThan(
      closing(svg, svg.search(/<g clip-path="url\(#[^)]*-armR\)/)),
    );
  });
});
