/**
 * Fawnfare in the Octave: on your side, trotting to your heel wherever the
 * next note takes you. Nobody can hit it and it does nothing else: the hum
 * it gives at each note's start is the screen's (the snapshot's `see`).
 */
import type {
  Fighter,
  Vec,
} from "../../../../../../packages/shared/src/index.js";
import { FAWNFARE_ID } from "../../../../../../packages/shared/src/story/first-tussle.js";
import { STORY_ESCORT_NAMES } from "../../../../../../packages/shared/src/story/names.js";
import { OCTAVE } from "../../../../../../packages/shared/src/story/octave-game.js";
import { STORY_ESCORTS } from "../../../../../../packages/shared/src/story/escort.js";
import { BesideWalk } from "../../walk-beside.js";
import type { FloorContext } from "../floor-game.js";

/** Its walk is the one it has beside you in "Shh". */
const WALK = STORY_ESCORTS.fawnfare.follows!;

export class FawnAtHeel {
  private readonly fawn: Fighter;
  private readonly at: Vec;
  private readonly beside = new BesideWalk(WALK.behind);

  constructor(private readonly c: FloorContext) {
    this.fawn = c.seat(
      FAWNFARE_ID,
      STORY_ESCORT_NAMES.fawnfare,
      "fawnfare",
      "yours",
    );
    this.at = { x: OCTAVE.start.x + WALK.behind, y: OCTAVE.start.y };
    this.settle();
  }

  step(dt: number) {
    const { player } = this.c;
    const from = { ...this.at };
    const far = Math.hypot(player.x - from.x, player.y - from.y) > WALK.far;
    this.beside.step(this.at, player, (far ? WALK.hurry : WALK.speed) * dt);
    const dx = this.at.x - from.x,
      dy = this.at.y - from.y;
    this.fawn.angle =
      Math.hypot(dx, dy) > 0.1
        ? Math.atan2(dy, dx)
        : Math.atan2(player.y - this.at.y, player.x - this.at.x);
    this.settle();
  }
  /** No push, pull or carry moves it but its own walk. */
  private settle() {
    Object.assign(this.fawn, { ...this.at, vx: 0, vy: 0, statuses: [] });
  }
}
