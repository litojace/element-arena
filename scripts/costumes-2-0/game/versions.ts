// The costumes of before and the tailored ones, as a game page is asked for them.
import type { Browser, Page } from "@playwright/test";
import { previewUntailored } from "../../../apps/client/src/skins/tailored/preview";
import "../../../apps/client/src/skins/tailored/index";
import { offerWaiting } from "../../../apps/client/src/skins/tailored/waiting";
import type { RedesignCrops } from "../../../tests/visual/harness/redesign";
import { measureCrops } from "../../champion-redesign/court/crops";
import { STAGE, WORN } from "../champions";
import { looksOf, type Version } from "../looks";

// The game pictures show the ones waiting for a yes too (waiting.ts).
offerWaiting();

/** VERSIONS=pick asks for one of them. */
export const VERSIONS = (process.env.VERSIONS ?? "today,pick").split(
  ",",
) as Version[];

/**
 * Asks the page, before it loads, for a version. Give it that version's crops
 * (cropsOf) where the page takes none otherwise: the game's own are measured
 * once a costume is on, so a waiting one would lose what stands out of the old
 * look's outline (a rod, a sickle, a sprout).
 */
export const ask = (page: Page, version: Version, crops?: RedesignCrops) =>
  page.addInitScript(
    ([asked, measured]) => {
      Object.assign(window, {
        __tailored: asked,
        ...(measured && { __redesignCrops: measured }),
      });
    },
    [version, crops] as const,
  );

/** Where that version's drawings reach, as the game would measure them. */
export async function cropsOf(browser: Browser, version: Version) {
  const looks = looksOf(WORN.skins, [STAGE]);
  for (const { look } of looks)
    previewUntailored(look!.skin, version === "today");
  try {
    return await measureCrops(browser, looks);
  } finally {
    for (const { look } of looks) previewUntailored(look!.skin, false);
  }
}
