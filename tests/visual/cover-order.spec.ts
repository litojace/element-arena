import { expect, test } from "@playwright/test";
import type { CharacterId } from "@arena/shared";
import { installProbe, probe } from "../../scripts/effect-sheets/cover-probe";
import {
  blockOf,
  spots,
  type Way,
} from "../../scripts/effect-sheets/cover-spots";
import {
  aimAtSpot,
  cast,
  castSeats,
  FPS,
  openMatch,
  seat,
  step,
  type Slot,
} from "../../scripts/effect-sheets/stage";

/**
 * What a block hides of a move, and what of it lies over the block, by where
 * it is over the ground and how high (fx-cover.ts), in a real match beside the
 * kitchen's mixing bowl. The shares are of the bowl's own picture.
 */
const COURT = "ember-forge";
/** A look at every third frame. */
const EVERY = 3;
const CASES: {
  name: string;
  who: CharacterId;
  slot: Slot;
  way: Way;
  /** How long it is watched (s), and what the most of each share may be. */
  seconds: number;
  over?: { least?: number; most?: number };
  hidden?: { least?: number; most?: number };
}[] = [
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

for (const { name, who, slot, way, seconds, over, hidden } of CASES)
  test(name, async ({ browser }) => {
    test.setTimeout(180_000);
    const page = await openMatch(browser),
      block = blockOf(COURT),
      { from, to } = spots(block, way),
      [caster, target] = castSeats(who, 0),
      // Nobody stands in a block: on top of it, only the aim.
      foe = way === "onto" ? { x: to.x, y: block.y - 30 } : to,
      most = { over: 0, hidden: 0 };
    await installProbe(page);
    await seat(
      page,
      [caster!, { ...target!, dx: foe.x - from.x, dy: foe.y - from.y }],
      { court: COURT, at: [from.x, from.y] },
    );
    await aimAtSpot(page, to);
    await cast(page, slot);
    for (let frame = 0; frame < seconds * FPS; frame += EVERY) {
      await step(page, EVERY);
      const look = await probe(page, block, false);
      most.over = Math.max(most.over, look.over);
      most.hidden = Math.max(most.hidden, look.hidden);
    }
    for (const [key, bound] of Object.entries({ over, hidden })) {
      const share = most[key as keyof typeof most];
      if (bound?.least !== undefined)
        expect(share, key).toBeGreaterThan(bound.least);
      if (bound?.most !== undefined)
        expect(share, key).toBeLessThan(bound.most);
    }
    await page.context().close();
  });
