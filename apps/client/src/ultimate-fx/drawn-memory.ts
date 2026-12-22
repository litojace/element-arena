import type Phaser from "phaser";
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
  /** Drawn since the watch last looked? */
  seen: boolean;
  kept: T;
}
/** Longer than any ultimate lasts (ms). */
const WATCH = 12000;

export function drawnMemory<S, T>(
  /** Its name while it lasts. Zone ids start again in the next match; an
   * entry never outlives its zone by more than a moment, so an id will do. */
  key: (drawn: S) => string,
  begin: (drawn: S, scene: Phaser.Scene) => T,
  /** Once, when it is over: as last drawn. */
  gone: (scene: Phaser.Scene, drawn: S, kept: T) => void,
): DrawnMemory<S, T> {
  const scenes = new WeakMap<Phaser.Scene, Map<string, Entry<S, T>>>();
  return {
    of(scene, drawn) {
      let mine = scenes.get(scene);
      if (!mine) scenes.set(scene, (mine = new Map()));
      const name = key(drawn),
        known = mine.get(name);
      if (known) {
        known.drawn = drawn;
        known.seen = true;
        return known.kept;
      }
      const all = mine,
        entry: Entry<S, T> = {
          drawn,
          seen: true,
          kept: begin(drawn, scene),
        };
      all.set(name, entry);
      shotOn(scene)(WATCH, () => {
        if (all.get(name) !== entry) return;
        // A frame without it: what follows takes over in this same frame, or
        // the floor would blink between the two.
        if (entry.seen) {
          entry.seen = false;
          return;
        }
        all.delete(name);
        gone(scene, entry.drawn, entry.kept);
      });
      // The watch looks once as it starts, in this very frame.
      entry.seen = true;
      return entry.kept;
    },
  };
}
