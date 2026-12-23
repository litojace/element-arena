/**
 * What each of Candlewax Peaks' trail scenes is made of (scene-item.ts says
 * how an item is laid along the road): the places of chapter 6's own comics
 * (docs/story/chapter-6.md on claude/story-design), in the order its stages
 * cross them. What rises behind them is the land's (slopes.ts).
 */
import { far, near, type SceneItem } from "../scene-item";
import type { PropKind } from "../trail-props";

/** On the ground before the road, `past` its edge. */
const before = (kind: PropKind, along: number, past: number, size = 1) =>
  near(kind, along, 34 + past, size);

export const PEAKS_SCENES = {
  // Hearthhollow, cold: stone houses, no smoke, the wood stacked and unlit.
  hearthhollow: [
    far("rustHouse", -345, 14, 1.12, "houses"),
    far("slateHouse", -212, 22, 1.06, "houses"),
    far("honeyHouse", 184, 10, 0.94),
    before("woodpile", -190, 26, 0.95),
    before("candles", 172, 30, 0.8),
  ],
  // The red canyon's stacked pillars.
  redCanyon: [
    far("hoodoo", -178, 14, 1, "pillars"),
    far("hoodoo", 184, 22, 0.98, "pillars"),
    before("redRock", -160, 14, 1),
    before("tuft", -206, 34, 1.1),
    before("tuft", 166, 30, 1),
  ],
  // The same canyon under the ember rain, its sand burnt.
  emberRain: [
    far("smallHoodoo", -206, 74, 1, "pillars"),
    far("saguaro", -156, 18, 1),
    far("hoodoo", 182, 26, 1, "pillars"),
    far("scorch", -196, 6, 0.8),
    before("scorch", -180, 34, 0.95),
    before("scorch", 176, 30, 0.9),
    before("redRock", 146, 18, 0.8),
  ],
  // The Wish Wall, Granny Maple's chair before it with nobody in it.
  wishWall: [
    far("rockingChair", -174, 14, 1),
    far("candles", 160, 18, 1.25, "candles"),
    far("obsidian", 204, 34, 0.9),
    before("basaltRock", -190, 22, 0.8),
    before("candles", 188, 42, 0.7),
  ],
  // The village square with its first hearth alight.
  firstHearth: [
    far("hearthHouse", -184, 8, 0.94),
    far("honeyHouse", 184, 10, 0.94),
    before("candles", 180, 68, 0.75),
  ],
  // The chestnut grove, Pyranda's count laid out in rows.
  chestnutGrove: [
    far("chestnutTree", -182, 12, 1.04),
    far("chestnutTree", 182, 12, 1.04),
    before("chestnutRows", 178, 30, 0.9),
    before("basaltRock", -170, 24, 0.7),
  ],
  // The festival's old fire ring, bare poles round it.
  brazierRing: [
    far("candles", -168, 60, 1.1),
    far("festivalPole", -205, 14, 1.15),
    before("obsidian", -202, 48, 0.8),
    before("candles", 206, 56, 0.75),
  ],
  // The Terrace stair, a cold brazier on each side of it.
  terraceStair: [
    far("brazier", -186, 4, 1),
    far("brazier", 150, 4, 1),
    before("basaltRock", -178, 24, 0.8),
    before("basaltRock", 188, 20, 0.7),
  ],
  // The Sky Terrace: its three braziers round the circle, all cold.
  skyTerrace: [
    far("terraceBrazier", 0, 66, 1.15),
    far("terraceBrazier", -174, 8, 1.1),
    far("terraceBrazier", 174, 8, 1.1),
    far("candles", 372, 60, 0.9),
    far("candles", 660, 60, 1),
  ],
} satisfies Record<string, readonly SceneItem[]>;
