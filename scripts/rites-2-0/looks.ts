import type { Page } from "@playwright/test";
import { resolve } from "node:path";

export type Look = "today" | "new";

const SAMPLE = `/@fs${resolve("scripts/rites-2-0/sample.ts")}`;

/** Puts a look on the open screen; `picked` raid rites are already taken. */
export async function wearLook(page: Page, look: Look, picked = 0) {
  if (look === "today") return;
  await page.evaluate(
    async ([path, picked]) => {
      const sample = await import(/* @vite-ignore */ path as string);
      sample.dress(picked);
    },
    [SAMPLE, picked] as const,
  );
}
