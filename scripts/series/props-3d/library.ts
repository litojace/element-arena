/** Every thing that has one model for all films (README.md). */
import type { Thing } from "./engine/thing";
import { chestnut, chestnutBitten } from "./things/chestnut";
import { nutBag } from "./things/nut-bag";

export const THINGS = {
  ...{ chestnut, "chestnut-bitten": chestnutBitten },
  "nut-bag": nutBag,
} as const satisfies Record<string, Thing>;
export type ThingName = keyof typeof THINGS;
export const thingNamed = (name: string): Thing => {
  if (!(name in THINGS))
    throw new Error(
      `No thing "${name}": the library has ${Object.keys(THINGS).join(", ")}`,
    );
  return THINGS[name as ThingName];
};
