// Paint the story comic's scenery and save it (playwright.config.ts here
// says how to run it). The painting is the client's own code
// (story/comic/scenery/paint/), run in the visual harness's page, a place at
// a time (paint/sets.ts); this saves each picture as
// scenery/painted/<name>.webp and, when it painted all of a place's, the
// place's hash in painted/<place>.inputs.json.
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import {
  PAINTED_DIR,
  SCENERY_DIR,
  inputsHash,
  inputsNote,
  placeIds,
} from "./inputs.mjs";

const list = (value?: string) => value?.split(",").filter(Boolean) ?? [];
/** Some pictures by name, or whole places by id; both empty: everything. */
const only = list(process.env.SCENERY);
const places = list(process.env.PLACES);

for (const id of placeIds())
  test(`paint ${id}`, async ({ page }) => {
    test.skip(places.length > 0 && !places.includes(id), "not asked for");
    await page.goto("/");
    const pictures = await page.evaluate(
      async ({ src, id, only }) => {
        const [{ paintSet }, { SCENERY_SETS }, { loadShipped }] =
          await Promise.all([
            import(/* @vite-ignore */ `/@fs${src}paint/build.ts`),
            import(/* @vite-ignore */ `/@fs${src}paint/sets.ts`),
            import(/* @vite-ignore */ `/@fs${src}paint/shipped.ts`),
          ]);
        await loadShipped(`/@fs${src}painted/`);
        const set = SCENERY_SETS.find((s: { id: string }) => s.id === id);
        return (
          paintSet as (set: unknown, only: string[]) => Record<string, string>
        )(set, only);
      },
      { src: SCENERY_DIR, id, only },
    );
    mkdirSync(PAINTED_DIR, { recursive: true });
    for (const [name, base64] of Object.entries(pictures)) {
      const bytes = Buffer.from(base64, "base64");
      writeFileSync(`${PAINTED_DIR}${name}.webp`, bytes);
      console.log(`${name}.webp  ${(bytes.length / 1024).toFixed(0)} KB`);
    }
    if (!only.length)
      writeFileSync(
        inputsNote(id),
        JSON.stringify({ inputs: inputsHash(id) }, null, 2) + "\n",
      );
  });
