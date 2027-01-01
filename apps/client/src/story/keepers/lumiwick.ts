/**
 * Chapter 6's phase, "A Place to Land", on screen (docs/story/chapter-6.md
 * on claude/story-design, section 8; the server's
 * apps/server/src/story/keepers/a-place-to-land.ts): Lumiwick climbs out of
 * reach, three rings are held at once, and it comes down lit.
 *
 * - the boss bar's title reads "· FLICKERING", and counts the 12 seconds;
 * - the green answer arrow points at the nearest ring until one is yours,
 *   then at yours while you are out of it;
 * - a phone's camera holds all three rings in view: they are held at once.
 *
 * What the phase paints on the court: lumiwick-fx.ts. Lumiwick's own climb
 * and descent are its pose's (boss-lumiwick.ts, `climb` and `settle`), from
 * lanternDescent here.
 */
import type { CharacterId, Snapshot } from "@arena/shared";
import type { RaidState } from "../../../../../packages/shared/src/raid";
import {
  A_PLACE_TO_LAND as P,
  landingRingAt,
  landingSpot,
} from "../../../../../packages/shared/src/story/a-place-to-land";
import type { KeeperView } from "./keeper-view";

type Spot = { x: number; y: number };

/** What the room says of the phase, once it has begun (and after it is won). */
export const landingState = (raid: RaidState | undefined) =>
  raid?.boss === "emberwing" ? raid.story?.landing : undefined;

/** It came down of its own accord: the stage is won and nobody beat it. */
export const landedLit = (raid: RaidState) =>
  landingState(raid)?.wonAt !== undefined;

/** The ally holding a ring, by champion (never you, if you picked it too), and which. */
export function ringHolder(state: Snapshot, champion: CharacterId) {
  const { holders = [], yours } = landingState(state.raid) ?? {};
  const p = state.players.find(
    (q) => q.character === champion && holders.indexOf(q.id) !== yours,
  );
  const ring = p ? holders.indexOf(p.id) : -1;
  return p && ring >= 0 ? { x: p.x, y: p.y, ring } : undefined;
}

/** The ring to point at from `from`: the nearest until one is yours. */
function ringToHold(raid: RaidState, from: Spot): Spot | undefined {
  const landing = landingState(raid);
  if (!landing || landing.wonAt !== undefined) return undefined;
  const at = landingRingAt(from, landing.yours);
  if (landing.yours !== undefined)
    return at === landing.yours ? undefined : P.rings[landing.yours];
  if (at >= 0) return undefined;
  const gap = (r: Spot) => Math.hypot(r.x - from.x, r.y - from.y);
  return P.rings.reduce((a, b) => (gap(b) < gap(a) ? b : a));
}

/** All three rings, whole. */
const RINGS = {
  left: Math.min(...P.rings.map((r) => r.x)) - P.radius,
  top: Math.min(...P.rings.map((r) => r.y)) - P.radius,
  right: Math.max(...P.rings.map((r) => r.x)) + P.radius,
  bottom: Math.max(...P.rings.map((r) => r.y)) + P.radius,
};

export const LUMIWICK_VIEW: KeeperView = {
  holding: "story.keeper.flickering",
  answer: (raid, from) => {
    const ring = ringToHold(raid, from);
    return ring && { x: ring.x, y: ring.y };
  },
  stage: RINGS,
};

/** How Lumiwick is drawn on its way down, over where the room has it. */
export interface LanternDescent {
  /** 0 up high, 1 landed; none until the count is full. */
  settle?: number;
  /** Reduce motion: how much of it shows, and where it stays put. */
  alpha?: number;
  at?: Spot;
}

/**
 * Its descent once the count is full, over the room's own time. Reduce
 * motion: it fades out where it hung, then in where it lands.
 */
export function lanternDescent(
  state: Snapshot,
  reduced: boolean,
): LanternDescent {
  const landing = landingState(state.raid);
  if (landing?.wonAt === undefined) return {};
  const k = Math.min(1, Math.max(0, (state.time - landing.wonAt) / P.descent));
  if (!reduced) return { settle: k };
  const tail = ringHolder(state, "pyranda");
  return k < 0.5
    ? { settle: 0, alpha: 1 - k * 2, at: P.hover }
    : { settle: 1, alpha: k * 2 - 1, at: tail && landingSpot(tail) };
}
