import type { Page } from "@playwright/test";
import { resolve } from "node:path";

export type Look = "today" | "a" | "b";

const SAMPLE = `/@fs${resolve("scripts/rites-2-0/sample.ts")}`;

/** Puts a look on the open screen; `picked` raid rites are already taken. */
export async function wearLook(page: Page, look: Look, picked = 0) {
  if (look === "today") return;
  await page.evaluate(
    async ([path, look, picked]) => {
      const sample = await import(/* @vite-ignore */ path as string);
      sample.dress(look, picked);
    },
    [SAMPLE, look, picked] as const,
  );
}
