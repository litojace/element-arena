import { makeBirdParts } from "./animals/bird-parts";
import { makeButterfly } from "./animals/butterfly";
import { makeCat } from "./animals/cat";
import { makeCorgi } from "./animals/corgi";
import { makeDragonfly } from "./animals/dragonfly";
import { makeDuck } from "./animals/duck";
import { makeBrushes, type AnimalKit, type Ctx } from "./animals/kit";
import { makeKoi } from "./animals/koi";
import { makePigeon } from "./animals/pigeon";
import { makeSparrow } from "./animals/sparrow";

/** What an animal's baked parts are kept under in GFX's cache. None
 *  of them is one of the Plaza's pictures (plaza/painted/). */
export const ANIMAL_KEY = "animal:";

/**
 * The Plaza's animals: the corgi, the cat on the bench, the ducks, the
 * pigeons and the sparrows, the koi, the butterflies and the dragonflies.
 * Each is drawn in its own file in animals/, with the brushes of kit.ts;
 * those that walk plant their feet by gait.ts. All face +x.
 *
 * Cheap for the Plaza: whatever does not move is painted once into a
 * canvas (`bake`, kept in GFX's cache, so `release` frees it too); only the
 * parts that move are placed each frame. `who` is the animal itself (any
 * object that lives as long as it does): what it did a moment ago is kept
 * by it.
 */
export function makeAnimals(gfx: AnimalKit) {
  const K: AnimalKit = {
      ...gfx,
      memo: (key, make) => gfx.memo(ANIMAL_KEY + key, make),
    },
    B = makeBrushes(K),
    parts = makeBirdParts(K, B);
  const { corgi, warm: warmCorgi } = makeCorgi(K, B);
  const { cat, shine: catShine, warm: warmCat } = makeCat(K, B);
  const { duck, warm: warmDuck } = makeDuck(K, B);
  const { pigeon, warm: warmPigeon } = makePigeon(K, B, parts);
  const { sparrow, warm: warmSparrow } = makeSparrow(K, B, parts);
  const { koi, warm: warmKoi } = makeKoi(K, B);
  const { butterfly, warm: warmButterfly } = makeButterfly(K, B);
  const { dragonfly } = makeDragonfly(K, B);

  function bird(
    g: Ctx,
    kind: string,
    ...rest: Parameters<typeof pigeon> extends [Ctx, ...infer R] ? R : never
  ) {
    (kind === "sparrow" ? sparrow : pigeon)(g, ...rest);
  }

  /**
   * Every pose an animal takes only now and then, baked now: a dog's blink,
   * the cat waking up, a duck upending, a koi's leap, a flock's
   * flight and each frame of its wingbeat. Baked on first use, they landed
   * whenever that moment first came, long after the Plaza opened (a duck's
   * first dabble and a flock's first wingbeats, five canvases in one frame
   * on a return visit: main's full run 49104500856). Called while the Plaza
   * opens (plaza-scene.ts prep), with the ground. The parts every frame
   * draws (a swimming duck, a sleeping cat and its "z", whose font must
   * have loaded, a dragonfly in its scene colour) are baked by their
   * first frame anyway.
   */
  function warmPoses() {
    [
      warmCorgi,
      warmCat,
      warmPigeon,
      warmSparrow,
      warmDuck,
      warmKoi,
      warmButterfly,
    ].forEach((warm) => warm());
  }

  return {
    dog: corgi,
    cat,
    catShine,
    duck,
    bird,
    butterfly,
    fish: koi,
    dragonfly,
    warmPoses,
  };
}
