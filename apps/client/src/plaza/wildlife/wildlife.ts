/**
 * The Plaza's small animals, all in one: the ducks, the koi, the square's
 * birds, the butterflies, the dragonflies and the flock. Each has a file of
 * its own; the scene draws them where they are. (The corgi and the cat are in
 * ../animals.) They mind people on each screen by itself: where a duck is
 * isn't shared.
 */
import type { Person } from "../animals/mind";
import type { Pt } from "../plaza-scene-types";
import { makeButterflies } from "./butterflies";
import { makeDragonflies } from "./dragonflies";
import { makeDucks } from "./ducks";
import { makeKoi } from "./koi";
import type { Splash } from "./pond-edge";
import { makeSparrowFlock } from "./sparrow-flock";
import { makeSquareBirds } from "./square-birds";

/** What is round them this frame. */
export interface Around {
  people: readonly Person[];
  /** The corgi and the cat. */
  beasts: readonly Pt[];
  /** The scene's own clock (s). */
  time: number;
}
/** A splash is forgotten after this long (s). */
const SPLASH_S = 2;

export function makeWildlife(flowers: readonly Pt[]) {
  const pond = makeDucks(),
    water = makeKoi(),
    square = makeSquareBirds(),
    garden = makeButterflies(flowers),
    darters = makeDragonflies(),
    flock = makeSparrowFlock();
  let splashes: Splash[] = [];
  return {
    ducks: pond.ducks,
    koi: water.koi,
    pigeons: square.birds,
    butterflies: garden.butterflies,
    dragonflies: darters.flies,
    flock,
    /** Something has fallen into the pond, or leapt out of it (`size` 1). */
    splash(at: Pt, size: number) {
      splashes.push({ x: at.x, y: at.y, size, age: 0 });
    },
    step(dt: number, now: Around) {
      for (const s of splashes) s.age += dt;
      if (splashes.length) splashes = splashes.filter((s) => s.age < SPLASH_S);
      pond.step(dt, now.people, splashes);
      water.step(dt, now.people, splashes);
      square.step(dt, now.people, now.beasts);
      garden.step(dt, now.people);
      darters.step(dt, now.people);
      flock.step(dt, now.time);
    },
    /** Low graphics goes without them. */
    clear() {
      for (const list of [
        pond.ducks,
        water.koi,
        square.birds,
        garden.butterflies,
        darters.flies,
      ])
        list.length = 0;
      flock.clear();
    },
  };
}
