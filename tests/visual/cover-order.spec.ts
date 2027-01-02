import { expect, test } from "@playwright/test";
import {
  castRound,
  type RoundBlock,
} from "../../scripts/effect-sheets/cover-cast";
import { installProbe, probe } from "../../scripts/effect-sheets/cover-probe";
import { FPS, openMatch, step } from "../../scripts/effect-sheets/stage";

/**
 * What a block hides of a move, and what of it lies over the block, by where
 * it is over the ground and how high (cover-order.ts), in a real match beside the
 * kitchen's mixing bowl. The shares are of the bowl's own picture.
 */
const COURT = "ember-forge";
/** A look at every third frame. */
const EVERY = 3;
const CASES: (Omit<RoundBlock, "court"> & {
  name: string;
  /** How long it is watched (s), and what the most of each share may be. */
  seconds: number;
  over?: { least?: number; most?: number };
  hidden?: { least?: number; most?: number };
  /** Of the block's lower half, its front. */
  front?: { least?: number; most?: number };
})[] = [
  {
    name: "a burr that lands on a block bursts on top of it",
    ...{ who: "pyranda", slot: 0, way: "onto", seconds: 1.5 },
    over: { least: 0.35 },
    hidden: { most: 0.12 },
  },
  {
    name: "a mallet brought down on a block lands on top of it",
    ...{ who: "astrabun", slot: 1, way: "onto", seconds: 0.8 },
    over: { least: 0.12 },
    hidden: { most: 0.06 },
  },
  {
    name: "a lantern planted on a block stands on its top, not on its front",
    ...{ who: "duskveil", slot: 2, way: "onto", seconds: 1 },
    over: { least: 0.02 },
    hidden: { most: 0.02 },
    front: { most: 0.01 },
  },
  {
    name: "what hangs in the air over a block is not hidden by it",
    ...{ who: "duskveil", slot: 3, way: "down", seconds: 1.6 },
    over: { least: 0.3 },
    hidden: { most: 0.1 },
  },
  {
    name: "fire poured along the floor goes under a block",
    ...{ who: "cindrake", slot: 0, way: "onto", seconds: 0.8 },
    hidden: { least: 0.4 },
  },
];

for (const { name, who, slot, way, seconds, ...bounds } of CASES)
  test(name, async ({ browser }) => {
    test.setTimeout(180_000);
    const page = await openMatch(browser),
      most = { over: 0, hidden: 0, front: 0 };
    await installProbe(page);
    const block = await castRound(page, { court: COURT, who, slot, way });
    for (let frame = 0; frame < seconds * FPS; frame += EVERY) {
      await step(page, EVERY);
      const look = await probe(page, block, false);
      most.over = Math.max(most.over, look.over);
      most.hidden = Math.max(most.hidden, look.hidden);
      most.front = Math.max(most.front, look.front);
    }
    for (const [key, bound] of Object.entries(bounds)) {
      const share = most[key as keyof typeof most];
      if (bound?.least !== undefined)
        expect(share, key).toBeGreaterThan(bound.least);
      if (bound?.most !== undefined)
        expect(share, key).toBeLessThan(bound.most);
    }
    await page.context().close();
  });
