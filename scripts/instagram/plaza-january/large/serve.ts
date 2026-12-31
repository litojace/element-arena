/** Gives a page the large pictures (paint.spec.ts) in place of the game's. */
import type { Page } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { PAINTED_DIR } from "../../../plaza-paint/inputs.mjs";
import { GROUND, INDEX, LARGE, REGION } from "./region";

/** Before the page opens: each sprite's picture, where there is a large one. */
export async function serveLarge(page: Page) {
  if (!existsSync(`${LARGE}/${INDEX}`))
    throw new Error(`no large pictures in ${LARGE}: run large/paint.spec.ts`);
  const large: Record<string, string> = JSON.parse(
    readFileSync(`${LARGE}/${INDEX}`, "utf8"),
  );
  const { sprites } = JSON.parse(
    readFileSync(`${PAINTED_DIR}manifest.json`, "utf8"),
  ) as { sprites: Record<string, { file: string }> };
  const byFile = new Map(
    Object.entries(sprites).map(([key, s]) => [s.file, large[key]]),
  );
  await page.route(/\/plaza\/painted\/[^/]+\.webp/, (route) => {
    const file = byFile.get(
      path.basename(new URL(route.request().url()).pathname),
    );
    if (!file || route.request().resourceType() !== "image")
      return route.continue();
    return route.fulfill({ path: `${LARGE}/${file}` });
  });
  await page.route("**/large-ground.png", (route) =>
    route.fulfill({ path: `${LARGE}/${GROUND}` }),
  );
}

/** Once it is open: the ground, laid over the game's own (patches.ts). */
export const layLargeGround = (page: Page) =>
  page.evaluate(async ({ x0, y0, x1, y1 }) => {
    const im = new Image();
    im.src = "/large-ground.png";
    await im.decode();
    const sharp = await createImageBitmap(im);
    (window as any).__largeGround = (g: CanvasRenderingContext2D) =>
      g.drawImage(sharp, x0, y0, x1 - x0, y1 - y0);
  }, REGION);
