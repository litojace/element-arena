// Asks a page, before it loads, for a costume that waits for its yes
// (waiting.ts): with where its drawings reach, for the game's own crops are
// measured once a costume is on. A skin that isn't waiting changes nothing.
import type { Page } from "@playwright/test";
import {
  offerWaiting,
  WAITING,
} from "../../apps/client/src/skins/tailored/waiting";
import { measureCrops } from "../champion-redesign/court/crops";
import { looksOf, SKIN_STAGES, type Version } from "./looks";

export async function showWaiting(page: Page, skin: string) {
  if (!(skin in WAITING)) return;
  offerWaiting();
  const crops = await measureCrops(
    page.context().browser()!,
    looksOf([skin], SKIN_STAGES),
  );
  await page.addInitScript(
    ([version, crops]) =>
      Object.assign(window, { __tailored: version, __redesignCrops: crops }),
    ["pick" satisfies Version, crops] as const,
  );
}
