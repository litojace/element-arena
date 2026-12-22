// A boss in its own raid on a phone (844 × 390), from the running client and
// a real server arena: two climbers in front of it, the fight going on.
//   npx tsx scripts/boss-redesign/raid-shot.ts <outDir> <boss,boss,…> [scale] [look]
import { mkdirSync } from "node:fs";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";
import { HARNESS, withPage } from "./browser";

const [, , out, bosses, scale = "2", look = ""] = process.argv;
mkdirSync(out, { recursive: true });

async function shoot(boss: string) {
  await withPage(
    {
      width: 844,
      height: 390,
      scale: Number(scale),
      phone: true,
      base: HARNESS,
    },
    async (page) => {
      await openHub(page);
      await page.evaluate(
        async ({ root, look }) => {
          const { showDesign } = await import(
            `/@fs${root}/scripts/boss-redesign/page/designs.ts`
          );
          showDesign(look);
        },
        { root: process.cwd(), look },
      );
      await page.evaluate(
        (boss) => (window as any).__room("raid", { boss }),
        boss,
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      await page.evaluate(
        async ({ root, boss }) => {
          const { stageRaid } = await import(
            `/@fs${root}/scripts/boss-redesign/page/raid.ts`
          );
          await stageRaid(boss);
        },
        { root: process.cwd(), boss },
      );
      await page.waitForTimeout(600);
      await page.screenshot({
        path: `${out}/${boss}${look && `-${look}`}.png`,
      });
    },
  );
}
await Promise.all(bosses.split(",").map(shoot));
