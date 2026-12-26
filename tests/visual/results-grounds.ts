/**
 * Every ground the results can stand on (results/stage/ground.ts), swapped in
 * under one end that is already on the screen: its words stay where they are,
 * so one page looks at every court, raid and Spire zone.
 */
import type { Page } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ARENAS } from "../../packages/shared/src/index";
import { RAID_BOSSES } from "../../packages/shared/src/raid-roster";
import {
  SPIRE_BUILT_ZONES,
  spireZoneStart,
} from "../../packages/shared/src/spire";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));

/** What of a match's snapshot says where it is fought. */
export interface Ground {
  name: string;
  at: object;
}
export const COURT_GROUNDS: Ground[] = Object.keys(ARENAS).map((arena) => ({
  name: arena,
  at: { arena },
}));
export const RAID_GROUNDS: Ground[] = Object.keys(RAID_BOSSES).map((boss) => ({
  name: boss,
  at: { raid: { boss } },
}));
/** A zone's sky rises with its floors: its first, and its last below the boss
 *  (whose floor is the raid's own court). */
export const SPIRE_GROUNDS: Ground[] = SPIRE_BUILT_ZONES.flatMap((zone) =>
  [0, 8].map((up) => {
    const floor = spireZoneStart(zone) + up;
    return {
      name: `spire floor ${floor}`,
      at: { raid: { spire: { floor, zone, kind: "waves" } } },
    };
  }),
);

/** Paints `ground` as the stage does, in place of the one on show. */
export const showGround = (page: Page, { at }: Ground) =>
  page.evaluate(
    async ({ root, at }) => {
      const stage = `/@fs${root}/apps/client/src/results/stage`,
        { groundPicture } = await import(`${stage}/ground.ts`),
        { softGround } = await import(`${stage}/soft-ground.ts`),
        old = [
          ...document.querySelectorAll<HTMLCanvasElement>(".rx-stage > canvas"),
        ],
        { canvas, steps } = groundPicture(at, {
          width: innerWidth,
          height: innerHeight,
          density: 1,
        }),
        soft = softGround(canvas);
      for (const step of steps) await step();
      soft.paint();
      document.querySelector(".rx-stage")!.prepend(canvas, soft.canvas);
      for (const canvas of old) canvas.remove();
    },
    { root: ROOT, at },
  );
