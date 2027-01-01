/** A court's own textures as the game made them: their pictures and sizes. */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";

/** Every texture whose key has `court` in it, saved as
 *  `<out>/<key>-<level>.png`, with their sizes in `textures-<level>.json`. */
export async function saveTextures(
  page: Page,
  court: string,
  out: string,
  level: string,
) {
  const made = await page.evaluate((court) => {
    const w = window as any;
    const { textures } = (w.__battle ?? w.__spireGame).scene.getScene("arena");
    return (textures.getTextureKeys() as string[])
      .filter((key) => key.includes(court))
      .map((key) => {
        const from = textures.get(key).getSourceImage() as HTMLCanvasElement;
        const canvas = document.createElement("canvas");
        canvas.width = from.width;
        canvas.height = from.height;
        canvas.getContext("2d")!.drawImage(from, 0, 0);
        const png = canvas.toDataURL("image/png").split(",")[1];
        return { key, width: from.width, height: from.height, png };
      });
  }, court);
  if (made.length === 0) throw new Error(`${court}: no texture of its own`);
  const sizes = made.map(({ key, width, height, png }) => {
    writeFileSync(join(out, `${key}-${level}.png`), Buffer.from(png, "base64"));
    return { key, width, height, mb: (width * height * 4) / 2 ** 20 };
  });
  writeFileSync(
    join(out, `textures-${level}.json`),
    JSON.stringify(sizes, null, 2),
  );
  const total = sizes.reduce((sum, { mb }) => sum + mb, 0);
  for (const { key, width, height, mb } of sizes)
    console.log(`${key}  ${width}x${height}  ${mb.toFixed(1)} MB`);
  console.log(`${court} ${level}: ${total.toFixed(1)} MB of textures`);
}
