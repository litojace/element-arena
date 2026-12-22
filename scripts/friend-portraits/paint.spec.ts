// Paint the champions' comic portraits and save them (playwright.config.ts
// here says how to run it). The painting is the client's own code
// (story/friend-portraits/paint.ts), run in the visual harness's page.
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SRC = fileURLToPath(
  new URL("../../apps/client/src/story/friend-portraits/", import.meta.url),
);
const LIBRARY = fileURLToPath(
  new URL("../../apps/client/public/assets/avatars/", import.meta.url),
);
const only = process.env.CHAMPIONS?.split(",").filter(Boolean) ?? [];

test("paint the portraits", async ({ page }) => {
  const out = process.env.OUT ?? LIBRARY;
  await page.goto("/");
  const pictures = await page.evaluate(
    async ({ src, only }) => {
      const { paintPortraits } = await import(
        /* @vite-ignore */ `/@fs${src}paint.ts`
      );
      return (
        paintPortraits as (only: string[]) => Promise<Record<string, string>>
      )(only);
    },
    { src: SRC, only },
  );
  mkdirSync(out, { recursive: true });
  for (const [name, base64] of Object.entries(pictures)) {
    const bytes = Buffer.from(base64, "base64");
    writeFileSync(`${out}/${name}.webp`, bytes);
    console.log(`${name}.webp  ${(bytes.length / 1024).toFixed(0)} KB`);
  }
});
