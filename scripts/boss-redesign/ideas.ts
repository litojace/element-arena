// Inkpurr's own designs, painted large on a plain ground.
//   npx tsx scripts/boss-redesign/ideas.ts <out.png> <a|b> [scale] [ground]
import { openBlank, withPage } from "./browser";

const [, , out, name, scale = "3", ground = "#4a4585"] = process.argv;
const k = Number(scale);
await withPage({ width: 400 * k, height: 340 * k }, async (page) => {
  await openBlank(page);
  await page.evaluate(
    async ({ root, name, k, ground }) => {
      const { drawIdea } = await import(
        `/@fs${root}/scripts/boss-redesign/page/ideas.ts`
      );
      drawIdea(name, k, ground);
    },
    { root: process.cwd(), name, k, ground },
  );
  await page.screenshot({ path: out });
});
