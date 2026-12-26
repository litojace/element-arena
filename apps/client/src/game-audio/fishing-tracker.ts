import type { PlazaFightRarity } from "../../../../packages/shared/src/plaza-fight";
import type { FishingPhase } from "../plaza/plaza-fishing";
import type { FishingSoundId } from "./fishing-sounds";

/** Fishing as it is on the screen now (plaza-fishing.ts `moment`). */
export interface FishingMoment {
  phase: FishingPhase;
  /** The rod has come forward: the bobber is in the air. */
  thrown: boolean;
  /** A fish is at the bait. */
  nibbling: boolean;
  /** The hooked fish throws itself about. */
  thrashing: boolean;
  /** The hand is on the reel. */
  reeling: boolean;
  /** A caught fish on its way in, and whether the paw has it. */
  caught: { rarity: PlazaFightRarity; held: boolean } | null;
}

/** What starts to sound between one frame's fishing and the next. Plays
 * nothing itself (fishing-audio.ts). */
export class FishingTracker {
  private last: FishingMoment | null = null;

  /** null: the player doesn't see it. What happened meanwhile stays unsaid. */
  observe(now: FishingMoment | null): FishingSoundId[] {
    const last = this.last;
    this.last = now;
    if (!last || !now) return [];
    const heard: FishingSoundId[] = [];
    if (now.thrown && !last.thrown) heard.push("cast");
    if (last.phase === "cast" && now.phase === "wait") heard.push("plop");
    if (now.nibbling && !last.nibbling) heard.push("nibble");
    if (now.thrashing && !last.thrashing) heard.push("thrash");
    if (now.phase !== last.phase) {
      if (now.phase === "bite") heard.push("bite");
      if (now.phase === "miss") heard.push("lost");
      if (now.phase === "leap") heard.push("leap");
    }
    if (now.caught?.held && !last.caught?.held) heard.push("landed");
    // Its card opens as the leap ends, or at once if you leave before that.
    if (last.caught && !now.caught) heard.push(`catch-${last.caught.rarity}`);
    return heard;
  }
  reset() {
    this.last = null;
  }
}
