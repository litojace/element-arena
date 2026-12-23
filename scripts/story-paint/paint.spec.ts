// Paint the story comic's scenery and save it (playwright.config.ts here
// says how to run it). The painting is the client's own code
// (story/comic/scenery/paint/build.ts), run in the visual harness's page;
// this saves each picture as scenery/painted/<name>.webp and, when it
// painted them all, the inputs' hash in painted/inputs.json.
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { PAINTED_DIR, SCENERY_DIR, inputsHash } from "./inputs.mjs";

const only = process.env.SCENERY?.split(",").filter(Boolean) ?? [];

test("paint the Vale", async ({ page }) => {
  await page.goto("/");
  const pictures = await page.evaluate(
    async ({ src, only }) => {
      const { paintScenery } = await import(
        /* @vite-ignore */ `/@fs${src}paint/build.ts`
      );
      return (paintScenery as (only: string[]) => Record<string, string>)(only);
    },
    { src: SCENERY_DIR, only },
  );
  mkdirSync(PAINTED_DIR, { recursive: true });
  for (const [name, base64] of Object.entries(pictures)) {
    const bytes = Buffer.from(base64, "base64");
    writeFileSync(`${PAINTED_DIR}${name}.webp`, bytes);
    console.log(`${name}.webp  ${(bytes.length / 1024).toFixed(0)} KB`);
  }
  if (!only.length)
    writeFileSync(
      `${PAINTED_DIR}inputs.json`,
      JSON.stringify({ inputs: inputsHash() }, null, 2) + "\n",
    );
});
