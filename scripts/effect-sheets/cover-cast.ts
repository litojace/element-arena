import type { Page } from "@playwright/test";
import type { ArenaId, CharacterId } from "@arena/shared";
import { blockOf, spots, type Way } from "./cover-spots";
import { aimAtSpot, cast, castSeats, seat, type Slot } from "./stage";

/** One move cast round a court's block, one way (cover-spots.ts). */
export interface RoundBlock {
  court: ArenaId;
  who: CharacterId;
  slot: Slot;
  way: Way;
}

/** Seats the two fighters round the block, aims and casts; steps no frame. */
export async function castRound(
  page: Page,
  { court, who, slot, way }: RoundBlock,
) {
  const block = blockOf(court),
    { from, to } = spots(block, way),
    [caster, target] = castSeats(who, 0),
    // Nobody stands in a block: on top of it, only the aim.
    foe = way === "onto" ? { x: to.x, y: block.y - 30 } : to;
  await seat(
    page,
    [caster!, { ...target!, dx: foe.x - from.x, dy: foe.y - from.y }],
    { court, at: [from.x, from.y] },
  );
  await aimAtSpot(page, to);
  await cast(page, slot);
  return block;
}
