import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  TIMING_DOC,
  timingDoc,
} from "../../scripts/skill-sfx/skill-timing-table";

/** Prettier pads the table's columns: compare the words alone. */
const words = (text: string) =>
  text
    .replace(/-{3,}/g, "---")
    .replace(/[ \t]+/g, " ")
    .trim();

describe("the skill timing table", () => {
  it("says what every skill does in the simulation today", () => {
    // A failure means a skill's length, count or sound changed. Run
    // `npx tsx scripts/skill-sfx/skill-timing-table.ts`, read the diff, and
    // check that skill's sound still fits it (docs/audio/skill-sounds.md).
    expect(words(timingDoc())).toBe(words(readFileSync(TIMING_DOC, "utf8")));
  });
});
