import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { drawClassic } from "./classic-cast";

drawClassic();
afterEach(() => useRedesign("voltkit", null));

const arm = (name: string, dir: "down" | "left", arms: "rest" | "raised") => {
  useRedesign("voltkit", POLISHED.voltkit!);
  const look = { skin: `voltkit-${name}` };
  return creatureSvgRenderer(
    "voltkit",
    dir,
    "normal",
    look,
    false,
    arms,
  )("armR");
};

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
});
