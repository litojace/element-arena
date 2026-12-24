import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { expect, test } from "vitest";

/*
 * Playwright loads a visual spec, and every module it imports, in plain
 * Node: a client module that lists files with Vite's import.meta.glob throws
 * there, and the whole suite can't be listed, so no shard runs (#1578, 24
 * Dec: an item's name led to the sticker pictures). A run of specs named by
 * path doesn't show it.
 */
const SPECS = resolve("tests/visual");
const IMPORT =
  /^(?:import|export)\s+(?!type\b)(?:[^;"']*?from\s+)?"(\.[^"]+)"/gm;

/** The TypeScript file a relative import names, if it is one. */
function moduleFile(from: string, path: string): string | undefined {
  const base = resolve(dirname(from), path.replace(/\.js$/, ""));
  return [base, `${base}.ts`, `${base}/index.ts`].find(
    (file) => file.endsWith(".ts") && existsSync(file),
  );
}

/** The imports from `spec` to a module that needs Vite, or null. */
function wayToVite(spec: string): string[] | null {
  const from = new Map<string, string | null>([[spec, null]]);
  for (const file of from.keys()) {
    const source = readFileSync(file, "utf8");
    if (/= import\.meta\.glob\b/.test(source)) {
      const way: string[] = [];
      for (let at: string | null = file; at; at = from.get(at) ?? null)
        way.unshift(at.replace(`${resolve(".")}/`, ""));
      return way;
    }
    for (const [, path] of source.matchAll(IMPORT)) {
      const next = moduleFile(file, path);
      if (next && !from.has(next)) from.set(next, file);
    }
  }
  return null;
}

test("no visual spec imports a module that only Vite can load", () => {
  const specs = readdirSync(SPECS).filter((f) => f.endsWith(".spec.ts"));
  expect(specs.length).toBeGreaterThan(100);
  const ways = specs.flatMap((f) => {
    const way = wayToVite(resolve(SPECS, f));
    return way ? [way.join(" -> ")] : [];
  });
  expect(ways).toEqual([]);
});
