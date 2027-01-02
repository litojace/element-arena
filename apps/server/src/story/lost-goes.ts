/**
 * How often in a row each player has lost a story stage, so that its next
 * go is a little gentler (packages/shared/src/story/foe-damage.ts). Kept in
 * memory only: a server that restarts forgets it, and the next go is then
 * the stage's own strength again. A win clears it. An Encore never counts.
 */
import type { StoryStageId } from "../../../../packages/shared/src/story/types.js";

/** Stages remembered at once; past it the one lost longest ago is forgotten. */
const REMEMBERED = 10_000;

export class LostGoes {
  private readonly lost = new Map<string, number>();

  constructor(private readonly remembered = REMEMBERED) {}

  /** Lost goes in a row of this stage by this player. */
  of(accountId: string, stageId: StoryStageId) {
    return this.lost.get(key(accountId, stageId)) ?? 0;
  }

  /** One more; returns how many in a row that makes. */
  add(accountId: string, stageId: StoryStageId) {
    const goes = this.of(accountId, stageId) + 1;
    const id = key(accountId, stageId);
    // Last in the map again: the map's first is the one lost longest ago.
    this.lost.delete(id);
    this.lost.set(id, goes);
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
