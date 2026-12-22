import { readFileSync, readdirSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  PAINTED_DIR,
  SCENERY_DIR,
  inputsHash,
} from "../../scripts/story-paint/inputs.mjs";
import { INK_LINE } from "../../apps/client/src/lobby-dens/kit";
import {
  UNIT,
  pen,
} from "../../apps/client/src/story/comic/scenery/paint/brush";
import {
  SOFT_PICTURES,
  VALE_PICTURES,
} from "../../apps/client/src/story/comic/scenery/paint/vale";
import {
  BACKDROP_PIECES,
  propPicturesFor,
} from "../../apps/client/src/story/comic/comic-backdrops";
import { PAINTED_ROCKS } from "../../apps/client/src/story/comic/scenery/props";
import { BOULDER_SIZE } from "../../apps/client/src/story/comic/scenery/paint/vale-boulder";
import { CHAPTER_1_OPENING } from "../../apps/client/src/story/comic/chapters/chapter-1-opening";

// The story comic's scenery is painted once, by scripts/story-paint, and
// shipped as pictures (docs/story-scenery.md), as the dens are: painting it
// when the comic opened cost the page its own time, and a canvas never
// paints scenery in a frame (CLAUDE.md).
const RUN =
  "npx playwright test --config scripts/story-paint/playwright.config.ts";
const CLIENT = new URL("../../apps/client/src/", import.meta.url).pathname;
const PAINT_DIR = SCENERY_DIR + "paint/";
const painters = readdirSync(PAINT_DIR).filter((f) => f.endsWith(".ts"));

describe("the story comic's painted scenery", () => {
  it("is of the painters as they are now", () => {
    const noted = JSON.parse(
      readFileSync(PAINTED_DIR + "inputs.json", "utf8"),
    ).inputs;
    expect(
      noted,
      `A scenery painter or a den brush it borrows changed: paint again with \`${RUN}\` and commit story/comic/scenery/painted/`,
    ).toBe(inputsHash());
  });

  it("ships a picture for every one a painter makes, and nothing else", () => {
    const made = [
      ...Object.keys(VALE_PICTURES),
      ...Object.keys(SOFT_PICTURES),
    ].map((name) => `${name}.webp`);
    const shipped = readdirSync(PAINTED_DIR).filter((f) => f.endsWith(".webp"));
    expect(shipped.sort()).toEqual(made.sort());
    for (const file of shipped)
      expect(statSync(PAINTED_DIR + file).size, file).toBeGreaterThan(200);
  });

  it("shows only pictures that are painted", () => {
    const painted = new Set([
      ...Object.keys(VALE_PICTURES),
      ...Object.keys(SOFT_PICTURES),
    ]);
    for (const [backdrop, layers] of Object.entries(BACKDROP_PIECES))
      for (const pieces of Object.values(layers))
        for (const piece of pieces ?? [])
          expect(
            painted.has(piece.picture),
            `${backdrop}: ${piece.picture}`,
          ).toBe(true);
  });

  it("paints the boulder the opening's panels place, at the rock's height", () => {
    for (const name of Object.values(PAINTED_ROCKS))
      expect(Object.keys(VALE_PICTURES), name).toContain(name);
    // Every rock chapter 1's opening places has its painted picture.
    const rocks = CHAPTER_1_OPENING.pages.flatMap((p) =>
      p.panels.flatMap((panel) => panel.props ?? []),
    );
    expect(rocks.length).toBeGreaterThan(0);
    expect(propPicturesFor(CHAPTER_1_OPENING)).toHaveLength(rocks.length);
    // As tall as the kit's sprite it replaces (GFX.rock(7, 90): 72 units),
    // so a panel's spot.height gives the stone the same size.
    expect(BOULDER_SIZE.h / 5).toBe(90 * 0.8);
  });

  it("draws every line with the dens' pen (INK_LINE)", () => {
    expect(INK_LINE).toBe(0.6);
    // A line named 2.5 den units wide, at this picture's scale.
    expect(pen(2.5)).toBeCloseTo(2.5 * 0.6 * UNIT);
    // No painter sets a line's width but through pen() (brush.ts ink()).
    for (const file of painters) {
      const source = readFileSync(PAINT_DIR + file, "utf8");
      const widths = [...source.matchAll(/lineWidth\s*=\s*([^;\n]+)/g)].map(
        (m) => m[1].trim(),
      );
      for (const w of widths)
        expect(w.startsWith("pen("), `${file}: lineWidth = ${w}`).toBe(true);
    }
  });

  it("the game never paints scenery itself", () => {
    // Only the script loads the painters: nothing the game loads imports them.
    const importers = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const path = `${dir}/${e.name}`;
        if (e.isDirectory())
          // The painters (the comic's, and the trails' and the friends'
          // portraits' that borrow them).
          return path.endsWith("story/comic/scenery/paint") ||
            path.endsWith("story/world/trail/paint") ||
            path.endsWith("story/friend-portraits")
            ? []
            : importers(path);
        // (A "./paint/" import counts only beside the scenery: the Plaza's
        // painters are another folder of that name, plaza-painted.test.ts.)
        const text = /\.ts$/.test(e.name) ? readFileSync(path, "utf8") : "";
        return /(from|import\()\s*["'][^"']*(scenery\/paint|friend-portraits)\//.test(
          text,
        ) ||
          (path.includes("story/comic/scenery/") &&
            /(from|import\()\s*["']\.\/paint\//.test(text))
          ? [path]
          : [];
      });
    expect(importers(CLIENT.replace(/\/$/, ""))).toEqual([]);
    // …and the comic's backdrops hold no canvas painting of their own.
    const backdrops = readFileSync(
      CLIENT + "story/comic/comic-backdrops.ts",
      "utf8",
    );
    expect(backdrops).not.toMatch(/getContext|createElement\("canvas"\)/);
  });
});
