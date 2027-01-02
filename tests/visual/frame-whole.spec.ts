import { readFileSync, readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

// A frame's picture ends where its viewBox ends: what is drawn past it is cut
// flat (a balloon's top, a cloud's side). Each is drawn again with room all
// round its box, and nothing may show in that room.
const FRAMES_DIR = new URL("../../apps/client/src/frames/", import.meta.url);
/** The frames drawn under this rule: every picture achievements give. */
const PICTURES = readdirSync(FRAMES_DIR)
  .filter((file) =>
    /^collection-(trophy-shelf|packed-bag|museum-piece|undisputed|above-the-clouds|plaza-mayor|eight-courts|whole-crew|seven-bosses|storybook|heart-of-the-party)-/.test(
      file,
    ),
  )
  .map((file) => ({
    file,
    svg: readFileSync(new URL(file, FRAMES_DIR), "utf8"),
  }));

test("no frame is cut by the edge of its own picture", async ({ page }) => {
  expect(PICTURES).toHaveLength(22);
  const cut = await page.evaluate(async (pictures) => {
    const SCALE = 4;
    const ROOM = 8;
    const out: string[] = [];
    for (const { file, svg } of pictures) {
      const [x, y, w, h] = svg
        .match(/viewBox=['"]([^'"]+)/)![1]
        .split(" ")
        .map(Number);
      const [W, H] = [(w + 2 * ROOM) * SCALE, (h + 2 * ROOM) * SCALE];
      const image = new Image(W, H);
      image.src = `data:image/svg+xml,${encodeURIComponent(
        svg.replace(
          /viewBox=(['"])[^'"]+/,
          `viewBox=$1${x - ROOM} ${y - ROOM} ${w + 2 * ROOM} ${h + 2 * ROOM}`,
        ),
      )}`;
      await image.decode();
      const canvas = new OffscreenCanvas(W, H);
      const c = canvas.getContext("2d", { willReadFrequently: true })!;
      c.drawImage(image, 0, 0, W, H);
      const { data } = c.getImageData(0, 0, W, H);
      let past = 0;
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] < 24) continue;
        const px = (((i - 3) / 4) % W) + 0.5;
        const py = Math.floor((i - 3) / 4 / W) + 0.5;
        past = Math.max(
          past,
          ROOM - px / SCALE,
          ROOM - py / SCALE,
          px / SCALE - ROOM - w,
          py / SCALE - ROOM - h,
        );
      }
      // A third of a pixel at the biggest a frame is shown.
      if (past > 0.2) out.push(`${file}: ${past.toFixed(1)} past its box`);
    }
    return out;
  }, PICTURES);
  expect(cut).toEqual([]);
});
