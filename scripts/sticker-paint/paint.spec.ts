// Paint the comic stickers and save them (playwright.config.ts here says how
// to run it). The painting is the client's own code
// (story/stickers/paint/build.ts), run in the visual harness's page; this
// saves each picture as painted/<id>.webp and, when it painted them all, the
// inputs' hash, the champions' (champion-art.ts) and the Keepers'
// (keeper-art.ts) in painted/inputs.json.
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { championHashes } from "./champion-art";
import { PAINTED_DIR, STICKERS_DIR, inputsHash } from "./inputs.mjs";
import { keeperHashes } from "./keeper-art";

const only = process.env.STICKERS?.split(",").filter(Boolean) ?? [];

test("paint the stickers", async ({ page }) => {
  await page.goto("/");
  const { pictures, drawings, placements, designs } = await page.evaluate(
    async ({ src, only }) => {
      const build: {
        paintStickers: (only: string[]) => Promise<Record<string, string>>;
        championDrawings: () => Record<string, string>;
        keeperPlacements: () => Record<string, string>;
        designNamesInUse: () => Record<string, string>;
      } = await import(/* @vite-ignore */ `/@fs${src}paint/build.ts`);
      return {
        pictures: await build.paintStickers(only),
        drawings: build.championDrawings(),
        placements: build.keeperPlacements(),
        designs: build.designNamesInUse(),
      };
    },
    { src: STICKERS_DIR, only },
  );
  mkdirSync(PAINTED_DIR, { recursive: true });
  for (const [id, base64] of Object.entries(pictures)) {
    const bytes = Buffer.from(base64, "base64");
    writeFileSync(`${PAINTED_DIR}${id}.webp`, bytes);
    console.log(`${id}.webp  ${(bytes.length / 1024).toFixed(0)} KB`);
  }
  if (!only.length)
    writeFileSync(
      `${PAINTED_DIR}inputs.json`,
      JSON.stringify(
        {
          inputs: inputsHash(),
          champions: championHashes(drawings),
          keepers: keeperHashes(placements, designs),
        },
        null,
        2,
      ) + "\n",
    );
});
