// A boss's moves as film strips, today's above and the redesign's below:
//   npx tsx scripts/boss-redesign/strips.ts <out.png> <boss> <move:turn[:phase[:ascendant|gilded]],…> [frames=8] [zoom=1] [looks=,2.0]
// A move is a name from its page/*-moves.ts ("charge wind-up:90:2"); a
// turn is in degrees: 0 the camera, 90 screen right, 180 away.
// BACKGROUND="#5c5590" sets them on another color.
// SHIPPED=1 draws from the pictures the game ships instead of painting now.
import { openBlank, withPage } from "./browser";
import type { RaidBossId } from "../../packages/shared/src/raid-roster";
import type { Strip, Strips } from "./page/strips";

const [, , out, boss, asked, frames = "8", zoom = "1", looks = ",2.0"] =
  process.argv;
const strips: Strip[] = asked.split(",").map((one) => {
  const [move, turn = "90", phase = "1", form] = one.split(":");
  return {
    move,
    turn: Number(turn),
    phase: Number(phase) as Strip["phase"],
    form: form as Strip["form"],
  };
});
const order: Strips = {
  boss: boss as RaidBossId,
  strips,
  looks: looks.split(","),
  frames: Number(frames),
  cell: Math.round(250 * Number(zoom)),
  zoom: Number(zoom),
  background: process.env.BACKGROUND ?? "#a9bacb",
  shipped: process.env.SHIPPED === "1",
};
await withPage(
  {
    width: order.frames * order.cell,
    height: strips.length * order.looks.length * order.cell,
  },
  async (page) => {
    await openBlank(page);
    await page.evaluate(
      async ({ root, order }) => {
        const { drawStrips } = await import(
          `/@fs${root}/scripts/boss-redesign/page/strips.ts`
        );
        await drawStrips(order);
      },
      { root: process.cwd(), order },
    );
    await page.screenshot({ path: out });
  },
);
