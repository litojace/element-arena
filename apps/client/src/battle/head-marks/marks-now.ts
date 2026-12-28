/** What each raider has over their head now, from the fight's state. */
import type { Snapshot } from "@arena/shared";
import { GLOOMSHADE, TIDEWYRM } from "../../../../../packages/shared/src/raid";
import { callNow, plaqueNow } from "../somnara-dream-marks";
import { SLEEP, call, pips, plaque, prey, type Look } from "./looks";

/** A mark's place in its raider's badge, from the plate up, left to right. */
export const ROWS = [
  ["pips", "sleep"],
  ["plaque", "call", "prey"],
] as const;
export type Slot = (typeof ROWS)[number][number];
export type MarksOver = Partial<Record<Slot, Look>>;

/** Pips a drowsy raider can have. */
const DROWSY = 3;

export function marksNow(state: Snapshot): Map<string, MarksOver> {
  const over = new Map<string, MarksOver>(),
    { raid, time } = state;
  if (!raid) return over;
  const code = plaqueNow(state);
  for (const { id, hp, raidBoss } of state.players) {
    if (raidBoss || hp <= 0) continue;
    const marks: MarksOver = {};
    const drowsy = raid.drowsy?.[id];
    if (drowsy) {
      marks.pips = pips("drowsy", drowsy.stacks, DROWSY);
      if (drowsy.sleepUntil > time) marks.sleep = SLEEP;
    }
    const curse = raid.curses?.[id],
      haunted = GLOOMSHADE.curse.haunted;
    if (curse && (curse.stacks || curse.hauntedUntil > time))
      marks.pips = pips(
        "curse",
        curse.hauntedUntil > time ? haunted : curse.stacks,
        haunted,
      );
    const bubble = raid.prisons?.find((prison) => prison.playerId === id);
    if (bubble) marks.pips = pips("bubble", bubble.hits, TIDEWYRM.prison.hits);
    if (code?.playerId === id)
      marks.plaque = plaque(code.runes, code.backwards);
    const rune = callNow(state, id);
    if (rune) marks.call = call(rune);
    const charge = raid.warnings.find(
      ({ kind, targetId }) =>
        (kind === "charge" || kind === "avalanche") && targetId === id,
    );
    if (charge)
      marks.prey = prey(charge.lockAt !== undefined && time >= charge.lockAt);
    if (Object.keys(marks).length) over.set(id, marks);
  }
  return over;
}
