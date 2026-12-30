import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

// The story's screens are a piece of their own (story/story-screens.ts),
// downloaded only by someone the story is open to: nothing the game starts
// with may import them, or every player's start carries them (57 KB
// compressed, 27 Dec 2026).
const SRC = resolve("apps/client/src");

/** The files a file imports to run (types leave no trace, `import()` waits). */
function imports(file: string) {
  const code = readFileSync(file, "utf8");
  const out: string[] = [];
  for (const [, words, from] of code.matchAll(
    /^(?:import|export)\s+((?:[^;"']*?\sfrom\s+)?)["'](\.[^"']+)["'];/gm,
  )) {
    if (/^type\s/.test(words)) continue;
    const base = resolve(dirname(file), from.replace(/\?.*$/, ""));
    const found = [base, `${base}.ts`, join(base, "index.ts")].find(
      (path) => /\.ts$/.test(path) && existsSync(path),
    );
    if (found) out.push(found);
  }
  return out;
}
/** Everything `entry` brings with it, each with the file that asked for it. */
function brings(entry: string) {
  const seen = new Map<string, string>([[entry, ""]]);
  for (const file of seen.keys())
    for (const next of imports(file)) if (!seen.has(next)) seen.set(next, file);
  return seen;
}
const APART = [
  "story/story-screens.ts",
  "story/world/world-map.ts",
  "story/world/world-map-view.ts",
  "story/comic/read-comic.ts",
  "story/comic/comics.ts",
  "story/comic/comic-screen.ts",
].map((file) => join(SRC, file));

describe("the story's screens", () => {
  it("are in nothing the game starts or fights with", () => {
    for (const entry of ["main.ts", "battle-kit.ts"]) {
      const files = brings(join(SRC, entry));
      // It did follow the game's imports.
      expect(files.size, entry).toBeGreaterThan(100);
      const why = APART.filter((file) => files.has(file)).map(
        (file) =>
          `${relative(SRC, file)}, by ${relative(SRC, files.get(file)!)}`,
      );
      expect(why, entry).toEqual([]);
    }
  });

  it("come with their one piece", () => {
    const files = brings(join(SRC, "story/story-screens.ts"));
    for (const file of APART) expect([...files.keys()]).toContain(file);
  });
});
