import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  PAINTED_DIR,
  PLAZA_DIR,
  inputsHash,
} from "../../scripts/plaza-paint/inputs.mjs";
import manifest from "../../apps/client/src/plaza/painted/manifest.json";

const PAINTED_GROUND = manifest.ground;
const PAINTED_SPRITES: Record<string, { file: string }> = manifest.sprites;

// The Plaza's ground and sprites are painted once, by scripts/plaza-paint,
// and shipped as pictures (docs/plaza-paint.md), as the dens and the story's
// scenery are: painting in the game costs a phone seconds, and a canvas
// never paints scenery in a frame (CLAUDE.md).
const RUN =
  "npx playwright test --config scripts/plaza-paint/playwright.config.ts";
const CLIENT = new URL("../../apps/client/src/", import.meta.url).pathname;

describe("the Plaza's painted pictures", () => {
  it("are of the painters and drawings as they are now", () => {
    const noted = JSON.parse(
      readFileSync(PAINTED_DIR + "inputs.json", "utf8"),
    ).inputs;
    expect(
      noted,
      `A Plaza painter, a drawing it repaints or a brush it borrows changed (scripts/plaza-paint/inputs.mjs lists them): paint again with \`${RUN}\` and commit plaza/painted/`,
    ).toBe(inputsHash());
  });

  it("has every picture the manifest names, and no other", () => {
    const named = [
      PAINTED_GROUND.file,
      ...Object.values(manifest.maps as Record<string, string>),
      ...Object.values(PAINTED_SPRITES).map((s) => s.file),
    ].sort();
    const onDisk = readdirSync(PAINTED_DIR)
      .filter((f) => f.endsWith(".webp"))
      .sort();
    expect(onDisk).toEqual(named);
    // The service worker keeps them by this name (sw.ts).
    for (const f of onDisk) expect(f).toMatch(/^plaza-[a-z0-9-]+\.webp$/);
  });

  it("paints the map's pictures, both sizes", () => {
    expect(Object.keys(manifest.maps).sort()).toEqual(["264", "900"]);
  });

  it("paints the trees, bushes and boulders, and the props round them", () => {
    const keys = Object.keys(PAINTED_SPRITES);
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

  it("leaves mist drawn: repainted as a prop, it is grey smoke", () => {
    const mist = Object.keys(PAINTED_SPRITES).filter((k) => /mist/.test(k));
    expect(mist).toEqual([]);
  });

  it("the game never paints the Plaza itself", () => {
    // Only the script loads the painters (plaza/paint/) and the ground's
    // painter (plaza-ground-paint.ts): nothing the game loads imports them.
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
        if (
          !/\.ts$/.test(e.name) ||
          path === PLAZA_DIR + "plaza-ground-paint.ts"
        )
          return [];
        const text = readFileSync(path, "utf8");
        return /(from|import\()\s*["'][^"']*(plaza\/paint\/|plaza-ground-paint)/.test(
          text,
        ) ||
          (path.startsWith(PLAZA_DIR) &&
            /(from|import\()\s*["']\.\/paint\//.test(text))
          ? [path]
          : [];
      });
    expect(importers(CLIENT.replace(/\/$/, ""))).toEqual([]);
  });
});
