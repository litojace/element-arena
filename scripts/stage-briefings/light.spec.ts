/**
 * Measures each briefing place's colors, in bands from its top to its foot,
 * from its picture in the real client, into briefing/place-light.json. Run it
 * after a place, a court or a Spire zone is painted anew:
 * LIGHT=1 npx playwright test --config scripts/stage-briefings/playwright.config.ts light
 * Only some: add -g "sky-terrace|spire 2"; the others keep what they have.
 */
import { expect, test } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { STAGE_PLACES } from "../../apps/client/src/briefing/stage-places";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";
import { SPIRE_ZONES, spireZoneStart } from "../../packages/shared/src/spire";
import { openBriefing, type Briefing } from "./briefings";

const OUT = resolve("apps/client/src/briefing/place-light.json");
const BANDS = 8;
const SIZE = { name: "844x390", width: 844, height: 390, phone: true };

const places: Record<string, Briefing["room"]> = {};
for (const [stage, place] of Object.entries(STAGE_PLACES))
  places[place] ??= { stage };
for (const zone of Object.keys(SPIRE_ZONES))
  places[`spire ${zone}`] = {
    kind: "spire",
    options: { floor: spireZoneStart(Number(zone)), stage: "briefing" },
  };
for (const id of RAID_BOSS_ORDER)
  places[`raid ${id}`] = {
    kind: "raid",
    options: { boss: id, phase: "briefing" },
  };

if (process.env.LIGHT) {
  const measured: Record<string, string[]> = {};
  test.describe.configure({ mode: "serial" });
  for (const [key, room] of Object.entries(places))
    test(key, async ({ browser }) => {
      const { page } = await openBriefing(
        browser,
        { name: key, what: key, room },
        SIZE,
        "en",
      );
      await page.locator(".bf-comic.is-drawn").waitFor({ timeout: 60_000 });
      await page.addStyleTag({
        content: `body > :not(:has(.bf)), .bf > :not(.bf-scene), .bf-cast { visibility: hidden !important }`,
      });
      await page.waitForTimeout(500);
      const picture = (await page.screenshot()).toString("base64");
      measured[key] = await page.evaluate(
        async ([png, bands]) => {
          const image = new Image();
          image.src = `data:image/png;base64,${png}`;
          await image.decode();
          const canvas = document.createElement("canvas");
          canvas.width = image.width;
          canvas.height = image.height;
          const c = canvas.getContext("2d")!;
          c.drawImage(image, 0, 0);
          const tall = Math.floor(image.height / bands);
          return Array.from({ length: bands }, (_, band) => {
            const { data } = c.getImageData(0, band * tall, image.width, tall);
            const sum = [0, 0, 0];
            for (let i = 0; i < data.length; i += 4)
              for (const k of [0, 1, 2]) sum[k] += data[i + k];
            return `#${sum
              .map((v) =>
                Math.round(v / (data.length / 4))
                  .toString(16)
                  .padStart(2, "0"),
              )
              .join("")}`;
          });
        },
        [picture, BANDS] as const,
      );
      expect(new Set(measured[key]).size, key).toBeGreaterThan(1);
      await page.close();
    });
  test.afterAll(() => {
    const all = { ...JSON.parse(readFileSync(OUT, "utf8")), ...measured };
    // In the places' own order, without those no briefing opens on any more.
    const kept = Object.keys(places)
      .filter((key) => all[key])
      .map((key) => [key, all[key]]);
    writeFileSync(
      OUT,
      `${JSON.stringify(Object.fromEntries(kept), null, 2)}\n`,
    );
  });
}
