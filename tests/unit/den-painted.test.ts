import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEN_IDS } from "../../packages/shared/src/lobby-dens";
import {
  DENS_DIR,
  PAINTED_DIR,
  inputsHash,
} from "../../scripts/den-paint/inputs.mjs";
import { MODELED } from "../../scripts/den-blender/inputs";

// The dens are painted once, by scripts/den-paint, and shipped as pictures
// (docs/lobby-dens.md, "Painted when the game is built"). Painting them in
// the page cost every start seconds of the page's own time: main's full run
// went red on it (8 Dec 2026: every Lobby test about 5 s slower, the ones
// that open eight dens past their 90 s).
const RUN =
  "npx playwright test --config scripts/den-paint/playwright.config.ts";

describe("the dens' painted pictures", () => {
  it("are of the drawings as they are now", () => {
    const noted = JSON.parse(
      readFileSync(PAINTED_DIR + "inputs.json", "utf8"),
    ).inputs;
    expect(
      noted,
      `A den's drawing or painter changed (lobby-dens/dens, paint, kit.ts, motion-layers.ts, paint-kit.ts, paint-build.ts, scenery.ts, tree-roof, ceilings): paint the dens again with \`${RUN}\` and commit lobby-dens/painted/`,
    ).toBe(inputsHash());
  });

  it.each(DEN_IDS)("%s has its markup and every picture it names", (id) => {
    const module = readFileSync(`${PAINTED_DIR}${id}.ts`, "utf8");
    const named = new Set(
      [...module.matchAll(/\{\{([\w-]+)\}\}/g)].map(
        (m) => `den-${id}-${m[1]}.webp`,
      ),
    );
    // A modeled den shows a few big pictures; den-modeled.test.ts holds each
    // of them by name.
    if (!MODELED.includes(id)) expect(named.size).toBeGreaterThan(5);
    // …and its thumbnail, made in the same run (the den picker's tiles show
    // it, never the den's whole drawing: lobby-dens/index.ts denThumb).
    expect([...named, `den-${id}-thumb.webp`].sort()).toEqual(
      readdirSync(PAINTED_DIR + id).sort(),
    );
    // Nothing left that only the painting page could show.
    expect(module).not.toContain("blob:");
    expect(module).not.toContain("data-fallback=");
  });

  it("the game never paints a den itself", () => {
    // index.ts is what the game loads: the painters stay with the script.
    const game = readFileSync(DENS_DIR + "index.ts", "utf8");
    expect(game).not.toMatch(/paint-kit|paint-build|\.\/paint\//);
    expect(existsSync(DENS_DIR + "paint-build.ts")).toBe(true);
    const users = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory()
          ? // The dens, and the story comic's and the Plaza's painters, which borrow
            // the dens' brushes and are build-time only too (the game never
            // imports them: tests/unit/story-scenery.test.ts).
            e.name === "lobby-dens" ||
            `${dir}/${e.name}`.endsWith("story/comic/scenery/paint") ||
            // The Plaza's painters, build-time only too (plaza-painted.test.ts).
            `${dir}/${e.name}`.endsWith("plaza/paint") ||
            // The fishing close-up's, the same (fishing-scene.test.ts).
            `${dir}/${e.name}`.endsWith("plaza/fight/paint")
            ? []
            : users(`${dir}/${e.name}`)
          : /\.ts$/.test(e.name) &&
              /lobby-dens\/(paint-kit|paint-build|paint\/|scenery)/.test(
                readFileSync(`${dir}/${e.name}`, "utf8"),
              )
            ? [`${dir}/${e.name}`]
            : [],
      );
    expect(users(DENS_DIR + "..")).toEqual([]);
  });
});
