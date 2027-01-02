import { expect, test } from "@playwright/test";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import type { PoseOrder } from "../../apps/client/src/story/comic/comic-actors";
import { openEmptyPage } from "./empty-page";

const SRC = new URL("../../apps/client/src/story/comic/", import.meta.url)
  .pathname;
/** How tall a champion sits, at least, of how tall it stands, in the box its
 *  spot's height covers (figure-size.ts): what the story's sitting spots are
 *  written for. A lower seat without its room there makes the champion
 *  bigger; it shows most from the side, where a seat sinks deepest. */
const SITS = { right: 0.91, down: 0.89, up: 0.89 } as const;
const VIEWS = ["right", "down", "up"] as const;

// Owner, 31 Dec: "ưu tiên kích thước đúng cho tướng": sitting down makes
// nobody bigger or smaller. Measured on the real drawings, every champion.
test("a champion is as big sitting as standing, from every side", async ({
  page,
}) => {
  await openEmptyPage(page);
  const orders = FIGHTER_IDS.flatMap((who) =>
    VIEWS.flatMap((facing) =>
      (["idle", "sit"] as const).map((pose): PoseOrder => ({
        who,
        skin: null,
        pose,
        at: 1,
        facing,
        shell: false,
      })),
    ),
  );
  const tall = await page.evaluate(
    async ({ src, orders }) => {
      const [{ ComicRigGame }, { poseKey }] = await Promise.all([
        import(/* @vite-ignore */ `/@fs${src}comic-rig-game.ts`),
        import(/* @vite-ignore */ `/@fs${src}comic-actors.ts`),
      ]);
      const game = await ComicRigGame.boot(orders, 3);
      const stills = await game.paintStills();
      game.destroy();
      return orders.map((o) => {
        const { figure } = stills.get(poseKey(o));
        return (figure.bottom - figure.top) as number;
      });
    },
    { src: SRC, orders },
  );
  for (let i = 0; i < orders.length; i += 2) {
    const view = VIEWS[(i / 2) % VIEWS.length];
    const share = tall[i + 1] / tall[i],
      which = `${orders[i].who}, ${view}: ${share.toFixed(3)}`;
    expect.soft(share, which).toBeGreaterThan(SITS[view]);
    expect.soft(share, which).toBeLessThan(1);
  }
});
