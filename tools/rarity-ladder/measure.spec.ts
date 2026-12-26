import { test } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { ownScene } from "../../apps/client/src/skins/own-scene";
import { pieces } from "./pieces";
test("measure", async ({ page }) => {
  await page.goto("/");
  const out: any[] = [];
  for (const p of pieces()) {
    if (p.from === "skin" && !ownScene(p.slot, p.id)) continue;
    const m = await page.evaluate(async ([url, slot, id, own]) => (await import(/* @vite-ignore */ url as string)).measure(slot, id, own),
      ["/@fs" + process.cwd() + "/scripts/ladder/measure.browser.ts", p.slot, p.id, p.from === "skin"] as const);
    out.push({ ...p, ...m });
  }
  writeFileSync(process.env.OUT!, JSON.stringify(out, null, 1));
});
