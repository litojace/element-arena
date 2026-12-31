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
import { elevator } from "./things/elevator";
import { ironDoor } from "./things/iron-door";
import { SET } from "./things/roof-set";
import { stairsHouse } from "./things/stairs-house";
import { ventPipe } from "./things/vent-pipe";
import { waterTank } from "./things/water-tank";
import { knitHat, knitHatWorn } from "./things/knit-hat";
import { nutBag } from "./things/nut-bag";
import { duckCap, duckCapWorn } from "./things/duck-cap";
import { loneDoor } from "./things/lone-door";
import { iceBlock } from "./things/ice-block";
import { sandwich } from "./things/sandwich";
import { goggles } from "./things/goggles";
import { leafCap, leafCapWorn } from "./things/leaf-cap";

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
  // (Those that open: any other `open` from their own module.)
  "elevator-shut": elevator(0),
  "elevator-open": elevator(1),
  "elevator-behind": elevator(0, "behind"),
  "elevator-shut-before": elevator(0, "before"),
  "elevator-open-before": elevator(1, "before"),
  "iron-door-shut": ironDoor(SET.houseDoor, 0),
  "iron-door-ajar": ironDoor(SET.houseDoor, 0.4),
  "iron-door-open": ironDoor(SET.houseDoor, 1),
  "stairs-shut": stairsHouse(0),
  "stairs-open": stairsHouse(1),
  "water-tank": waterTank,
  "vent-pipe": ventPipe,
  // (Worn: 0 is the middle of the skull, things/head.ts.)
  ...{ "duck-cap": duckCap, "leaf-cap": leafCap },
  ...{ "duck-cap-worn": duckCapWorn(), "leaf-cap-worn": leafCapWorn() },
  "lone-door-shut": loneDoor(),
  "lone-door-ajar": loneDoor({ open: 0.45 }),
  "lone-door-open": loneDoor({ open: 1, swings: 14 }),
  ...{ "ice-block": iceBlock(), "ice-block-wet": iceBlock(1) },
  ...{ sandwich: sandwich(), "sandwich-two-bites": sandwich(2) },
  ...{ "knit-hat": knitHat(), "knit-hat-worn": knitHatWorn() },
  "duck-cap-slid": duckCapWorn({ z: 22, x: 12 }),
  ...{ goggles: goggles() },
  "goggles-slid": goggles({ down: 8 }),
  "goggles-askew": goggles({ down: 3, askew: 14 }),
} as const satisfies Record<string, Thing>;
export type ThingName = keyof typeof THINGS;
export const thingNamed = (name: string): Thing => {
  if (!(name in THINGS))
    throw new Error(
      `No thing "${name}": the library has ${Object.keys(THINGS).join(", ")}`,
    );
  return THINGS[name as ThingName];
};
