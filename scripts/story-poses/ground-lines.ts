/**
 * How low every part of every champion comes in each story pose, read off the
 * rig that paints the comics: nothing but a tail over a real edge may come
 * lower than the near sole or the seat.
 *
 *   npx vite --config tests/visual/vite.config.ts      (the harness)
 *   npx tsx scripts/story-poses/ground-lines.ts <folder> [champion,…|all] [pose|…]
 *
 * With COSTUMES=all in every costume (a Mythical at its last stage) instead of
 * in its own look, or in those named, a comma between.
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
import {
  costumesOf,
  measureGrounds,
  openGrounds,
  VIEWS,
  type Grounds,
  type View,
} from "./measure-grounds";
import { HARNESS } from "./paint-poses";

const MOCHI = { picture: "heights-mochi-dawn", width: 13, fillsHands: true };
/** The story's poses, as its panels ask for them. */
export const POSES: Record<
  string,
  (who: CharacterId) => [PoseOrder["pose"], Partial<PoseOrder>]
> = {
  stands: () => ["idle", {}],
  sits: () => ["sit", {}],
  "sits, leans": () => ["sit", { lean: 7 }],
  "sits, leans back": () => ["sit", { lean: -7 }],
  "sits, head leans": () => ["sit", { headLean: 18 }],
  "sits, asleep": () => ["sit", { asleep: true }],
  "stands, focused": () => ["idle", { mood: "focus" }],
  "stands, worried": () => ["idle", { mood: "worried" }],
  "stands, leans": () => ["idle", { lean: 6 }],
  "stands, head leans": () => ["idle", { headLean: 8 }],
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

interface Measured extends Grounds {
  who: CharacterId;
  /** The costume, if not its own look. */
  skin?: string;
  pose: string;
  view: View;
}

const { COSTUMES } = process.env;
const looksOf = (who: CharacterId) =>
  COSTUMES
    ? costumesOf(who).filter(
        ({ skin }) => COSTUMES === "all" || COSTUMES.split(",").includes(skin),
      )
    : [null];
const [folder, only = "all", poses] = process.argv.slice(2);
if (!folder) throw new Error("Name the folder to write grounds.json to");
mkdirSync(folder, { recursive: true });
const champions = (
  only === "all" ? FIGHTER_IDS : only.split(",")
) as CharacterId[];
const asked = Object.entries(POSES).filter(
  ([pose]) => !poses || poses.split("|").includes(pose),
);
await withPage({ width: 1200, height: 800 }, async (page) => {
  await openGrounds(page, HARNESS);
  const measured: Measured[] = [];
  for (const who of champions) {
    for (const skin of looksOf(who))
      for (const [pose, asks] of asked)
        for (const view of VIEWS) {
          const [does, more] = asks(who);
          measured.push({
            who,
            skin: skin?.skin,
            pose,
            view,
            ...(await measureGrounds(page, { who, skin, does, view, more })),
          });
        }
    console.log(who);
    writeFileSync(join(folder, "grounds.json"), JSON.stringify(measured));
  }
});
