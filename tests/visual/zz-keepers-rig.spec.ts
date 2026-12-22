// Dev only: the rigs' part names.
import { test } from "@playwright/test";
const SRC = new URL("../../apps/client/src/story/den-keepers/", import.meta.url).pathname;
test("rig keys", async ({ page }) => {
  await page.goto("/");
  console.log(await page.evaluate(async (src) => {
    const { RIGS } = await import(/* @vite-ignore */ `/@fs${src}paint/rigs.ts`);
    return Object.entries(RIGS).map(([n, r]: any) => [0, 1, 2].map((f) => `${n} ${f}: ` + r.pieces(r.walk ? r.walk(1) : r.rest(), f).map((p: any) => p.key).join(" ")).join("\n")).join("\n");
  }, SRC));
});
