import { test } from "@playwright/test";
import { writeFileSync, rmSync, mkdirSync } from "node:fs";
import { STICKERS_DIR } from "./inputs.mjs";
const OUT = "/tmp/claude-0/s/878315970677/scratchpad/d5/";
test("drafts", async ({ page }) => {
  await page.goto("/");
  const all = await page.evaluate(async ([s, o]) => (await import(/* @vite-ignore */ `/@fs${s}paint/tmp-drafts.ts`)).drafts(o ? o.split(",") : []), [STICKERS_DIR, process.env.ONLY ?? ""]) as Record<string, string>;
  if (!process.env.ONLY) rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
  for (const [id, url] of Object.entries(all)) writeFileSync(OUT + id + ".png", Buffer.from(url.split(",")[1], "base64"));
});
