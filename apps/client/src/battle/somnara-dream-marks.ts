// What a dream shows on the Cloud Deck: the Dreamer's plaque of runes, the rune
// each raider called last over their head, and the light on the pad called
// last. None ever cuts: each fades where it is, the plaque once the code is
// solved, a call and its pad once it has run out or Snoozaku has woken.
import type { Snapshot } from "@arena/shared";
import type { DreamRune } from "../../../../packages/shared/src/raid";
import { Lingering } from "../lingering";

/** How long a plaque, a call or its pad's light takes to go (s). */
export const DREAM_MARK_GOES = 0.3;

export interface Plaque {
  /** Whose head it is over. */
  playerId: string;
  /** The runes as this raider may see them. */
  runes: (DreamRune | "hidden")[];
  backwards: boolean;
}
/**
 * The plaque a raider's own view of the dream puts up (only the Dreamer's
 * client knows the runes). Ascendant Snoozaku: over the second Dreamer when
 * it is their view (the first rune hidden), with "?" for runes this raider
 * can't see; a Dream Tide's Seer, its one awake rune.
 */
export function plaqueNow(state: Snapshot): Plaque | undefined {
  const { raid, raidDream: view } = state;
  if (!raid || !view) return;
  const { dream } = raid,
    tide = raid.warnings.find(
      (w) => w.kind === "dream-tide" && view.tide && view.id === w.id,
    );
  if (!tide && dream?.id !== view.id) return;
  const second = !!dream?.partnerId && !!view.hidden?.includes(0),
    playerId = tide
      ? tide.targetId
      : second
        ? dream.partnerId
        : dream?.dreamerId;
  if (!playerId) return;
  return {
    playerId,
    runes: view.runes.map((rune, i) =>
      view.hidden?.includes(i) ? "hidden" : rune,
    ),
    backwards: !!view.backwards,
  };
}
/** The rune called last (by one raider, or by any), while it still counts. */
export function callNow(state: Snapshot, playerId?: string) {
  const { raid } = state;
  return [...(raid?.runeCalls ?? [])].reverse().find(
    (c) =>
      (playerId === undefined || c.playerId === playerId) &&
      c.until > state.time &&
      // A dream's call says nothing once it is solved; a Dream Tide's (step
      // -1) has no dream.
      (c.step === -1 || !!raid?.dream),
  )?.rune;
}

/** The one of these that lingers under a key, made the first time. */
function keptFor<K, T>(kept: Map<K, Lingering<T>>, key: K) {
  let one = kept.get(key);
  if (!one) kept.set(key, (one = new Lingering(DREAM_MARK_GOES)));
  return one;
}
/** The marks on one pen's court, frame by frame. */
export class DreamMarks {
  private readonly plaque = new Lingering<Plaque>(DREAM_MARK_GOES);
  private readonly calls = new Map<string, Lingering<DreamRune>>();
  private readonly pads = new Map<DreamRune, Lingering<true>>();
  /** The plaque to draw, and how much of it is `left`. */
  followPlaque(state: Snapshot, clock: number) {
    return this.plaque.follow(plaqueNow(state), clock);
  }
  /** A raider's call to draw, and how much of it is `left`. */
  followCall(state: Snapshot, playerId: string, clock: number) {
    return keptFor(this.calls, playerId).follow(
      callNow(state, playerId),
      clock,
    );
  }
  /** How much of a pad's light is on: 1 while it is the one called last. */
  followPad(state: Snapshot, rune: DreamRune, clock: number) {
    const called = callNow(state) === rune || undefined;
    return keptFor(this.pads, rune).follow(called, clock)?.left ?? 0;
  }
}
