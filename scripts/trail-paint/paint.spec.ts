// Paint the story trails' pictures and save them (playwright.config.ts here
// says how to run it). The painting is the client's own code
// (story/world/trail/paint/build.ts), run in the visual harness's page;
// this saves each picture as trail/painted/<name>.webp and, when it painted
// them all, the inputs' hash and each trail's stops in painted/inputs.json.
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { trailFrame } from "../../apps/client/src/story/world/trail/paint/trail-frame";
import { PAINTED_DIR, TRAIL_DIR, inputsHash } from "./inputs.mjs";

const only = process.env.TRAILS?.split(",").filter(Boolean) ?? [];

test("paint the trails", async ({ page }) => {
  await page.goto("/");
  const pictures = await page.evaluate(
    async ({ src, only }) => {
      const { paintTrails } = await import(
        /* @vite-ignore */ `/@fs${src}paint/build.ts`
      );
      return (paintTrails as (only: string[]) => Record<string, string>)(only);
    },
    { src: TRAIL_DIR, only },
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
      JSON.stringify(
        {
          inputs: inputsHash(Object.keys(pictures)),
          stops: Object.fromEntries(
            STORY_CHAPTERS.map((c) => [c.id, trailFrame(c).ids]),
          ),
        },
        null,
        2,
      ) + "\n",
    );
});
