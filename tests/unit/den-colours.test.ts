import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// A den is the same room whoever stands in it (owner, 4 Dec): the fighter's
// colour is the top bar's band, never a drawing's (docs/lobby-dens.md).
const root = join(__dirname, "../../apps/client/src/lobby-dens");
const files = [
  "kit.ts",
  ...readdirSync(join(root, "dens")).map((f) => join("dens", f)),
];

describe("den colours", () => {
  it.each(files)("%s draws nothing in the fighter's colour", (file) => {
    const code = readFileSync(join(root, file), "utf8");
    expect(code).not.toMatch(/var\(--fighter/);
  });
});
