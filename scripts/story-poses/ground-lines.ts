/**
 * How low every part of every champion comes in each story pose, read off the
 * rig that paints the comics: nothing but a tail over a real edge may come
 * lower than the near sole or the seat.
 *
 *   npx vite --config tests/visual/vite.config.ts      (the harness)
 *   npx tsx scripts/story-poses/ground-lines.ts <folder> [champion,…]
 *
 * Writes <folder>/grounds.json: rig units under the rig's own point, for each
 * champion, pose and view, and each pose's picture beside it.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FIGHTER_IDS, type CharacterId } from "@arena/shared";
import type { PoseOrder } from "../../apps/client/src/story/comic/comic-actors";
import { holdsSomething } from "../../apps/client/src/story/comic/cast/holds-something";
import { withPage } from "../champion-redesign/browser";
import type { Low } from "./keep-grounds";
import { HARNESS, order, paintPoses, type Painted } from "./paint-poses";

const VIEWS = ["down", "right", "up"] as const;
const MOCHI = { picture: "heights-mochi-dawn", width: 13, fillsHands: true };
/** The story's poses, as its panels ask for them. */
export const POSES: Record<
  string,
  (who: CharacterId) => [PoseOrder["pose"], Partial<PoseOrder>]
> = {
  stands: () => ["idle", {}],
  sits: () => ["sit", {}],
  "sits, holds": (who) => [
    "sit",
    {
      emptyHands: holdsSomething(who),
      has: { ...MOCHI, x: 12.5, up: -2.5, hugged: true },
    },
  ],
  "stands, holds": (who) => [
    "idle",
    {
      emptyHands: holdsSomething(who),
      has: { ...MOCHI, x: 12.5, up: -2.5, hugged: true },
    },
  ],
};

export interface Measured {
  who: CharacterId;
  pose: string;
  view: (typeof VIEWS)[number];
  parts: Low[];
  painted: Painted;
}
const PAGE_SIDE = `/@fs${process.cwd()}/scripts/story-poses/keep-grounds.ts`;

const [folder, only] = process.argv.slice(2);
if (!folder) throw new Error("Name the folder to write grounds.json to");
mkdirSync(folder, { recursive: true });
const champions = (only?.split(",") ?? FIGHTER_IDS) as CharacterId[];

await withPage({ width: 1200, height: 800 }, async (page) => {
  await page.route("**/pose-review", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto(`${HARNESS}pose-review`);
  await page.evaluate(
    async (side) => (await import(/* @vite-ignore */ side)).keepGrounds(),
    PAGE_SIDE,
  );
  const measured: Measured[] = [];
  for (const who of champions) {
    for (const [pose, asks] of Object.entries(POSES))
      for (const view of VIEWS) {
        const [does, more] = asks(who),
          [painted] = await paintPoses(page, [order(who, does, view, more)]);
        const parts: Low[] = await page.evaluate(
          async (side) =>
            (await import(/* @vite-ignore */ side)).kept.splice(0).at(-1),
          PAGE_SIDE,
        );
        measured.push({ who, pose, view, parts, painted: painted! });
      }
    console.log(who);
    writeFileSync(join(folder, "grounds.json"), JSON.stringify(measured));
  }
});
