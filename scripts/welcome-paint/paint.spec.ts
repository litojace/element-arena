// Paint the welcome deck and save it (playwright.config.ts here says how).
// The painting is the client's own code (welcome-deck/paint/), run in the
// visual harness's page; each picture goes to welcome-deck/painted/.
import { test } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { DECK_DIR, PAINTED_DIR, inputsHash } from "./inputs.mjs";

/** Some pictures by name (`PICTURES=wheel,nest`); empty: everything. */
const only = process.env.PICTURES?.split(",").filter(Boolean) ?? [];

test("paint the welcome deck", async ({ page }) => {
  await page.goto("/");
  const pictures = await page.evaluate(
    async ({ src, only }) => {
      const [{ paintSet }, { DECK_PICTURES }] = await Promise.all([
        import(
          /* @vite-ignore */ `/@fs${src}../story/comic/scenery/paint/build.ts`
        ),
        import(/* @vite-ignore */ `/@fs${src}paint/pictures.ts`),
      ]);
      return paintSet(
        { id: "welcome-deck", pictures: DECK_PICTURES },
        only,
      ) as Record<string, string>;
    },
    { src: DECK_DIR, only },
  );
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
