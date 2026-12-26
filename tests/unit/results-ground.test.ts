// The results' stage has a picture of every arena a match can be fought on
// (results/stage/ground.ts). The weekly arcade plays on the Conductor Ring,
// a raid's arena: its results threw instead of showing.
import { expect, it } from "vitest";
import { ARENAS, type ArenaId } from "../../packages/shared/src/index";
import { groundOf } from "../../apps/client/src/results/stage/ground";

it.each(Object.keys(ARENAS) as ArenaId[])("%s has its ground", (arena) => {
  const { layers } = groundOf({ arena });
  expect(layers.length).toBeGreaterThan(1);
});
