import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

/** The turned "CREATURE BATTLES" plate hangs below the picture's own box,
 * and a page cuts an inline SVG at its box unless the file says otherwise. */
it("lets the wordmark's plate draw past the picture's box", () => {
  const svg = readFileSync("scripts/app-store/wordmark.svg", "utf8");
  const root = svg.slice(0, svg.indexOf(">"));
  expect(root).toMatch(/style="[^"]*overflow:\s*visible/);
});
