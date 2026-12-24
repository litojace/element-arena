/**
 * The seven Keepers of the Octave (docs/story/finale.md, "T4"), in their
 * notes' order: where each stands round the floor, how it is drawn (its
 * raid's own rig), and which of its raid's moves it plays its note with.
 */
import type Phaser from "phaser";
import {
  paintCragmuff,
  prewarmAtlas as cragmuff,
} from "../../boss-cragmuff-rig";
import { CRAGMUFF_FEET } from "../../boss-cragmuff";
import { paintInkpurr, prewarmAtlas as inkpurr } from "../../boss-inkpurr-rig";
import { paintLumiwick, prewarmLumiwick } from "../../boss-lumiwick-rig";
import {
  paintPrismell,
  prewarmAtlas as prismell,
} from "../../boss-prismell-rig";
import {
  paintSnoozaku,
  prewarmAtlas as snoozaku,
} from "../../boss-snoozaku-rig";
import { SNOOZAKU_FEET } from "../../boss-snoozaku";
import {
  paintTidelotl,
  prewarmAtlas as tidelotl,
} from "../../boss-tidelotl-rig";
import {
  paintVectorTwin,
  prewarmAtlas as twins,
} from "../../boss-vector-twins-rig";
import type { KeeperArtId } from "../keeper-art/keeper-art-table";

export interface Spot {
  x: number;
  y: number;
}
/** What a Keeper does this frame: its move wound up, or `castAge` s past it. */
export interface KeeperPose {
  /** Its own clock (s): its breathing stops with it. */
  clock: number;
  /** Where it looks (screen radians). */
  angle: number;
  /** 0 to 1 through winding its move up. */
  windup: number;
  /** Seconds since its move landed; undefined before. */
  castAge?: number;
  reduced: boolean;
}
/** What it is drawn from: its raid's own atlas. */
export interface KeeperAtlas {
  /** Its shipped picture (keeper-art/); none for one painted in no time. */
  picture?: KeeperArtId;
  /** Put it in the scene, from its picture if that is held. */
  add(scene: Phaser.Scene): void;
}
interface KeeperRow {
  atlas: KeeperAtlas;
  /** Its feet, for each body it is (the Storm Twins are two). */
  homes: readonly Spot[];
  /** The move it plays its note with (its raid's name for it). */
  move: string;
  /** From its feet to over its head (world px): where what it says goes. */
  tall: number;
  /**
   * Its shadow on the floor, as wide and high as in its raid; none for
   * Inkpurr, whose rig draws the puddle it stands on.
   */
  shade?: readonly [wide: number, high: number];
  /** Draw body `index` with its feet at `at`. */
  paint(
    g: Phaser.GameObjects.Graphics,
    at: Spot,
    pose: KeeperPose,
    move: string,
    index: number,
  ): void;
}

/** What every rig reads and none of the Octave's moves uses. */
const CALM = {
  phase: 1,
  gilded: false,
  stagger: false,
  exposed: false,
  hurt: 0,
  dead: false,
  deadAge: 0,
  roarAge: 99,
} as const;
/** A pose as the raids' rigs are told it. */
const cue = (pose: KeeperPose, move: string) => ({
  ...CALM,
  angle: pose.angle,
  reduced: pose.reduced,
  windKind: pose.windup > 0 ? move : undefined,
  windup: pose.windup,
  castKind: pose.castAge === undefined ? undefined : move,
  castAge: pose.castAge ?? 99,
});

export const KEEPER_ROWS: readonly KeeperRow[] = [
  {
    atlas: { picture: "cragmuffRaid", add: cragmuff },
    homes: [{ x: 800, y: 106 }],
    move: "share",
    tall: 190,
    shade: [202, 61],
    paint: (g, at, pose, move) =>
      void paintCragmuff(g, {
        ...cue(pose, move),
        x: at.x,
        y: at.y - CRAGMUFF_FEET,
        time: pose.clock,
        breath: 0,
        charge: 0,
        charging: false,
        slam: 0,
        impact: 0,
        debris: 0,
        transform: 0,
        crash: 0,
        dazed: false,
        deathAge: 0,
      }),
  },
  {
    atlas: { picture: "tidelotl", add: (scene) => tidelotl(scene, 1) },
    homes: [{ x: 1235, y: 235 }],
    move: "prison",
    tall: 175,
    shade: [176, 46],
    paint: (g, at, pose, move) =>
      void paintTidelotl(g, {
        ...cue(pose, move),
        ...at,
        clock: pose.clock,
        stranded: false,
        rise: 1,
        dive: 0,
        deathSink: 0,
        wet: () => false,
      }),
  },
  {
    atlas: { picture: "inkpurr", add: inkpurr },
    homes: [{ x: 1310, y: 540 }],
    move: "hands",
    tall: 175,
    paint: (g, at, pose, move) =>
      void paintInkpurr(g, "octave", {
        ...cue(pose, move),
        ...at,
        clock: pose.clock,
        flicker: false,
        alpha: 1,
        cheap: true,
      }),
  },
  {
    atlas: { picture: "snoozakuRaid", add: snoozaku },
    homes: [{ x: 1170, y: 810 }],
    move: "dream-sequence",
    tall: 185,
    shade: [184, 44],
    paint: (g, at, pose, move) =>
      void paintSnoozaku(g, {
        ...cue(pose, move),
        x: at.x,
        y: at.y - SNOOZAKU_FEET,
        time: pose.clock,
        nightmareAge: 99,
      }),
  },
  {
    atlas: { picture: "prismellRaid", add: prismell },
    homes: [{ x: 430, y: 810 }],
    move: "light-relay",
    tall: 175,
    shade: [172, 40],
    paint: (g, at, pose, move) =>
      void paintPrismell(g, { ...cue(pose, move), ...at, clock: pose.clock }),
  },
  {
    atlas: { picture: "lumiwick", add: prewarmLumiwick },
    homes: [{ x: 290, y: 540 }],
    move: "wing-gust",
    tall: 185,
    shade: [138, 37],
    paint: (g, at, pose, move) =>
      void paintLumiwick(g, {
        ...cue(pose, move),
        ...at,
        clock: pose.clock,
        flight: 0.4,
        groundAge: 99,
        takeoffAge: 99,
      }),
  },
  {
    atlas: { add: (scene) => twins(scene, 1) },
    // Fizz, then Crackle.
    homes: [
      { x: 405, y: 262 },
      { x: 300, y: 215 },
    ],
    move: "link-beam",
    tall: 130,
    shade: [117, 30],
    paint: (g, at, pose, move, index) =>
      void paintVectorTwin(g, {
        ...cue(pose, move),
        ...at,
        twin: index ? 1 : 0,
        clock: pose.clock,
        down: false,
        downAge: 0,
      }),
  },
];
