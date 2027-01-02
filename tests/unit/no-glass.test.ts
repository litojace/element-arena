import { globSync, readFileSync } from "node:fs";
import postcss from "postcss";
import { describe, expect, it } from "vitest";

// Poster has no glass: its surfaces are solid ink. A blur behind a surface
// costs per pixel of what it covers, every frame, and older phones pay it
// (docs/network-performance.md). The client's old frosted panels are gone;
// this keeps any from coming back.
const CLIENT = "apps/client/src/";

/** What blurs what is behind it: the glare that blinds a raider. */
const ALLOWED = [".battle-raid .prism-blinded #game::after"];

/** The selectors that set a backdrop-filter, `none` too: with no blur left
    to switch off, such a rule says nothing. */
function glassIn(css: string) {
  const found = new Set<string>();
  postcss.parse(css).walkDecls(/^(-webkit-)?backdrop-filter$/, (decl) => {
    const rule = decl.parent as { selector?: string };
    found.add((rule.selector ?? "?").replace(/\s+/g, " "));
  });
  return [...found];
}

describe("no glass", () => {
  it("finds a blur, and a rule that switches one off", () => {
    expect(
      glassIn(
        ".a { backdrop-filter: blur(2px) } @media (x) { .b { -webkit-backdrop-filter: none } } .c { filter: blur(1px) }",
      ),
    ).toEqual([".a", ".b"]);
  });

  it("no sheet of the client blurs what is behind it, but the prism's glare", () => {
    const sheets = globSync(`${CLIENT}**/*.css`);
    expect(sheets.length).toBeGreaterThan(50);
    const found = sheets.flatMap((file) => glassIn(readFileSync(file, "utf8")));
    expect(found).toEqual(ALLOWED);
  });

  it("nothing in the client's code sets one either", () => {
    const code = globSync(`${CLIENT}**/*.ts`).filter((file) =>
      /backdrop-?filter/i.test(readFileSync(file, "utf8")),
    );
    expect(code).toEqual([]);
  });
});
