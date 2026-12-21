import { readFileSync, readdirSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  PAINTED_DIR,
  TRAIL_DIR,
  inputsHash,
} from "../../scripts/trail-paint/inputs.mjs";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { trailFrame } from "../../apps/client/src/story/world/trail/paint/trail-frame";
import { TRAIL_SCENES } from "../../apps/client/src/story/world/trail/trail-scenes";
import { SCENE_PAINTERS } from "../../apps/client/src/story/world/trail/paint/scenes";

// The story trails' landscapes are painted once, by scripts/trail-paint, and
// shipped as pictures (docs/story-trail.md), as the dens and the comic's
// scenery are: the game never paints them, and a canvas never paints
// scenery in a frame (CLAUDE.md).
const RUN =
  "npx playwright test --config scripts/trail-paint/playwright.config.ts";
const CLIENT = new URL("../../apps/client/src/", import.meta.url).pathname;

const tsFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? tsFiles(`${dir}/${e.name}`)
      : e.name.endsWith(".ts")
        ? [`${dir}/${e.name}`]
        : [],
  );

describe("the story trails' painted pictures", () => {
  it("are of the painters, layout and chapters as they are now", () => {
    const noted = JSON.parse(
      readFileSync(PAINTED_DIR + "inputs.json", "utf8"),
    ).inputs;
    expect(
      noted,
      `A trail painter, the trail's layout or scenes, a chapter's stages, or a comic painter or den brush they borrow changed: paint again with \`${RUN}\` and commit story/world/trail/painted/`,
    ).toBe(inputsHash());
  });

  it("ships a far layer and a ground for every chapter, and nothing else", () => {
    const made = STORY_CHAPTERS.flatMap((c) => [
      `trail-${c.id}-far.webp`,
      `trail-${c.id}-ground.webp`,
    ]);
    const shipped = readdirSync(PAINTED_DIR).filter((f) => f.endsWith(".webp"));
    expect(shipped.sort()).toEqual(made.sort());
    for (const file of shipped)
      expect(statSync(PAINTED_DIR + file).size, file).toBeGreaterThan(200);
  });

  it("puts every stop of every chapter in a scene of its own place", () => {
    for (const chapter of STORY_CHAPTERS)
      for (const id of trailFrame(chapter).ids) {
        const scene = TRAIL_SCENES[id];
        expect(scene, `${chapter.id}: stop ${id} has no scene`).toBeDefined();
        expect(SCENE_PAINTERS[scene!], `${id}: ${scene}`).toBeDefined();
      }
  });

  it("draws every line with the dens' pen", () => {
    for (const file of tsFiles(TRAIL_DIR + "paint")) {
      const widths = [
        ...readFileSync(file, "utf8").matchAll(/lineWidth\s*=\s*([^;\n]+)/g),
      ].map((m) => m[1].trim());
      for (const w of widths)
        expect(w.startsWith("pen("), `${file}: lineWidth = ${w}`).toBe(true);
    }
  });

  it("the game never paints a trail itself", () => {
    // Only the script loads the painters: nothing the game loads imports them.
    const importers = tsFiles(CLIENT.replace(/\/$/, "")).filter(
      (path) =>
        !path.includes("/story/world/trail/paint/") &&
        !path.includes("/story/comic/scenery/paint/") &&
        /(from|import\()\s*["'][^"']*trail\/paint\//.test(
          readFileSync(path, "utf8"),
        ),
    );
    expect(importers).toEqual([]);
  });
});
