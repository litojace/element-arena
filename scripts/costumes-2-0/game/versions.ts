// The costumes of before and the tailored ones, as a game page is asked for them.
import type { Browser, Page } from "@playwright/test";
import { previewUntailored } from "../../../apps/client/src/skins/tailored/preview";
import "../../../apps/client/src/skins/tailored/index";
import { measureCrops } from "../../champion-redesign/court/crops";
import { COSTUMES } from "../champions";
import { looksOf, type Version } from "../looks";

/** VERSIONS=pick asks for one of them. */
export const VERSIONS = (process.env.VERSIONS ?? "today,pick").split(
  ",",
) as Version[];

/** Asks the page, before it loads, for a version. */
export const ask = (page: Page, version: Version) =>
  page.addInitScript((asked) => {
    Object.assign(window, { __tailored: asked });
  }, version);

/** Where that version's drawings reach, as the game would measure them. */
export async function cropsOf(browser: Browser, version: Version) {
  const looks = looksOf(COSTUMES, [3]);
  for (const { look } of looks)
    previewUntailored(look!.skin, version === "today");
  try {
    return await measureCrops(browser, looks);
  } finally {
    for (const { look } of looks) previewUntailored(look!.skin, false);
  }
}
