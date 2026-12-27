// Paint the bosses' own ideas large, each on a clear ground, one page apiece.
//   npx tsx scripts/boss-redesign/boss-ideas/draw.ts <outDir> <idea,idea,…> [scale]
import { mkdirSync, writeFileSync } from "node:fs";
import { openBlank, withPage } from "../browser";

const [, , out, names, scale = "3"] = process.argv;
mkdirSync(out, { recursive: true });
await Promise.all(
  names.split(",").map((name) =>
    withPage({ width: 200, height: 200 }, async (page) => {
      page.setDefaultTimeout(600_000);
      await openBlank(page);
      const started = Date.now(),
        url = await page.evaluate(
          async ({ root, name, k }) => {
            const { IDEAS } = await import(
                `/@fs${root}/scripts/boss-redesign/boss-ideas/ideas.ts`
              ),
              { SHEET } = await import(
                `/@fs${root}/scripts/boss-redesign/boss-ideas/frame.ts`
              ),
              canvas = document.createElement("canvas");
            canvas.width = SHEET.width * k;
            canvas.height = SHEET.height * k;
            const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
            ctx.setTransform(k, 0, 0, k, SHEET.x * k, SHEET.y * k);
            IDEAS[name](ctx);
            return canvas.toDataURL("image/png");
          },
          { root: process.cwd(), name, k: Number(scale) },
        );
      writeFileSync(
        `${out}/${name}.png`,
        Buffer.from(url.split(",")[1], "base64"),
      );
      console.log(name, `${((Date.now() - started) / 1000).toFixed(1)} s`);
    }),
  ),
);
