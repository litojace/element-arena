// Today's costume and the two directions, as a game page is asked for them.
import type { Browser, Page } from "@playwright/test";
import {
  previewTailored,
  type Direction,
} from "../../../apps/client/src/skins/tailored/preview";
import "../../../apps/client/src/skins/tailored/index";
import { measureCrops } from "../../champion-redesign/court/crops";
import { tailoredLooks } from "../looks";

export const VERSIONS = ["today", "a", "b"] as const;
export type Version = (typeof VERSIONS)[number];
const directionOf = (version: Version): Direction | null =>
  version === "today" ? null : version;

/** Asks the page, before it loads, for a version. */
export const ask = (page: Page, version: Version) =>
  page.addInitScript((direction) => {
    Object.assign(window, { __tailored: direction });
  }, directionOf(version));

/** Where that version's drawings reach, as the game would measure them. */
export async function cropsOf(browser: Browser, version: Version) {
  const looks = tailoredLooks([3]);
  for (const { look } of looks)
    previewTailored(look!.skin, directionOf(version));
  try {
    return await measureCrops(browser, looks);
  } finally {
    for (const { look } of looks) previewTailored(look!.skin, null);
  }
}
