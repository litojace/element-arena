import type { Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { stepFight } from "../../../tests/visual/replayed-fight";

/** The fight goes on for `ticks`, a picture a tick, for clip.sh; `step` plays one. */
export async function film(
  page: Page,
  folder: string,
  ticks: number,
  step = () => stepFight(page, 1),
) {
  mkdirSync(folder, { recursive: true });
  for (let tick = 0; tick < ticks; tick++) {
    await step();
    const path = join(folder, `${String(tick).padStart(4, "0")}.jpg`);
    await page.screenshot({ path, type: "jpeg", quality: 88, scale: "css" });
  }
}
