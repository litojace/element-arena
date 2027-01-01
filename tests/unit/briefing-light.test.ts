import { expect, it } from "vitest";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";
import { SPIRE_ZONES } from "../../packages/shared/src/spire";
import colors from "../../apps/client/src/briefing/place-light.json";
import { STAGE_PLACES } from "../../apps/client/src/briefing/stage-places";

it("every place a briefing opens on has its own colors ready", () => {
  // A new one: scripts/stage-briefings/light.spec.ts measures it.
  expect(Object.keys(colors).sort()).toEqual(
    [
      ...new Set(Object.values(STAGE_PLACES)),
      ...Object.keys(SPIRE_ZONES).map((zone) => `spire ${zone}`),
      ...RAID_BOSS_ORDER.map((boss) => `raid ${boss}`),
    ].sort(),
  );
  for (const [place, bands] of Object.entries(colors))
    for (const band of bands) expect(band, place).toMatch(/^#[0-9a-f]{6}$/);
});
