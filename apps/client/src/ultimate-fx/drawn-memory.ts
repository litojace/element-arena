import type Phaser from "phaser";
import { fxFor } from "../fx-engine";
import { shotOn } from "../fx-kits";

/**
 * What an ultimate remembers of something the game draws every frame (a
 * zone, a held enemy), and what it leaves behind. Such a thing only stops
 * being drawn when it is over (its time is up, or the server took it away),
 * so the last of it, a floor that cools or an arm that lets go, has to be
 * drawn by somebody else.
 */
export interface DrawnMemory<S, T> {
  /** This one's memory, made the first time it is drawn. */
  of(scene: Phaser.Scene, drawn: S): T;
}
interface Entry<S, T> {
  drawn: S;
  /** The frame it was last drawn in (the engine's time, ms). */
  at: number;
  kept: T;
}
/** Longer than any ultimate lasts (ms). */
const WATCH = 12000;

export function drawnMemory<S, T>(
  /** Its name while it lasts. Zone ids start again in the next match; an
   * entry never outlives its zone by more than a moment, so an id will do. */
  key: (drawn: S) => string,
  begin: (drawn: S, scene: Phaser.Scene) => T,
  /** Once, in the first frame without it: as last drawn. */
  gone: (scene: Phaser.Scene, drawn: S, kept: T) => void,
): DrawnMemory<S, T> {
  const scenes = new WeakMap<Phaser.Scene, Map<string, Entry<S, T>>>();
  return {
    of(scene, drawn) {
      const fx = fxFor(scene);
      let mine = scenes.get(scene);
      if (!mine) scenes.set(scene, (mine = new Map()));
      const name = key(drawn),
        known = mine.get(name);
      if (known) {
        known.drawn = drawn;
        known.at = fx.time;
        return known.kept;
      }
      const all = mine,
        entry: Entry<S, T> = {
          drawn,
          at: fx.time,
          kept: begin(drawn, scene),
        };
      all.set(name, entry);
      // Tweens run before the scene draws: asked there, one that is over is
      // only missed a frame later, and the floor blinks bare between the two.
      // So the watch looks once the scene has drawn this very frame.
      shotOn(scene)(WATCH, () =>
        fx.afterFighters(() => {
          if (all.get(name) !== entry || entry.at === fx.time) return;
          all.delete(name);
          gone(scene, entry.drawn, entry.kept);
        }),
      );
      return entry.kept;
    },
  };
}
