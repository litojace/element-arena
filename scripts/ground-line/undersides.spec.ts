import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "@playwright/test";
import type { Undersides } from "../../apps/client/src/animation/on-ground";
import { writeUndersides } from "./files";

/** README.md beside this file says how to run this. */
const HERE = dirname(fileURLToPath(import.meta.url));

test("undersides: what the game keeps of each tail", async ({ page }) => {
  await page.route("**/blank", (route) =>
    route.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/blank");
  const measured = await page.evaluate(
    async ([module]) =>
      (await import(/* @vite-ignore */ module as string)).allUndersides(),
    [`/@fs${HERE}/undersides.ts`] as const,
  );
  const looks: Undersides = {},
    prints: Record<string, string> = {};
  for (const { key, views, print } of measured)
    [looks[key], prints[key]] = [views, print];
  writeUndersides(looks, prints);
});
