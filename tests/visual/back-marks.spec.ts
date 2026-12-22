import { expect, test } from "@playwright/test";
import { markArt, seenMarks } from "../../scripts/champion-redesign/back-marks";

// A redesigned champion carries a mark of its own on its back (Mossloth's
// snail, Glacelle's snowflake, Wombolder's fossil, Cindrake's plates). A costume piece laid over
// half of one reads as a mistake: every skin shows the mark whole, hides all
// of it, or leaves it out (apps/client/src/champion-redesign/back-mark.ts).

/** Marks a costume may cross: what is held up in front, and falling rain. */
const CROSSED = new Set([
  "duskveil-rainy-day moon",
  "duskveil-neon-campus moon",
  "wombolder-rainy-day fossil",
]);

test("no costume half hides a mark on a champion's back", async ({ page }) => {
  const seen = await seenMarks(page, markArt());
  expect(new Set(seen.map((s) => s.mark)).size).toBe(10);
  const half = seen
    .filter(({ covered }) => covered > 0.003 && covered < 0.985)
    .map(({ skin, mark, covered }) => ({
      name: `${skin} ${mark}`,
      covered: `${Math.round(covered * 100)}%`,
    }));
  expect(half.filter(({ name }) => !CROSSED.has(name))).toEqual([]);
  expect(new Set(half.map(({ name }) => name))).toEqual(CROSSED);
});
