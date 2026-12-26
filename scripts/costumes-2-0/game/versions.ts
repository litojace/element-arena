// The costumes of before and the tailored ones, as a game page is asked for them.
import type { Browser, Page } from "@playwright/test";
import { previewUntailored } from "../../../apps/client/src/skins/tailored/preview";
import "../../../apps/client/src/skins/tailored/index";
import { measureCrops } from "../../champion-redesign/court/crops";
import { GROUPS, tailoredLooks, type Group, type Version } from "../looks";

const group = (process.env.GROUP ?? "hon-viet") as Group;
if (!(group in GROUPS))
  throw new Error(`GROUP=${group}: one of ${Object.keys(GROUPS).join(", ")}`);
/** One skin of the group on its own (SKIN=lumoth-goldmend), to tell which of
 * them a cost comes from. */
const only = process.env.SKIN,
  skins = only ? GROUPS[group].filter((skin) => skin === only) : GROUPS[group];
if (!skins.length) throw new Error(`SKIN=${only}: not in GROUP=${group}`);
/** The skins worn: GROUP=mythicals for another group than the trial's. */
export const WORN = { name: group, skins };
/** The Awakening stage they are worn at, STAGE=1 for the first. */
export const STAGE = Number(process.env.STAGE) || 3;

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
  const looks = tailoredLooks([STAGE], WORN.skins);
  for (const { look } of looks)
    previewUntailored(look!.skin, version === "today");
  try {
    return await measureCrops(browser, looks);
  } finally {
    for (const { look } of looks) previewUntailored(look!.skin, false);
  }
}
