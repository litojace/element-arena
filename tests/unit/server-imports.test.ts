import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { expect, it } from "vitest";

/**
 * The production server runs its tsc output with plain Node
 * (`npm run start`). `@arena/shared` resolves to the package's TypeScript
 * source (`packages/shared/package.json` "exports": "./src/index.ts"), which
 * Node on Render can't load, so a server file that imports the package by
 * name crashes the server at start (ERR_UNKNOWN_FILE_EXTENSION, 5 Dec: every
 * deploy from #913 to #946 failed this way). vitest and tsx read .ts, so no
 * other test sees it. Server files import shared code by relative path
 * (`../../../packages/shared/src/index.js`), which tsc compiles into the
 * server's own dist.
 */
const SERVER_SRC = join(__dirname, "../../apps/server/src");

function serverFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return serverFiles(path);
    return /\.ts$/.test(entry.name) && !/\.d\.ts$/.test(entry.name)
      ? [path]
      : [];
  });
}

it("no server file imports @arena/shared by package name", () => {
  const bare =
    /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)["']@arena\/shared(?:\/[^"']*)?["']/;
  const offenders = serverFiles(SERVER_SRC)
    .filter((file) => bare.test(readFileSync(file, "utf8")))
    .map((file) => relative(SERVER_SRC, file));
  expect(offenders).toEqual([]);
});
