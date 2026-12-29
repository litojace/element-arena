import { describe, expect, it } from "vitest";
import { cutGroup } from "../../scripts/series/episodes/ep4/cast/cut-group";

describe("cutGroup, which takes the mug off Pyranda's sweater", () => {
  const MUG = '<g data-prop="mug">';
  it("takes a group to its own end, whatever is in it", () => {
    const inner = `${MUG}<g><path d="M0 0"/></g><g id="a"/><path/></g>`;
    expect(cutGroup(`<path/>${inner}<g>paw</g>`, MUG)).toBe(
      "<path/><g>paw</g>",
    );
  });
  it("says so when the drawing has no such group, or it never ends", () => {
    expect(() => cutGroup("<g>paw</g>", MUG)).toThrow(/no <g data-prop/);
    expect(() => cutGroup(`${MUG}<g></g>`, MUG)).toThrow(/has no end/);
  });
});
