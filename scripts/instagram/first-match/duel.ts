/** One whole duel between two of the game's bots, as a real room plays it. */
import { BotBrain, type BotLevel } from "../../../apps/server/src/bot";
import { Arena } from "../../../apps/server/src/simulation";
import { TICKS_A_SECOND } from "./plan";

export const US = "me";
export const FOE = "p2";
/** No duel of ours is longer (minutes). */
const LONGEST = 12;

/** Plays it out; `each` is told every tick and what happened in it. */
export function play(
  us: string,
  foe: string,
  seed: number,
  level: BotLevel,
  each: (arena: any, tick: number, events: any[]) => void,
) {
  const a: any = new Arena(`firstmatch${seed}`);
  // A random court and its spawn zones, as real rooms play.
  a.rotateArenas = true;
  a.add(US, "Blaze", us);
  a.add(FOE, "Frost", foe);
  a.bots.set(US, new BotBrain(US, level, seed));
  a.bots.set(FOE, new BotBrain(FOE, level, seed * 7 + 3));
  a.start();
  a.acknowledgeInstructions(US);
  let seen = 0;
  for (
    let t = 0;
    t < TICKS_A_SECOND * 60 * LONGEST && a.phase !== "finished";
    t++
  ) {
    a.tick();
    const fresh = a.events.filter((e: any) => e.id > seen);
    for (const e of fresh) seen = Math.max(seen, e.id);
    each(a, t, fresh);
  }
  return a;
}
