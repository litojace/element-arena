// Today's costume and the two directions, as a game page is asked for them.
import type { Browser, Page } from "@playwright/test";
import { previewTailored } from "../../../apps/client/src/skins/tailored/preview";
import "../../../apps/client/src/skins/tailored/index";
import { measureCrops } from "../../champion-redesign/court/crops";
import { directionOf, tailoredLooks, type Version } from "../looks";

/** VERSIONS=today,pick asks for some of them. */
export const VERSIONS = (process.env.VERSIONS ?? "today,a,b").split(
  ",",
) as Version[];

/** Asks the page, before it loads, for a version. */
export const ask = (page: Page, version: Version) =>
  page.addInitScript((asked) => {
    Object.assign(window, { __tailored: asked });
  }, version);

/** Where that version's drawings reach, as the game would measure them. */
export async function cropsOf(browser: Browser, version: Version) {
  const looks = tailoredLooks([3]);
  for (const { look } of looks)
    previewTailored(look!.skin, directionOf(version, look!.skin));
  try {
    return await measureCrops(browser, looks);
  } finally {
    for (const { look } of looks) previewTailored(look!.skin, null);
  }
}
