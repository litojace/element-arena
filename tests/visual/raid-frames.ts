import type { Page } from "@playwright/test";
import type { RaidBossId } from "../../packages/shared/src/raid-roster";

/** The middle of each face in the vertical pictures (600 x 900), as fractions. */
const FACES: Record<RaidBossId, readonly (readonly [number, number])[]> = {
  grumblecrag: [[0.6, 0.4]],
  tidewyrm: [[0.65, 0.58]],
  gloomshade: [[0.57, 0.48]],
  somnara: [[0.53, 0.56]],
  prismatail: [[0.64, 0.42]],
  emberwing: [[0.6, 0.45]],
  "storm-twins": [
    [0.32, 0.25],
    [0.74, 0.55],
  ],
};
/**
 * Where a boss's faces land on its page's stage, as fractions of the stage;
 * and whether its picture is the vertical one and fills the stage.
 */
export async function bossFraming(page: Page, boss: RaidBossId) {
  return page.locator(".rh-stage").evaluate((stage, faces) => {
    const img = stage.querySelector<HTMLImageElement>(".rh-poster img")!,
      frame = img.getBoundingClientRect(),
      css = getComputedStyle(img),
      // object-fit: cover, looking where object-position says.
      scale = Math.max(
        frame.width / img.naturalWidth,
        frame.height / img.naturalHeight,
      ),
      wide = img.naturalWidth * scale,
      tall = img.naturalHeight * scale,
      [across, down] = css.objectPosition
        .split(" ")
        .map((v) => parseFloat(v) / 100);
    return {
      size: [img.naturalWidth, img.naturalHeight],
      covers:
        css.objectFit === "cover" &&
        Math.abs(frame.width - stage.clientWidth) < 1 &&
        Math.abs(frame.height - stage.clientHeight) < 1,
      faces: faces.map(([x, y]) => ({
        x: (x * wide - across * (wide - frame.width)) / frame.width,
        y: (y * tall - down * (tall - frame.height)) / frame.height,
      })),
    };
  }, FACES[boss]);
}
