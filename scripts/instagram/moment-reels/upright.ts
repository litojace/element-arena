/**
 * The fight's page made upright (README.md here): the game only plays
 * sideways, so the fight is opened that way and the page is turned once it
 * runs, its court filling all of it.
 */
import type { Page } from "@playwright/test";
import { cameraView, showSteered } from "../../app-store/preview/battles";
import { step } from "../../app-store/preview/film";
import { PAGE } from "./plan";

/** The game leaves a band over an upright court; a film has none. */
const FILLS = `.arena-frame { inset: 0 !important; width: 100% !important; height: 100% !important; max-width: none !important; max-height: none !important; }`;
/** Frames the game's own camera takes to settle on the page's new size. */
const SETTLES = 12;

/** Before the clock stops. */
export async function turnUpright(page: Page) {
  await page.addStyleTag({ content: FILLS });
  await page.setViewportSize({ width: PAGE.width, height: PAGE.height });
  await page.waitForTimeout(500);
  const court = (await page.locator("#game canvas").first().boundingBox())!;
  const off = [
    court.x,
    court.y,
    court.width - PAGE.width,
    court.height - PAGE.height,
  ];
  if (off.some((px) => Math.abs(px) > 1))
    throw new Error(
      `the court does not fill the page: ${JSON.stringify(court)}`,
    );
}

/** World units across the game's own view of the upright page, once it has
 * been drawn at that size. */
export async function ownWidth(page: Page) {
  const widths: number[] = [];
  for (let f = 0; f < SETTLES; f++) {
    await showSteered(page, 0, null);
    await step(page);
    widths.push((await cameraView(page)).width);
  }
  const [before, now] = widths.slice(-2);
  if (Math.abs(now - before) > 0.5)
    throw new Error(`the game's own view still moves: ${before} to ${now}`);
  return now;
}
