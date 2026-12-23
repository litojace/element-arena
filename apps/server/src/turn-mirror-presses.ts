/** A press on Turn mirror waiting for its mirror to come to rest. */
interface Press {
  mirror: number;
  /** Too late to still be what the raider wants. */
  until: number;
}
/** How long (s) a press waits: three quick taps, or a short stun. */
const WAIT = 1.5;
/** Taps that can wait at once: 45° each, so half a turn. */
const MOST = 4;

/**
 * The Prismell raid's Turn mirror presses, counted from what the apps send:
 * an app sends one press as several inputs in a row that name a mirror, until
 * it sees its attack, so only the first of a run is a press. An input that
 * names none ends the run, and the next tap counts again. A quick second tap
 * waits for the mirror's step to finish instead of being lost.
 */
export class TurnMirrorPresses {
  private held = new Set<string>();
  private waiting = new Map<string, Press[]>();
  clear() {
    this.held.clear();
    this.waiting.clear();
  }
  /** One input arrived; `mirror` is the one it names, or -1. */
  input(raider: string, mirror: number, now: number) {
    if (mirror < 0) {
      this.held.delete(raider);
      return;
    }
    if (this.held.has(raider)) return;
    this.held.add(raider);
    const presses = this.waiting.get(raider) ?? [];
    if (presses.length < MOST) presses.push({ mirror, until: now + WAIT });
    this.waiting.set(raider, presses);
  }
  /** Give the raider's next press to `turn`; it stays when that says no. */
  step(raider: string, now: number, turn: (mirror: number) => boolean) {
    const presses = this.waiting.get(raider)?.filter((p) => p.until > now);
    if (presses?.length && turn(presses[0].mirror)) presses.shift();
    if (presses?.length) this.waiting.set(raider, presses);
    else this.waiting.delete(raider);
  }
  /** The raider is down: nothing they tapped still counts. */
  drop(raider: string) {
    this.held.delete(raider);
    this.waiting.delete(raider);
  }
}
