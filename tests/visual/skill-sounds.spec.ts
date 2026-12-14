/**
 * Each champion's own cast sounds (apps/client/src/skill-sounds/), played
 * through playRecipe in Chromium and measured (tests/visual/sfx-measure.ts):
 * every one sits at its slot's loudness on a phone, within a decibel, and
 * peaks no higher than the shared recipes did. The unit test
 * (tests/unit/skill-sounds.test.ts) checks the rest without playing them.
 */
import { expect, test } from "@playwright/test";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

test("every champion's skill sounds sit at their slot's loudness", async ({
  page,
}) => {
  await page.goto("/");
  const rows = await page.evaluate(async (root) => {
    const src = (f: string) => `/@fs${root}/${f}`;
    const m = await import(src("tests/visual/sfx-measure.ts"));
    const { SKILL_SOUNDS } = await import(
      src("apps/client/src/skill-sounds/index.ts")
    );
    const { skillSound } = await import(src("apps/client/src/sfx-recipes.ts"));
    const noise = m.seedRandom();
    const out = [];
    for (const [id, recipe] of Object.entries(SKILL_SOUNDS)) {
      const slot = skillSound(id).slot;
      const { buffer } = await m.renderCasts([{ recipe, at: 0 }], noise, null);
      out.push({
        id,
        slot,
        target: m.SLOT_LOUDNESS[slot],
        tolerance: m.LOUDNESS_TOLERANCE,
        maxPeak: m.MAX_PEAK_DB,
        ...(await m.measure(buffer)),
      });
    }
    return out;
  }, ROOT);
  expect(rows.length).toBeGreaterThan(0);
  for (const r of rows) {
    const where = `${r.id} (${r.slot}): ${r.phoneDb} dB against ${r.target}`;
    expect(Math.abs(r.phoneDb - r.target), where).toBeLessThanOrEqual(
      r.tolerance,
    );
    expect(r.peakDb, `${r.id} peaks at ${r.peakDb} dBFS`).toBeLessThanOrEqual(
      r.maxPeak,
    );
  }
});
