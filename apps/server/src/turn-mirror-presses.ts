import {
  PRISMATAIL,
  type TurnMirrorTap,
} from "../../../packages/shared/src/raid-prismatail.js";

/** A press on Turn mirror waiting for its turn. */
interface Press {
  mirror: number;
  /** Too late to still be what the raider wants. */
  until: number;
  /** The tap's number, from an app that counts them. */
  n?: number;
  /**
   * The input sent just before the tap: once it has run, the raider stands
   * here where they stood on their own screen. Undefined: already checked.
   */
  after?: number;
  /** Out of reach: it only waits to be answered in order. */
  refused?: boolean;
}
/** How long (s) a press waits: a few quick taps, or a short stun. */
const WAIT = 1.5;

/**
 * The Prismell raid's Turn mirror presses, each one 45° step. Apps send a tap
 * as a "turn-mirror" message (`tap`). The apps before that (1.0, and 1.1's
 * first test builds) send several basic attacks in a row that name a mirror,
 * until they see their attack, so only the first of a run is a press
 * (`input`); an input that names none ends the run.
 */
export class TurnMirrorPresses {
  /** Each raider's last answered tap (RaidState.mirrorTurns). */
  readonly done: Record<string, number> = {};
  private held = new Set<string>();
  private waiting = new Map<string, Press[]>();
  clear() {
    for (const raider of [...this.waiting.keys()]) this.drop(raider);
    this.held.clear();
  }
  /** One input from an older app arrived; `mirror` is the one it names, or -1. */
  input(raider: string, mirror: number, now: number) {
    if (mirror < 0) {
      this.held.delete(raider);
      return;
    }
    if (this.held.has(raider)) return;
    this.held.add(raider);
    this.add(raider, { mirror, until: now + WAIT });
  }
  tap(raider: string, tap: TurnMirrorTap, now: number) {
    this.add(raider, {
      mirror: tap.mirror,
      until: now + WAIT,
      n: tap.n,
      after: tap.seq,
    });
  }
  private add(raider: string, press: Press) {
    const presses = this.waiting.get(raider) ?? [];
    this.waiting.set(raider, presses);
    if (presses.length < PRISMATAIL.turn.waiting) presses.push(press);
    // Too many: lost, but answered with the last one that counts.
    else if (press.n !== undefined) presses.at(-1)!.n = press.n;
  }
  /**
   * Give the raider's next press to `turn`; it stays when that says no.
   * `ack` is their last input that ran, `near` whether they reach a mirror.
   */
  step(
    raider: { id: string; ack: number },
    now: number,
    near: (mirror: number) => boolean,
    turn: (mirror: number) => boolean,
  ) {
    const presses = this.waiting.get(raider.id);
    if (!presses) return;
    for (const press of presses)
      if (press.after !== undefined && raider.ack >= press.after) {
        press.after = undefined;
        press.refused = !near(press.mirror);
      }
    let turned = false;
    while (presses.length) {
      const next = presses[0];
      if (!next.refused && next.until > now) {
        if (turned || next.after !== undefined || !turn(next.mirror)) break;
        turned = true;
      }
      this.answer(raider.id, next);
      presses.shift();
    }
    if (!presses.length) this.waiting.delete(raider.id);
  }
  /** Nothing they tapped still counts: they are down, or a chapter began. */
  drop(raider: string) {
    for (const press of this.waiting.get(raider) ?? [])
      this.answer(raider, press);
    this.held.delete(raider);
    this.waiting.delete(raider);
  }
  /** Answer a tap past its time as soon as it is, even while they can't act. */
  expire(raider: string, now: number) {
    const presses = this.waiting.get(raider);
    while (presses?.length && presses[0].until <= now)
      this.answer(raider, presses.shift()!);
  }
  private answer(raider: string, press: Press) {
    if (press.n !== undefined) this.done[raider] = press.n;
  }
}
