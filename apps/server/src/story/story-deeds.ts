/**
 * What the player themselves did in a story stage, for its star goals
 * (packages/shared/src/story/fight-facts.ts, StoryDeeds): counted once for
 * the round under way and once for the whole stage.
 */
import {
  freshDeeds,
  type StoryDeeds,
} from "../../../../packages/shared/src/story/fight-facts.js";

export class DeedCounter {
  /** The whole stage's count. */
  readonly stage = freshDeeds();
  private round = freshDeeds();

  /** The round is over: its count, and a fresh one for the next. */
  endRound(): StoryDeeds {
    const done = this.round;
    this.round = freshDeeds();
    return done;
  }

  skillHit(skill: string) {
    for (const d of [this.stage, this.round])
      d.skillHits[skill] = (d.skillHits[skill] ?? 0) + 1;
  }
  dash() {
    this.add("dashes", 1);
  }
  orb() {
    this.add("orbs", 1);
  }
  gemsBanked(count: number) {
    this.add("gemsBanked", count);
  }
  gemsLost(count: number) {
    this.add("gemsLost", count);
  }

  private add(what: Exclude<keyof StoryDeeds, "skillHits">, count: number) {
    for (const d of [this.stage, this.round]) d[what] += count;
  }
}
