import type Phaser from "phaser";
import { fxFor, type Fx } from "../fx-engine";

/**
 * Things that stand while the server keeps them (a zone, a link) and need a
 * moment to go once it doesn't: a ribbon rolls up, a magnet sinks. The server
 * says nothing at the end, and may end them early (a knockout, a link cut), so
 * each is held anew every frame; one that isn't is drawn letting go, where it
 * last stood (`drawLetGo`, once a frame, after everything held is drawn).
 */
export interface Moment<T> {
  /** What it was held with, and for how long (s), counting on after. */
  held: T;
  age: number;
  /** 0 while held, then 0 to 1 as it goes. */
  gone: number;
}
interface Thing {
  since: number;
  /** The scene's clock when it was last held (ms). */
  at: number;
  /** Seconds it takes to go. */
  goes: number;
  draw(age: number, gone: number): void;
}
const things = new WeakMap<Phaser.Scene, Map<string, Thing>>();

/** `key` is held this frame, with `held`: draws it. */
export function hold<T>(
  scene: Phaser.Scene,
  key: string,
  held: T,
  goes: number,
  draw: (fx: Fx, m: Moment<T>) => void,
) {
  const fx = fxFor(scene),
    all = things.get(scene) ?? new Map<string, Thing>(),
    thing: Thing = {
      since: all.get(key)?.since ?? fx.time,
      at: fx.time,
      goes,
      draw: (age, gone) => draw(fx, { held, age, gone }),
    };
  things.set(scene, all);
  all.set(key, thing);
  thing.draw((fx.time - thing.since) / 1000, 0);
}

/** Everything no longer held, on its way out. */
export function drawLetGo(scene: Phaser.Scene) {
  const all = things.get(scene);
  if (!all?.size) return;
  const now = fxFor(scene).time;
  for (const [key, thing] of all) {
    const free = (now - thing.at) / 1000;
    if (free <= 0) continue;
    if (free >= thing.goes) all.delete(key);
    else thing.draw((now - thing.since) / 1000, free / thing.goes);
  }
}
