import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

// Small item pictures in lists keep still (cosmetic-fx-preview.ts,
// STILL_TILES), and their frames and shines with them (cosmetic-fx.css):
// one list of places, written in both files. A place left out plays its
// effect in a tiny cell, and an entrance is an empty square for most of it.
const places = (list: string) => list.split(",").map((place) => place.trim());
const code = readFileSync("apps/client/src/cosmetic-fx-preview.ts", "utf8");
const css = readFileSync("apps/client/src/cosmetic-fx.css", "utf8");

it("the places whose item pictures keep still are the same in code and CSS", () => {
  const inCode = places(/const STILL_TILES =\s*"([^"]+)"/.exec(code)![1]!);
  const inCss = [...css.matchAll(/:is\(\s*(\.fit-room >[^)]+?)\s*\)/g)].map(
    (rule) => places(rule[1]!),
  );
  expect(inCode).toEqual(expect.arrayContaining([".wm-prizes", ".story-pay"]));
  expect(inCss.length).toBeGreaterThan(0);
  for (const list of inCss) expect(list).toEqual(inCode);
});
