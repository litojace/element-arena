import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  PAINTED_DIR,
  PLAZA_DIR,
  inputsHash,
} from "../../scripts/plaza-map/inputs.mjs";
import manifest from "../../apps/client/src/plaza/painted/manifest.json";
import { webpSize } from "./webp-size";
import { layout } from "../../scripts/plaza-blender/plaza-layout";

const SPRITES: Record<
  string,
  { file: string; w: number; h: number; ink: number[] }
> = manifest.sprites;

// The Plaza's ground and what stands on it are modeled in Blender
// (scripts/plaza-blender) and its map made from that ground, all shipped as
// pictures (docs/modeled-plaza.md), as the dens and the story's scenery are:
// painting in the game costs a phone seconds, and a canvas never paints
// scenery in a frame (CLAUDE.md).
const MAP_RUN =
  "npx playwright test --config scripts/plaza-map/playwright.config.ts";
const CLIENT = new URL("../../apps/client/src/", import.meta.url).pathname;

describe("the Plaza's pictures", () => {
  it("has a map of the ground as it is now", () => {
    const noted = JSON.parse(
      readFileSync(PAINTED_DIR + "map-inputs.json", "utf8"),
    ).inputs;
    expect(
      noted,
      `The Plaza's ground or how its map is made changed: run \`${MAP_RUN}\` and commit plaza/painted/`,
    ).toBe(inputsHash());
  });

  it("is modeled from the map as it is now", () => {
    expect(
      manifest.ground.places,
      "Something on the Plaza's map moved (packages/shared/src/plaza.ts, plaza-surround.ts) since its ground was modeled: render and cut the ground again (docs/modeled-plaza.md)",
    ).toBe(layout.placesMark);
  });

  it("has every picture the manifest names, and no other", () => {
    const named = [
      manifest.ground.file,
      ...Object.values(manifest.maps as Record<string, string>),
      ...Object.values(SPRITES).map((s) => s.file),
    ].sort();
    const onDisk = readdirSync(PAINTED_DIR)
      .filter((f) => f.endsWith(".webp"))
      .sort();
    expect(onDisk).toEqual(named);
    // The service worker keeps them by this name (sw.ts).
    for (const f of onDisk) expect(f).toMatch(/^plaza-[a-z0-9-]+\.webp$/);
  });

  it("ships each sprite without the empty margin of its box", () => {
    // The game draws the picture at its `ink`, at two pixels to a px of the
    // world: a picture and a place that disagree would stretch or shift it.
    for (const [key, { file, w, h, ink }] of Object.entries(SPRITES)) {
      const [x, y, wide, tall] = ink,
        size = webpSize(PAINTED_DIR + file);
      expect(Math.min(x, y), key).toBeGreaterThanOrEqual(0);
      expect(x + wide, key).toBeLessThanOrEqual(w + 0.01);
      expect(y + tall, key).toBeLessThanOrEqual(h + 0.01);
      expect(Math.abs(size.width / wide - 2), key).toBeLessThan(0.02);
      expect(Math.abs(size.height / tall - 2), key).toBeLessThan(0.02);
    }
  });

  it("has the map's pictures, both sizes", () => {
    expect(Object.keys(manifest.maps).sort()).toEqual(["264", "900"]);
  });

  it("models the trees, bushes and boulders, and the props round them", () => {
    const keys = Object.keys(SPRITES);
    for (const kind of [
      "can:",
      "pine:",
      "trunk:",
      "bush:",
      "rock:",
      "lamp",
      "bench",
    ])
      expect(
        keys.some((k) => k.startsWith(kind)),
        kind,
      ).toBe(true);
  });

  it("leaves what lives drawn live: mist, koi and the animals", () => {
    const live = Object.keys(SPRITES).filter((k) =>
      /mist|koi|animal|bird|bfly|cat|dog|duck|dragon/.test(k),
    );
    expect(live).toEqual([]);
  });

  it("the game never paints the Plaza itself", () => {
    // Only scripts load the painters (plaza/paint/): nothing the game loads
    // imports them.
    // The story comics' painters borrow them to show the same Plaza, and only
    // a script loads those too (story-scenery.test.ts holds them to it).
    const paintedByScript = [
      PLAZA_DIR + "paint",
      CLIENT + "story/comic/scenery/paint",
    ];
    const importers = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const path = `${dir}/${e.name}`;
        if (e.isDirectory())
          return paintedByScript.includes(path) ? [] : importers(path);
        if (!/\.ts$/.test(e.name)) return [];
        const text = readFileSync(path, "utf8");
        return /(from|import\()\s*["'][^"']*(plaza\/paint\/)/.test(text) ||
          (path.startsWith(PLAZA_DIR) &&
            /(from|import\()\s*["']\.\/paint\//.test(text))
          ? [path]
          : [];
      });
    expect(importers(CLIENT.replace(/\/$/, ""))).toEqual([]);
  });
});
