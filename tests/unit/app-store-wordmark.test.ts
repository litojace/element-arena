import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

// The ribbon under TAILS hangs 7 units below the file's 380-high view: with
// the overflow hidden its bottom edge was cut flat on the store's first
// picture (1 Jan 2027).
test("the App Store wordmark shows its whole ribbon", () => {
  const svg = readFileSync("scripts/app-store/wordmark.svg", "utf8");
  expect(svg.slice(0, svg.indexOf(">"))).toContain("overflow:visible");
});
