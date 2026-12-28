// A boss in its own raid on a phone (844 × 390 unless told), from the running client and
// a real server arena: two climbers in front of it, the fight going on. A boss
// is named with its chapter and form (boss-form.ts): "grumblecrag@3gilded".
//   npx tsx scripts/boss-redesign/raid-shot.ts <outDir> <boss,boss,…> [scale] [look] [667x375]
// TURN=180 turns it away (degrees: 0 the camera, 90 screen right).
// GRAPHICS=low draws it at a graphics level (Auto otherwise), MOTION=reduced
// with Reduce motion on. CALLS=moon,star has Snoozaku's climbers call runes. A page 1024 wide or
// more is a desktop's. Without a look (or ""), the boss is as the game draws it.
import { mkdirSync } from "node:fs";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";
import { bossForm } from "./boss-form";
import { HARNESS, setGraphics, withPage } from "./browser";

const [, , out, bosses, scale = "2", look = "", size = "844x390"] =
  process.argv;
const [width, height] = size.split("x").map(Number);
const DESKTOP = 1024;
const { MOTION = "", TURN, CALLS = "" } = process.env;
mkdirSync(out, { recursive: true });

async function shoot(name: string) {
  const cast = { ...bossForm(name), turn: TURN ? Number(TURN) : undefined };
  if (CALLS) cast.calls = CALLS.split(",") as typeof cast.calls;
  await withPage(
    {
      width,
      height,
      scale: Number(scale),
      phone: width < DESKTOP,
      base: HARNESS,
    },
    async (page) => {
      // The harness hands this to the game's own switch.
      if (MOTION === "reduced")
        await page.emulateMedia({ reducedMotion: "reduce" });
      await setGraphics(page);
      await openHub(page);
      if (look)
        await page.evaluate(
          async ({ root, look }) => {
            const { showDesign } = await import(
              `/@fs${root}/scripts/boss-redesign/page/designs.ts`
            );
            showDesign(look, true);
          },
          { root: process.cwd(), look },
        );
      await page.evaluate(
        (boss) => (window as any).__room("raid", { boss }),
        cast.boss,
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      await page.evaluate(
        async ({ root, cast }) => {
          const { stageRaid } = await import(
            `/@fs${root}/scripts/boss-redesign/page/raid.ts`
          );
          await stageRaid(cast);
        },
        { root: process.cwd(), cast },
      );
      await page.waitForTimeout(600);
      await page.screenshot({
        path: `${out}/${name}${look && `-${look}`}.png`,
      });
    },
  );
}
await Promise.all(bosses.split(",").map(shoot));
