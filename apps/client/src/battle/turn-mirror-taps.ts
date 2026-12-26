import {
  PRISMATAIL,
  type TurnMirrorTap,
} from "../../../../packages/shared/src/raid-prismatail";

/** How long (ms) a tap the server never answers still shows. */
const UNANSWERED = 2500;
interface Tap {
  n: number;
  raider: string;
  mirror: number;
  at: number;
  sent: boolean;
}

/**
 * Turn mirror's taps, from the finger to the server's answer. Each tap is a
 * message of its own ("turn-mirror"), never an attack, and one 45° step. The
 * phone shows its own steps at once (`ahead`), on top of the server's angle,
 * until the snapshot that carries them (`RaidState.mirrorTurns`) arrives: the
 * mirror never jumps back.
 */
export class TurnMirrorTaps {
  private n = 0;
  private waiting: Tap[] = [];
  tap(raider: string, mirror: number, now: number) {
    if (this.waiting.length >= PRISMATAIL.turn.waiting) return;
    this.waiting.push({ n: ++this.n, raider, mirror, at: now, sent: false });
  }
  /** Hand over the taps not sent yet; `seq` is the input just sent. */
  send(seq: number, emit: (tap: TurnMirrorTap) => void) {
    for (const tap of this.waiting) {
      if (tap.sent) continue;
      tap.sent = true;
      emit({ n: tap.n, mirror: tap.mirror, seq });
    }
  }
  /** Forget the taps the server has answered, or never will. */
  settle(raider: string, turns: Record<string, number> = {}, now: number) {
    const done = turns[raider] ?? 0;
    // A page opened again in the same fight counts on from where it was.
    this.n = Math.max(this.n, done);
    this.waiting = this.waiting.filter(
      (tap) => tap.n > done && now - tap.at < UNANSWERED,
    );
  }
  /**
   * How many steps this mirror is ahead of the server's angle in a snapshot
   * with these `turns`. None from a server that doesn't count them: it
   * wouldn't turn the mirror either.
   */
  ahead(mirror: number, turns: Record<string, number> | undefined) {
    if (!turns) return 0;
    return this.waiting.filter(
      (tap) => tap.mirror === mirror && tap.n > (turns[tap.raider] ?? 0),
    ).length;
  }
  clear() {
    this.waiting = [];
  }
}

/** This player's taps: the button adds, the input clock sends, the court shows. */
export const turnMirrorTaps = new TurnMirrorTaps();
