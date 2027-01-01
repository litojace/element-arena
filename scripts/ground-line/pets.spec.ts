import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync, writeFileSync } from "node:fs";
import { test } from "@playwright/test";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";

/** README.md beside this file says how to run this. */
const HERE = dirname(fileURLToPath(import.meta.url)),
  OUT = resolve(process.env.OUT ?? "ground-line");

test("pets: each look standing and walking, every way", async ({ page }) => {
  await page.route("**/blank", (route) =>
    route.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/blank");
  const seen = await page.evaluate(
    async ([module, ids]) =>
      (await import(/* @vite-ignore */ module as string)).petsOnGround(ids, [
        "side",
        "front",
        "back",
      ]),
    [`/@fs${HERE}/pets.ts`, Object.keys(PET_SKIN_BY_ID)] as const,
  );
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}/pets.json`, JSON.stringify(seen));
});
