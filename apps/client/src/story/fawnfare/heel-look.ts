// What Fawnfare does at your heel in the Octave (docs/story/finale.md,
// "T4"): it trots as it is seen to move, stands when it stands, and hums at
// the start of each note while it stands. The room only says where it is.
import type { OctaveSnapshot } from "../../../../../packages/shared/src/story/octave-game";
import type { CareStep } from "./escort-look";
import type { Told } from "./step-line";

/** Slower than this it stands (px/s), and it needs this long to be sure (s). */
const STANDS_UNDER = 14;
const SURE = 0.12;
/** Its hum at a note's start (s). */
const HUMS = 1.1;

export class HeelLook {
  private at?: { x: number; y: number; time: number };
  private moving = false;
  private changesAt?: number;
  private told: Told<CareStep> = { step: "stand", since: -Infinity };

  /** Its step at `time` (the room's), drawn at (x, y). */
  step(
    octave: OctaveSnapshot,
    x: number,
    y: number,
    time: number,
  ): Told<CareStep> {
    const was = this.at;
    if (was && time > was.time) {
      const speed = Math.hypot(x - was.x, y - was.y) / (time - was.time);
      const moves = speed > STANDS_UNDER;
      if (moves === this.moving) this.changesAt = undefined;
      else if (time - (this.changesAt ??= time) >= SURE) {
        this.moving = moves;
        this.changesAt = undefined;
      }
    }
    if (!was || time > was.time) this.at = { x, y, time };
    const hums = octave.step === "see" && time - octave.since < HUMS;
    const step = this.moving ? "follow" : hums ? "calm" : "stand";
    if (step !== this.told.step) this.told = { step, since: time };
    return this.told;
  }
}
