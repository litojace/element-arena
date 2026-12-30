// What the story's painted world is made from: every script here and the
// Spire poster whose tower and materials it borrows (kit.py). paint.py's
// pictures are committed with this hash beside them (`node
// scripts/world-map-paint/inputs.mjs` writes it, after looking at them);
// tests/unit/world-map-paint.test.ts fails when a script has changed since.
import { readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { hashOf } from "../paint-inputs.mjs";

const HERE = "scripts/world-map-paint/";
const root = (path) => fileURLToPath(new URL(`../../${path}`, import.meta.url));
export const PAINTED_DIR = root("apps/client/src/story/world/painted/");
export const NOTE = `${PAINTED_DIR}inputs.json`;
export const inputsHash = () =>
  hashOf([
    ...readdirSync(root(HERE))
      .filter((file) => file.endsWith(".py"))
      .sort()
      .map((file) => HERE + file),
    "scripts/spire-poster/model.py",
  ]);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(NOTE, `${JSON.stringify({ hash: inputsHash() }, null, 2)}\n`);
  console.log(`wrote ${NOTE}`);
}
