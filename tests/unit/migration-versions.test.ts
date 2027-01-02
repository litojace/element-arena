import { readdirSync } from "node:fs";
import { expect, it } from "vitest";

// Two pull requests can each add a migration with the same version: the one
// merged second would then run in an order nobody chose, or not at all with
// tools that go by the version (1 Jan 2027, the coin packs and the training
// match). These pairs reached production before this check, and stay.
const PAIRS_IN_PRODUCTION = [
  "065",
  "066",
  "067",
  "068",
  "070",
  "071",
  "073",
  "20261204120000",
  "20261217120000",
];

it("gives every migration a version of its own", () => {
  const files = new Map<string, string[]>();
  for (const file of readdirSync("supabase/migrations").sort()) {
    const version = /^\d+[a-z]?(?=_.*\.sql$)/.exec(file)?.[0];
    if (version) files.set(version, [...(files.get(version) ?? []), file]);
  }
  const shared = [...files].filter(
    ([version, names]) =>
      names.length > 1 && !PAIRS_IN_PRODUCTION.includes(version),
  );
  expect(shared, "rename the newer file to a free, later version").toEqual([]);
});
