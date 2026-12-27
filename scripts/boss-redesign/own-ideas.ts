// The bosses' own ideas, painted large on a plain ground.
//   npx tsx scripts/boss-redesign/own-ideas.ts <outDir> <name,name,…> [scale] [ground] [black]
// Names: own-ideas/list.ts. `black`: only its silhouette.
import { openBlank, withPage } from "./browser";

const [, , out, names, scale = "3", ground = "#cdbd9c", black = ""] =
  process.argv;
const k = Number(scale);
await Promise.all(
  names.split(",").map((name) =>
    withPage({ width: 400 * k, height: 340 * k }, async (page) => {
      await openBlank(page);
      await page.evaluate(
        async ({ root, name, k, ground, black }) => {
          const { drawOwnIdea } = await import(
            `/@fs${root}/scripts/boss-redesign/page/own-ideas.ts`
          );
          drawOwnIdea(name, k, ground, Boolean(black));
        },
        { root: process.cwd(), name, k, ground, black },
      );
      await page.screenshot({ path: `${out}/${name}${black && "-black"}.png` });
    }),
  ),
);
