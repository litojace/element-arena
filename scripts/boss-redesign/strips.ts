// Cragmuff's moves as film strips, today's above and the redesign's below:
//   npx tsx scripts/boss-redesign/strips.ts <out.png> <move:turn[:phase[:ascendant|gilded]],…> [frames=8] [zoom=1] [looks=,a]
// A move is a name from page/cragmuff-moves.ts ("charge wind-up:90:2"); a
// turn is in degrees: 0 the camera, 90 screen right, 180 away.
import { openBlank, withPage } from "./browser";
import { MOVES } from "./page/cragmuff-moves";
import type { Strip, Strips } from "./page/strips";

const [, , out, asked, frames = "8", zoom = "1", looks = ",a"] = process.argv;
const strips: Strip[] = asked.split(",").map((one) => {
  const [move, turn = "90", phase = "1", form] = one.split(":");
  if (!MOVES[move])
    throw Error(`no move "${move}": one of ${Object.keys(MOVES).join(", ")}`);
  return {
    move,
    turn: Number(turn),
    phase: Number(phase) as Strip["phase"],
    variant: form === "ascendant" ? form : "raid",
    gilded: form === "gilded",
  };
});
const order: Strips = {
  strips,
  looks: looks.split(","),
  frames: Number(frames),
  cell: Math.round(230 * Number(zoom)),
  zoom: Number(zoom),
  background: "#a9bacb",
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
