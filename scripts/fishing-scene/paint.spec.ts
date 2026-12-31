// Paint the fishing close-up's pictures and save them (paint.config.ts here
// says how to run it). The painting is the client's own code
// (plaza/fight/paint/), run in the visual harness's page.
import { test } from "@playwright/test";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { FIGHT_DIR, PAINTED_DIR, inputsHash } from "./inputs.mjs";

test("paint the fishing close-up", async ({ page }) => {
  await page.goto("/");
  const made = await page.evaluate(async (src) => {
    const { paintAll } = await import(
      /* @vite-ignore */ `/@fs${src}paint/build.ts`
    );
    return paintAll() as Record<string, string>;
  }, FIGHT_DIR);
  rmSync(PAINTED_DIR, { recursive: true, force: true });
  mkdirSync(PAINTED_DIR, { recursive: true });
  let total = 0;
  for (const [name, base64] of Object.entries(made)) {
    const bytes = Buffer.from(base64, "base64");
    total += bytes.length;
    writeFileSync(`${PAINTED_DIR}plaza-fight-${name}.webp`, bytes);
    console.log(`${name}  ${(bytes.length / 1024).toFixed(0)} KB`);
  }
  writeFileSync(
    `${PAINTED_DIR}inputs.json`,
    JSON.stringify({ inputs: inputsHash() }, null, 2) + "\n",
  );
  console.log(`total ${(total / 1024).toFixed(0)} KB`);
});
