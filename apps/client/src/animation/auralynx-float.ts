import { ease } from "./champion-moves";
import { FAINTS } from "./fainting";

/** How much higher Auralynx floats as it meditates, rig units. */
const MEDITATE_LIFT = 5;
/** When, standing still, it starts to, and when it is all the way up (s). */
const MEDITATES = [1.2, 1.8] as const;
/** How high it is borne up as it gathers its ultimate, and how soon (s). */
const GATHER_LIFT = 3,
  GATHERS = 0.2;
/** How long it takes to come down from either (s). */
const COMES_DOWN = 0.2;

/** What it does: how many seconds it has stood still, or gathered for. */
export interface Floating {
  idle?: number;
  gathers?: number;
  /** Knocked out: it comes down with its fall. */
  faints?: boolean;
}
/** A float that goes on while it is held, then ends from where it had come:
 *  let go in one frame, the body dropped its whole height. */
class Held {
  private level = 0;
  private at = 0;
  /** How much of it there is (0–1) at `now`: `level` while it is held, then
   *  less for `down` seconds. */
  step(now: number, down: number, level = 0) {
    const gone = (now - this.at) / 1000;
    // (A scene played again begins at an earlier time: nothing is left.)
    const left = gone < 0 ? 0 : this.level * (1 - ease(gone, 0, down));
    if (!level || level < left) return left;
    this.level = level;
    this.at = now;
    return level;
  }
}

/**
 * How high over its hover Auralynx is: it rises as it meditates and as it
 * gathers its ultimate, and comes down softly when it stops, whatever it does
 * next (tests/unit/auralynx-float.test.ts).
 */
export class AuralynxFloat {
  private meditating = new Held();
  private gathering = new Held();

  step(now: number, { idle, gathers, faints }: Floating) {
    const [from, to] = MEDITATES,
      down = faints ? FAINTS : COMES_DOWN;
    const meditates = this.meditating.step(
        now,
        down,
        idle === undefined
          ? 0
          : Math.min(1, Math.max(0, (idle - from) / (to - from))),
      ),
      power = this.gathering.step(
        now,
        down,
        gathers === undefined ? 0 : ease(gathers, 0, GATHERS),
      );
    return {
      /** How deep in meditation it is, 0–1: how far its limbs fold. */
      meditates,
      /** How much higher it stands for it (rig units), */
      rest: meditates * MEDITATE_LIFT,
      /** and with its bob, and the power it gathers. */
      lift:
        meditates * (MEDITATE_LIFT + Math.sin(now / 600) * 2) +
        power * (GATHER_LIFT + Math.sin(now / 550) * 2),
    };
  }
}
