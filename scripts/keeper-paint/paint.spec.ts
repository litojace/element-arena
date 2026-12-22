// Paint every small Keeper and save it (playwright.config.ts here says how to
// run it). The painting is the client's own code (keepers/paint/), run in
// the visual harness's page; this saves each sheet as WebP
// (painted/keeper-<id>.webp: the service worker keeps them by that name,
// sw.ts) and every part's box in painted/sheets.ts.
import { test, expect } from "@playwright/test";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { format } from "prettier";
import { KEEPERS_DIR, PAINTED_DIR, inputsHash } from "./inputs.mjs";

/** WebP quality: a face at 60 px has no detail to spare. */
const QUALITY = 0.92;

test("paint the Keepers", async ({ page }) => {
  await page.goto("/");
  const sheets = await page.evaluate(
    async ({ src, quality }) => {
      const { paintKeepers } = await import(
        /* @vite-ignore */ `/@fs${src}paint/paint-build.ts`
      );
      const out = [];
      for (const sheet of paintKeepers()) {
        const picture = new Image();
        picture.src = sheet.png;
        await picture.decode();
        const canvas = document.createElement("canvas");
        canvas.width = picture.naturalWidth;
        canvas.height = picture.naturalHeight;
        canvas.getContext("2d")!.drawImage(picture, 0, 0);
        const data = canvas.toDataURL("image/webp", quality);
        if (!data.startsWith("data:image/webp;base64,"))
          throw new Error("This browser can't write WebP");
        out.push({
          id: sheet.id as string,
          w: sheet.w as number,
          h: sheet.h as number,
          parts: sheet.parts as unknown[],
          webp: data.slice(data.indexOf(",") + 1),
        });
      }
      return out;
    },
    { src: KEEPERS_DIR, quality: QUALITY },
  );
  expect(sheets).toHaveLength(8);
  rmSync(PAINTED_DIR, { recursive: true, force: true });
  mkdirSync(PAINTED_DIR, { recursive: true });
  for (const { id, webp } of sheets)
    writeFileSync(
      `${PAINTED_DIR}keeper-${id}.webp`,
      Buffer.from(webp, "base64"),
    );
  const boxes = Object.fromEntries(
    sheets.map(({ id, w, h, parts }) => [id, { w, h, parts }]),
  );
  writeFileSync(
    PAINTED_DIR + "sheets.ts",
    await format(
      `// Made by scripts/keeper-paint (docs/den-keepers.md, "Painted once").
// Don't edit: change the Keeper's look or its perch and run it again.
import type { KeeperSheet } from "../parts";
export const SHEETS = ${JSON.stringify(boxes)} satisfies Record<string, KeeperSheet>;
`,
      { parser: "typescript" },
    ),
  );
  writeFileSync(
    PAINTED_DIR + "inputs.json",
    JSON.stringify({ inputs: inputsHash() }, null, 2) + "\n",
  );
});
