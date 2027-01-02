/**
 * How low each part of a figure comes over a whole swing of its tail, read
 * off the rig that paints the comics: for the survey (ground-lines.ts) and
 * the test that holds seats to the floor (tests/visual/seat-ground.spec.ts).
 */
import type { Page } from "playwright";
import type { CharacterId } from "@arena/shared";
import type { PoseOrder } from "../../apps/client/src/story/comic/comic-actors";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import type { Low } from "./keep-grounds";
import { order, paintPoses, type Painted } from "./paint-poses";

export const VIEWS = ["down", "left", "right", "up"] as const;
export type View = (typeof VIEWS)[number];

/** One pose to measure: who, in which look, seen from where. */
export interface Asked {
  who: CharacterId;
  skin: PoseOrder["skin"];
  does: PoseOrder["pose"];
  view: View;
  more?: Partial<PoseOrder>;
}
export interface Grounds {
  /** Each part at the lowest it comes, and how much higher it ends at its
   *  highest (`moves`). Rig units under the rig's own point. */
  parts: (Low & { moves: number })[];
  /** The picture of the moment its tail is lowest. */
  painted: Painted;
}

/** A tail's swing and a breath, in so many looks (s: rig.ts, the tail's idle
 *  sine is 2.14 s long): one look caught a tail on its way up. */
const SWING = { looks: 8, lasts: 2.14 };
const PAGE_SIDE = `/@fs${process.cwd()}/scripts/story-poses/keep-grounds.ts`;

/** A page of the harness that keeps what it measures. */
export async function openGrounds(page: Page, harness = "/") {
  await page.route("**/pose-review", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto(`${harness}pose-review`);
  await page.evaluate(
    async (side) => (await import(/* @vite-ignore */ side)).keepGrounds(),
    PAGE_SIDE,
  );
}

/** A champion's costumes, a Mythical at its last stage (it wears the most). */
export const costumesOf = (who: CharacterId) =>
  CHAMPION_SKINS.filter((s) => s.champion === who).map((s) => ({
    skin: s.id,
    stage: s.rarity === "mythical" ? 3 : 1,
  }));

export async function measureGrounds(
  page: Page,
  { who, skin, does, view, more }: Asked,
): Promise<Grounds> {
  const looks = Array.from({ length: SWING.looks }, (_, i) =>
      order(who, does, view, {
        ...more,
        skin,
        at: 1 + (i * SWING.lasts) / SWING.looks,
      }),
    ),
    painted = await paintPoses(page, looks),
    kept: Low[][] = await page.evaluate(
      async (side) => (await import(/* @vite-ignore */ side)).kept.splice(0),
      PAGE_SIDE,
    ),
    // (First come the looks a figure is only sized by: still-painter.ts.)
    all = kept.slice(-looks.length),
    parts = all.at(-1)!.map(({ part }) => {
      const swing = all
        .flatMap((parts) => parts.filter((p) => p.part === part))
        .sort((a, b) => b.low - a.low);
      return { ...swing[0]!, moves: swing[0]!.low - swing.at(-1)!.low };
    }),
    tail = parts.find((p) => p.part === "tail"),
    shown = all.findIndex((look) =>
      look.some((p) => p.part === "tail" && p.low === tail?.low),
    );
  return { parts, painted: painted[Math.max(0, shown)]! };
}
