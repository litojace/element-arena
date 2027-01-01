/**
 * The Plaza's small animals, all in one: the ducks, the koi, the square's
 * birds, the butterflies and the flock. Each has a file of its own; the scene
 * draws them where they are. (The corgi and the cat are in ../animals.)
 */
import type { Pt } from "../plaza-scene-types";
import { makeButterflies } from "./butterflies";
import { makeDucks } from "./ducks";
import { makeKoi } from "./koi";
import { makeSparrowFlock } from "./sparrow-flock";
import { makeSquareBirds, type Walker } from "./square-birds";

/** What is round them this frame. */
export interface Around {
  people: readonly Walker[];
  /** The corgi and the cat. */
  beasts: readonly Pt[];
  /** The scene's own clock (s). */
  time: number;
}

export function makeWildlife(flowers: readonly Pt[]) {
  const pond = makeDucks(),
    water = makeKoi(),
    square = makeSquareBirds(),
    garden = makeButterflies(flowers),
    flock = makeSparrowFlock();
  return {
    ducks: pond.ducks,
    koi: water.koi,
    pigeons: square.birds,
    butterflies: garden.butterflies,
    flock,
    step(dt: number, now: Around) {
      pond.step(dt);
      water.step(dt);
      square.step(dt, now.people, now.beasts);
      garden.step(dt);
      flock.step(dt, now.time);
    },
    /** Low graphics goes without them. */
    clear() {
      for (const list of [pond.ducks, water.koi, square.birds]) list.length = 0;
      garden.butterflies.length = 0;
      flock.clear();
    },
  };
}
