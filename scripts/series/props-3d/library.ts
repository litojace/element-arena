/** Every thing that has one model for all films (README.md). */
import type { Thing } from "./engine/thing";
import { chestnut, chestnutBitten } from "./things/chestnut";
import {
  birthdayHat,
  birthdayHatCrumpled,
  birthdayHatLying,
  birthdayHatStanding,
} from "./things/birthday-hat";
import { bucket, bucketHandleDown } from "./things/bucket";
import { doorbell } from "./things/doorbell";
import { ironSpoon } from "./things/iron-spoon";
import { keyRing, keyRingTaut } from "./things/key-ring";
import { staffBadge } from "./things/staff-badge";
import { umbrella } from "./things/umbrella";
import { nutBag } from "./things/nut-bag";

export const THINGS = {
  ...{ chestnut, "chestnut-bitten": chestnutBitten },
  "nut-bag": nutBag,
  ...{ bucket, "bucket-handle-down": bucketHandleDown, umbrella, doorbell },
  "iron-spoon": ironSpoon,
  "staff-badge": staffBadge,
  ...{ "key-ring": keyRing, "key-ring-taut": keyRingTaut },
  "birthday-hat": birthdayHat,
  "birthday-hat-standing": birthdayHatStanding,
  "birthday-hat-lying": birthdayHatLying,
  "birthday-hat-crumpled": birthdayHatCrumpled,
} as const satisfies Record<string, Thing>;
export type ThingName = keyof typeof THINGS;
export const thingNamed = (name: string): Thing => {
  if (!(name in THINGS))
    throw new Error(
      `No thing "${name}": the library has ${Object.keys(THINGS).join(", ")}`,
    );
  return THINGS[name as ThingName];
};
