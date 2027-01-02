/**
 * How often in a row each player has lost a story stage, so that its next
 * go is a little gentler (packages/shared/src/story/foe-damage.ts). Kept in
 * memory only: a server that restarts forgets it, and the next go is then
 * the stage's own strength again, as it is some hours after the last lost
 * one. A win clears it. An Encore never counts.
 */
import type { StoryStageId } from "../../../../packages/shared/src/story/types.js";

/** Stages remembered at once; past it the one lost longest ago is forgotten. */
const REMEMBERED = 10_000;
/** How long after the last lost go they still count (ms). */
const COUNTS_FOR = 6 * 3_600_000;

export class LostGoes {
  private readonly lost = new Map<string, { goes: number; at: number }>();

  constructor(
    private readonly remembered = REMEMBERED,
    private readonly now: () => number = Date.now,
  ) {}

  /** Lost goes in a row of this stage by this player. */
  of(accountId: string, stageId: StoryStageId) {
    const last = this.lost.get(key(accountId, stageId));
    return last && this.now() - last.at < COUNTS_FOR ? last.goes : 0;
  }

  /** One more; returns how many in a row that makes. */
  add(accountId: string, stageId: StoryStageId) {
    const goes = this.of(accountId, stageId) + 1;
    const id = key(accountId, stageId);
    // Last in the map again: the map's first is the one lost longest ago.
    this.lost.delete(id);
    this.lost.set(id, { goes, at: this.now() });
    if (this.lost.size > this.remembered)
      this.lost.delete(this.lost.keys().next().value!);
    return goes;
  }

  clear(accountId: string, stageId: StoryStageId) {
    this.lost.delete(key(accountId, stageId));
  }
}

const key = (accountId: string, stageId: StoryStageId) =>
  `${accountId}:${stageId}`;
