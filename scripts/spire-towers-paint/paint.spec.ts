// Paint the far towers and save them (playwright.config.ts here says how to
// run it), with the hash of what they were painted from.
import { test } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { SCENERY_DIR } from "../story-paint/inputs.mjs";
import { NOTE, PICTURE, TOWERS_DIR, inputsHash } from "./inputs.mjs";

test("paint the far towers", async ({ page }) => {
  await page.goto("/");
  const picture = await page.evaluate(
    async ({ towers, scenery }) => {
      const [{ FAR_TOWERS }, { paintPicture, webpOf }] = await Promise.all([
        import(/* @vite-ignore */ `/@fs${towers}paint/build-towers.ts`),
        import(/* @vite-ignore */ `/@fs${scenery}paint/build.ts`),
      ]);
      return webpOf(paintPicture("far-towers", FAR_TOWERS)) as string;
    },
    { towers: TOWERS_DIR, scenery: SCENERY_DIR },
  );
  const bytes = Buffer.from(picture, "base64");
  writeFileSync(PICTURE, bytes);
  writeFileSync(NOTE, JSON.stringify({ hash: inputsHash() }) + "\n");
  console.log(`far-towers.webp  ${(bytes.length / 1024).toFixed(0)} KB`);
});
