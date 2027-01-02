import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const SRC = join(__dirname, "../../apps/client/src");
const sheets = (readdirSync(SRC, { recursive: true }) as string[])
  .filter((file) => file.endsWith(".css"))
  .map((file) => ({ file, css: readFileSync(join(SRC, file), "utf8") }));

/** A color token that isn't there paints nothing and says nothing: a Mythical
 *  pet's ring in the pick room asked for `--r-mythical` (the token is
 *  `--r-mythic`) and had no color of its own. */
describe("rarity color tokens", () => {
  test("every one a stylesheet reads is defined", () => {
    const all = sheets.map((s) => s.css).join("\n");
    const defined = new Set(
      [...all.matchAll(/(--r-[\w-]+)\s*:/g)].map((m) => m[1]),
    );
    expect(defined).toContain("--r-mythic");
    const missing = sheets.flatMap(({ file, css }) =>
      [...css.matchAll(/var\((--r-[\w-]+)\)/g)]
        .filter((m) => !defined.has(m[1]))
        .map((m) => `${file}: ${m[1]}`),
    );
    expect(missing).toEqual([]);
  });
});
