import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEN_IDS } from "../../packages/shared/src/lobby-dens";
import {
  DENS_DIR,
  PAINTED_DIR,
  inputsHash,
} from "../../scripts/den-paint/inputs.mjs";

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
      `A den's drawing or painter changed (lobby-dens/dens, paint, kit.ts, paint-kit.ts, paint-build.ts, scenery.ts): paint the dens again with \`${RUN}\` and commit lobby-dens/painted/`,
    ).toBe(inputsHash());
  });

  it.each(DEN_IDS)("%s has its markup and every picture it names", (id) => {
    const module = readFileSync(`${PAINTED_DIR}${id}.ts`, "utf8");
    const named = new Set(
      [...module.matchAll(/\{\{(\d+)\}\}/g)].map(
        (m) => `den-${id}-${m[1]}.webp`,
      ),
    );
    expect(named.size).toBeGreaterThan(5);
    expect([...named].sort()).toEqual(readdirSync(PAINTED_DIR + id).sort());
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
          ? e.name === "lobby-dens"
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

  it("all fit the service worker's den cache twice over", () => {
    // Every den's pictures come in behind the loading screen (lobby-dens/
    // index.ts preloadDens; owner, 9 Dec: switching dens had a delay), so
    // the cache must hold them all, and the version before a deploy too:
    // with 342 pictures in a cache of 320, every start would have
    // downloaded some den again.
    const pictures = DEN_IDS.reduce(
      (n, id) => n + readdirSync(PAINTED_DIR + id).length,
      0,
    );
    const sw = readFileSync("apps/client/src/sw.ts", "utf8");
    const max = Number(
      sw.match(/cache: "arena-dens-v1",[\s\S]*?max: (\d+),/)?.[1],
    );
    expect(max).toBeGreaterThan(0);
    expect(
      pictures * 2,
      `${pictures} den pictures: raise arena-dens-v1's max in sw.ts`,
    ).toBeLessThanOrEqual(max);
  });
});
