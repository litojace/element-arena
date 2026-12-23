/**
 * What each of Coilworks' trail scenes is made of (scene-item.ts says how an
 * item is laid along the road): the places of chapter 7's own comics
 * (docs/story/chapter-7.md on claude/story-design), in the order its stages
 * cross them. What is built behind them is the land's (town.ts, built.ts,
 * ring-wall.ts). One night: lit, dark after the surge, lit again. No
 * champion, villager or Keeper stands here, and no sign has a word on it.
 */
import { far, near, type SceneItem } from "../scene-item";
import type { PropKind } from "../trail-props";

/** On the ground before the road, `past` its edge. */
const before = (kind: PropKind, along: number, past: number, size = 1) =>
  near(kind, along, 34 + past, size);

export const COILWORKS_SCENES = {
  // Auntie Rinse's washhouse, the socks on their line across the street.
  coilworksStreet: [
    far("washhouse", -330, 16, 1.06),
    far("blueLamp", -212, 6, 1),
    far("washingLine", 8, 32, 1),
    far("copperHouse", 186, 14, 1),
    before("laundryBasket", -176, 34, 1),
    before("bluePuddle", 176, 40, 1),
  ],
  // The depot's roof: tank and fans by the parapet.
  neonRoof: [
    far("waterTank", -182, 16, 1),
    far("acUnit", 172, 18, 1),
    before("bluePuddle", -178, 44, 0.9),
    before("warningCone", 158, 26, 1),
    before("cableSpool", 204, 36, 0.9),
  ],
  // The street when the surge has hit: every window and lamp out.
  darkStreet: [
    far("darkHouse", -184, 14, 1),
    far("darkCoilHouse", 188, 18, 1),
    far("deadLamp", 143, 4, 1),
    before("bluePuddle", -172, 56, 0.9),
    before("tinBucket", 164, 40, 0.9),
  ],
  // The depot: its transformer, and the tram back on the wire.
  tramDepot: [
    far("bigTransformer", -180, 10, 0.94),
    far("signalPost", 206, 2, 1),
    before("bluePuddle", -172, 50, 0.9),
    before("steelCrate", 182, 42, 0.9),
  ],
  // The works' floor, the band's eight chairs waiting on their stage.
  worksFloor: [
    before("capBank", -188, 42, 0.9),
    before("goldSpool", 184, 44, 0.9),
  ],
  // The Magnet Yard: its two horseshoes, and all they have caught.
  magnetYard: [
    far("redMagnet", -182, 12, 1.06),
    far("blueMagnet", 182, 12, 1.06),
    before("tinBucket", -160, 36, 1),
    before("goldPuddle", -186, 74, 0.8),
    before("goldPuddle", 178, 50, 1),
  ],
  // The yard's far gate, and the lever that wakes the stair.
  yardGate: [
    far("lever", -176, 12, 1.06),
    far("goldLamp", 160, 8, 1),
    before("goldSpool", 176, 38, 1),
    before("tinBucket", -176, 42, 0.9),
  ],
  // The foot of the Ring's great stair.
  ringStair: [
    far("capBank", -190, 6, 0.9),
    far("tinBucket", 158, 6, 1),
    before("goldPuddle", -176, 46, 1),
    before("warningCone", 160, 30, 1),
  ],
  // The Conductor Ring: its two great coils, live.
  conductorRing: [
    far("ringCoil", -178, 6, 1.1),
    far("ringCoil", 178, 6, 1.1),
    far("capBank", 420, 34, 1),
    far("goldSpool", 520, 26, 1),
    far("ringCoil", 700, 30, 1),
  ],
} satisfies Record<string, readonly SceneItem[]>;
