/**
 * How low every part of every champion comes in each story pose, read off the
 * rig that paints the comics: nothing but a tail over a real edge may come
 * lower than the near sole or the seat.
 *
 *   npx vite --config tests/visual/vite.config.ts      (the harness)
 *   npx tsx scripts/story-poses/ground-lines.ts <folder> [champion,…|all] [pose|…]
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

const VIEWS = ["down", "left", "right", "up"] as const;
const MOCHI = { picture: "heights-mochi-dawn", width: 13, fillsHands: true };
/** The story's poses, as its panels ask for them. */
export const POSES: Record<
  string,
  (who: CharacterId) => [PoseOrder["pose"], Partial<PoseOrder>]
> = {
  stands: () => ["idle", {}],
  sits: () => ["sit", {}],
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

export interface Measured {
  who: CharacterId;
  pose: string;
  view: (typeof VIEWS)[number];
  /** Each part at the lowest it comes in a whole swing of the tail. */
  parts: Low[];
  painted: Painted;
}
/** A tail's swing and a breath, in so many looks (s: rig.ts, the tail's idle
 *  sine is 2.14 s long): one look caught a tail on its way up. */
const SWING = { looks: 8, lasts: 2.14 };
const PAGE_SIDE = `/@fs${process.cwd()}/scripts/story-poses/keep-grounds.ts`;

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
    for (const [pose, asks] of asked)
      for (const view of VIEWS) {
        const [does, more] = asks(who),
          looks = Array.from({ length: SWING.looks }, (_, i) =>
            order(who, does, view, {
              ...more,
              at: 1 + (i * SWING.lasts) / SWING.looks,
            }),
          ),
          painted = await paintPoses(page, looks);
        const kept: Low[][] = await page.evaluate(
          async (side) =>
            (await import(/* @vite-ignore */ side)).kept.splice(0),
          PAGE_SIDE,
        );
        // (First come the looks a figure is only sized by: still-painter.ts.)
        const all = kept.slice(-looks.length);
        const lowestIn = (part: string) =>
          all
            .flatMap((parts) => parts.filter((p) => p.part === part))
            .reduce((a, b) => (b.low > a.low ? b : a));
        const parts = all.at(-1)!.map((p) => lowestIn(p.part)),
          tail = parts.find((p) => p.part === "tail"),
          // (The picture of the moment its tail is lowest.)
          shown = Math.max(
            0,
            all.findIndex((ps) => ps.some((p) => p === tail)),
          );
        measured.push({ who, pose, view, parts, painted: painted[shown]! });
      }
    console.log(who);
    writeFileSync(join(folder, "grounds.json"), JSON.stringify(measured));
  }
});
