// Make the Plaza map's pictures from its modeled ground
// (plaza/paint/map.ts) and save them (playwright.config.ts here says how to
// run it).
import { writeFileSync } from "node:fs";
import { test } from "@playwright/test";
import { openPlaza } from "../../tests/visual/helpers";
import { PAINTED_DIR, PLAZA_DIR, inputsHash } from "./inputs.mjs";

test("make the map from the modeled ground", async ({ page }) => {
  await openPlaza(page);
  const maps = (await page.evaluate(
    async ([src, dir]) => {
      const { paintMaps } = await import(
        /* @vite-ignore */ `/@fs${src}paint/map.ts`
      );
      return paintMaps(`/@fs${dir}plaza-ground.webp`);
    },
    [PLAZA_DIR, PAINTED_DIR] as const,
  )) as Record<string, string>;
  for (const [width, base64] of Object.entries(maps)) {
    const bytes = Buffer.from(base64, "base64");
    writeFileSync(`${PAINTED_DIR}plaza-map-${width}.webp`, bytes);
    console.log(`the map, ${width} px: ${Math.round(bytes.length / 1024)} KB`);
  }
  writeFileSync(
    `${PAINTED_DIR}map-inputs.json`,
    JSON.stringify({ inputs: inputsHash() }, null, 2) + "\n",
  );
});
