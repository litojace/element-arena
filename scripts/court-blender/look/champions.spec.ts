/** Each champion's picture, for what stands out from a court (contrast.py). */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "@playwright/test";
import { openHub } from "../../../tests/visual/helpers";

const OUT = resolve(process.env.OUT ?? "court-look"),
  ROOT = fileURLToPath(new URL("../../../", import.meta.url));

test("the champions, from the front", async ({ page }) => {
  mkdirSync(OUT, { recursive: true });
  await openHub(page);
  const cast = await page.evaluate(async (root) => {
    const { creatureSvg } = await import(
      `/@fs${root}apps/client/src/creature-design.ts`
    );
    const { CHARACTERS } = await import(
      `/@fs${root}packages/shared/src/index.ts`
    );
    const ids = Object.keys(CHARACTERS);
    return Promise.all(
      ids.map(async (id) => {
        const image = new Image();
        image.src = `data:image/svg+xml,${encodeURIComponent(creatureSvg(id))}`;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 160;
        canvas.getContext("2d")!.drawImage(image, 0, 0, 160, 160);
        return { id, png: canvas.toDataURL("image/png").split(",")[1] };
      }),
    );
  }, ROOT);
  for (const { id, png } of cast)
    writeFileSync(join(OUT, `champion-${id}.png`), Buffer.from(png, "base64"));
  console.log(`${cast.length} champions`);
});
