// Every part of every polished champion, in every look, that draws past the
// crop its texture is cut to: what would be missing from it in the game.
// (tests/visual/rig-crops.spec.ts asks the same of today's champions.)
//   npx tsx scripts/champion-redesign/cut-parts.ts [champion]...
import { withHarness, withRigPage } from "./harness";

const only = process.argv.slice(2);

await withHarness(() =>
  withRigPage("polished", async (page) => {
    await page.evaluate("window.__name = (f) => f");
    const { looks, cut } = await page.evaluate(
      async ({ root, only }) => {
        const at = (path: string) => import(`/@fs${root}/${path}`);
        const { rigLooks, lookDrawings } = await at(
          "apps/client/src/animation/rig-drawings.ts",
        );
        const { partLayout } = await at("apps/client/src/animation/assets.ts");
        const { extentOf, union, MEASURE_VIEWBOX } = await at(
          "scripts/rig-bounds/extent.ts",
        );
        const looks = rigLooks().filter(
          (l: any) => !only.length || only.includes(l.id),
        );
        const cut: string[] = [];
        for (const rig of looks)
          for (const { dir, part, draw } of lookDrawings(rig)) {
            let ink: number[] | null = null;
            for (const d of draw)
              ink = union(ink, await extentOf(d(MEASURE_VIEWBOX), 0));
            if (!ink) continue;
            const [x, y, w, h] = partLayout(rig.id, part, dir, rig.look).box;
            const past = [
              x - ink[0],
              y - ink[1],
              ink[2] - x - w,
              ink[3] - y - h,
            ];
            if (past.some((p) => p > 0))
              cut.push(
                `${rig.key} ${dir} ${part}: past by ${past.map((p) => Math.max(0, p).toFixed(0)).join("/")} (left/top/right/bottom)`,
              );
          }
        return { looks: looks.length, cut };
      },
      { root: process.cwd(), only },
    );
    console.log(cut.join("\n"));
    console.log(`${looks} looks measured, ${cut.length} parts cut`);
  }).then(() => undefined),
);
