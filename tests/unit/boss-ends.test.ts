// Each boss as a raid's results show it, beaten or still standing: drawn by
// its battle rig ahead of time (scripts/boss-redesign/ends.ts).
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  BOSS_ENDS,
  endFile,
  endHash,
  notedEndHash,
} from "../../scripts/boss-redesign/end-inputs";
import { GUIDES } from "../../scripts/boss-redesign/guide-inputs";
import { bossEndUrl } from "../../apps/client/src/results/stage/boss-pictures";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";

const RUN = "npx tsx scripts/boss-redesign/ends.ts";

/**
 * How tall a picture may be before its boss is cut off at the top of a phone:
 * at 844 × 390 its foot is 269 px down, at 0.384 px for each of its own
 * (themes/poster/results.css, .rx-boss).
 */
const TALLEST = 700;
/** How tall a WebP with alpha is, from its header (VP8X). */
function heightOf(file: string) {
  const head = readFileSync(file).subarray(0, 30),
    kind = head.toString("latin1", 12, 16);
  if (kind !== "VP8X") throw Error(`${file}: "${kind}", not a VP8X picture`);
  return head.readUIntLE(27, 3) + 1;
}

describe("the bosses on the results' court", () => {
  it.each(GUIDES)("$guide is of the drawing as it is now", (it) => {
    expect(
      notedEndHash(it),
      `${it.boss}'s drawing, pose or rig changed since its end pictures were drawn: run \`${RUN} ${it.guide}\` and commit painted/end/`,
    ).toBe(endHash(it));
    for (const { end } of BOSS_ENDS)
      expect(existsSync(endFile(it, end)), endFile(it, end)).toBe(true);
  });
  it.each(GUIDES)("$guide is whole on a phone, however it ended", (it) => {
    for (const { end } of BOSS_ENDS)
      expect(heightOf(endFile(it, end)), end).toBeLessThanOrEqual(TALLEST);
  });
  it.each(RAID_BOSS_ORDER)(
    "%s has a picture for every way its raid can end",
    (boss) => {
      for (const { end, gilded, beaten } of BOSS_ENDS)
        expect(bossEndUrl(boss, gilded, beaten), end).toContain(`-${end}.webp`);
    },
  );
});
