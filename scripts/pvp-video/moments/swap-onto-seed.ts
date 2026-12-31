/**
 * Mossloth trades places with a rival that then stands on its seed,
 * and knocks it out while it is rooted or soon after ("How did the sloth
 * win?").
 */
import { FIGHTER_IDS } from "../../../packages/shared/src/index.ts";
import {
  eventsOf,
  lastBlow,
  other,
  seatOf,
  seconds,
  share,
  tooWide,
  ultBetween,
  viewOf,
  type Finder,
  type Found,
  type Round,
} from "./tape.ts";

const HERO = "mossloth";
/** The seed goes off this soon after the swap, and the knockout follows (s). */
const ROOTS_WITHIN = 0.5;
const ENDS_WITHIN = 7;
/** The sloth must have been this low. */
const LOW = 0.35;
/** A seed grown big enough to be seen hits for this; a young one for less. */
const GROWN = 17;
/** Brown or green like the sloth: small on a phone, a stranger can't tell who
 * is who once they have traded places. */
const LOOK_ALIKE = ["terradon", "wombolder", "pangrove"];
/** An ultimate this soon before the end takes the win from the seed (s). */
const ULT_NEAR = 6;
/** A later seed that hits for this much shares the win with the first. */
const HITS = 5;

function find(round: Round): Found | null {
  const sloth = seatOf(round, HERO);
  const rival = other(sloth);
  if (round.winner !== sloth) return null;
  const blow = lastBlow(round);
  if (!blow || ultBetween(round, blow.tick - seconds(ULT_NEAR), blow.tick))
    return null;
  const events = eventsOf(round);
  const swaps = events.filter(
    (e) =>
      e.kind === "burst" &&
      e.abilityId === "lazy-swap" &&
      e.owner === round.ids[sloth],
  );
  for (const swap of swaps.reverse()) {
    const rooted = events.find(
      (e) =>
        e.kind === "hit" &&
        e.abilityId === "seedling" &&
        e.target === round.ids[rival] &&
        e.tick >= swap.tick &&
        e.tick <= swap.tick + seconds(ROOTS_WITHIN),
    );
    if (!rooted) continue;
    if (blow.tick - swap.tick > seconds(ENDS_WITHIN)) continue;
    // The seed it stepped on: the one gone since, nearest to where it landed.
    const before = round.ticks[Math.max(0, rooted.tick - 1)];
    const there = round.ticks[rooted.tick].at[rival];
    const seed = before.seeds
      .filter((s) => !round.ticks[rooted.tick].seeds.some((o) => o.id === s.id))
      .sort(
        (a, b) =>
          Math.hypot(a.x - there.x, a.y - there.y) -
          Math.hypot(b.x - there.x, b.y - there.y),
      )[0];
    if (!seed) continue;
    const plant = round.ticks.findIndex((t) =>
      t.seeds.some((s) => s.id === seed.id),
    );
    const low = Math.min(
      ...round.ticks
        .slice(0, swap.tick + 1)
        .map((_, i) => share(round, i, sloth)),
    );
    if (low > LOW) continue;
    // Just before the trade: the seed may well end it on the same tick.
    const slothAtSwap = share(round, swap.tick - 1, sloth),
      rivalAtSwap = share(round, swap.tick - 1, rival);
    const from = round.ticks[Math.max(0, swap.tick - 1)].at;
    const jumped = Math.hypot(from[0].x - from[1].x, from[0].y - from[1].y);
    const grows = (swap.tick - plant) / seconds(1);
    const view = viewOf(round, plant, blow.tick),
      viewAtSwap = viewOf(round, swap.tick - 5, swap.tick + 5);
    const ultNear = ultBetween(round, plant, blow.tick);
    const seedsAfter = events.filter(
      (e) =>
        e.kind === "hit" &&
        e.abilityId === "seedling" &&
        e.target === round.ids[rival] &&
        e.tick > rooted.tick &&
        (e.value ?? 0) >= HITS,
    ).length;
    return {
      score:
        30 * (1 - low) +
        // Seen as a trade: they stand apart, and both big in the picture.
        Math.min(jumped, 240) / 12 -
        tooWide(view) -
        tooWide(viewAtSwap) -
        // Long enough to forget the seed, short enough for the film.
        Math.max(0, 3 - grows) * 4 -
        Math.max(0, grows - 9) * 3 +
        // The one seed ends it: the clearest film of all.
        (blow.abilityId === "seedling" && blow.tick === rooted.tick ? 25 : 0) +
        // The rival is still winning when they trade: that is the turn.
        50 * Math.min(0.5, rivalAtSwap) +
        60 * Math.max(-0.2, Math.min(0.4, rivalAtSwap - slothAtSwap)) -
        ((rooted.value ?? 0) < GROWN ? 10 : 0) -
        // One seed decides it, and no big words of the game's lie over it.
        15 * seedsAfter -
        (rooted.combo ? 10 : 0) -
        (ultNear ? 15 : 0),
      marks: { plant, swap: swap.tick, root: rooted.tick, end: blow.tick },
      facts: {
        low: +low.toFixed(2),
        slothAtSwap: +slothAtSwap.toFixed(2),
        rivalAtSwap: +rivalAtSwap.toFixed(2),
        jumped: Math.round(jumped),
        seedHit: rooted.value ?? 0,
        lastBlow: blow.abilityId ?? "?",
        view,
        viewAtSwap,
        combo: rooted.combo ? 1 : 0,
        seedsAfter,
        ultNear: ultNear ? 1 : 0,
      },
    };
  }
  return null;
}
export const swapOntoSeed: Finder = {
  heroes: [HERO],
  rivals: FIGHTER_IDS.filter((id) => id !== HERO && !LOOK_ALIKE.includes(id)),
  find,
};
