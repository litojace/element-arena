import { describe, expect, it } from "vitest";
import {
  onlyLit,
  withoutDefs,
} from "../../apps/client/src/animation/light-copies";

// What a light layer keeps of its part's drawing: every glowing piece where it
// was placed and clipped, everything they name, and nothing else.
describe("onlyLit", () => {
  const LIT = '<g class="lume lume-on"><path d="M1 1"/><g><path/></g></g>';
  it("keeps a glowing piece inside the groups that place it", () => {
    expect(
      onlyLit(
        `<g transform="scale(2)"><path d="M0 0"/><g clip-path="url(#c)">${LIT}<circle/></g></g><rect/>`,
        "lume-on",
      ),
    ).toBe(`<g transform="scale(2)"><g clip-path="url(#c)">${LIT}</g></g>`);
  });
  it("keeps what is defined, though its group has nothing lit", () => {
    const defs = '<defs><clipPath id="c"><path d="M0 0"/></clipPath></defs>';
    expect(onlyLit(`<g>${defs}<path/></g>${LIT}`, "lume-on")).toBe(
      `<g>${defs}</g>${LIT}`,
    );
  });
  it("drops the groups with nothing lit, and the pieces of another light", () => {
    expect(
      onlyLit(`<g><g><path/></g></g><g class="lume"><path/></g>`, "lume-on"),
    ).toBe("");
  });
  it("says where a drawing closes a group it never opened", () => {
    expect(() => onlyLit("<path/></g>", "lume-on")).toThrow(/at 7 of/);
  });
});
it("withoutDefs drops each <defs> and nothing beside it", () => {
  expect(withoutDefs('<defs><a id="1"/></defs><path/><defs></defs><g/>')).toBe(
    "<path/><g/>",
  );
});
