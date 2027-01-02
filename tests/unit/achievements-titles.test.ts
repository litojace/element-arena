import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import {
  MIGRATION,
  withTitleRows,
} from "../../scripts/achievements/title-rows.mts";

// The titles the achievements give, as the migration adds them.
it("the migration adds the catalogue's titles, no more and no fewer", () => {
  const sql = readFileSync(MIGRATION, "utf8");
  expect(
    withTitleRows(sql) === sql,
    "run npx tsx scripts/achievements/title-rows.mts",
  ).toBe(true);
});
it("writes an apostrophe as SQL takes it", () => {
  const made = withTitleRows("-- titles:begin\n-- titles:end", [
    { name: "Can't Sit Still", tier: "rare", goal: "Dash 300 times" },
  ]);
  expect(made).toContain("('Can''t Sit Still', 'Dash 300 times.', ");
});
