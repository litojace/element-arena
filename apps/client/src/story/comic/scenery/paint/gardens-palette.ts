/**
 * Inkwell Gardens' colours (docs/story/chapter-3.md on claude/story-design,
 * "The region"), as things are by plain daylight. The painters use only
 * these: the night's blue and the lanterns' amber are light, laid on after
 * by night.ts, so a hedge under a lantern shows its own green and the same
 * hedge in the dark goes violet.
 */
import { hex, type RGB } from "./brush";

export const GARDEN = {
  // Stone: the lanterns, the walls, the flagstones, the bridge.
  stone: hex("#bdb6c2"),
  stoneLit: hex("#e6e0e6"),
  stoneShade: hex("#857d92"),
  stoneDeep: hex("#4d465c"),
  moss: hex("#7c9466"),
  // Clipped hedges and topiary, and grass.
  hedgeDeep: hex("#2f4a40"),
  hedge: hex("#54795a"),
  hedgeLit: hex("#93b27c"),
  grass: hex("#74906a"),
  grassDeep: hex("#4c6a50"),
  grassLit: hex("#a9bd84"),
  // Trees: cherries in flower, plum-red maples.
  blossomDeep: hex("#a86f98"),
  blossom: hex("#dda3c4"),
  blossomLit: hex("#fbd9e6"),
  mapleDeep: hex("#6a3352"),
  maple: hex("#a1506a"),
  mapleLit: hex("#d98a83"),
  bark: hex("#5b4650"),
  barkLit: hex("#8c7078"),
  // Houses: dark timber, plaster, slate tiles, paper.
  timber: hex("#6b4a3e"),
  timberLit: hex("#9a7058"),
  timberDeep: hex("#3d2a2a"),
  plaster: hex("#e9dfd8"),
  plasterShade: hex("#b9aab2"),
  tile: hex("#767694"),
  tileLit: hex("#a9abc6"),
  tileDeep: hex("#444460"),
  paper: hex("#f3e6d2"),
  paperShade: hex("#cdb9ae"),
  // The Yard's lantern posts, and Duskveil's lantern.
  iron: hex("#4c4862"),
  ironLit: hex("#8d88ac"),
  bronze: hex("#c79a4e"),
  bronzeLit: hex("#f0cf86"),
  // Paper lanterns.
  lanterns: [
    hex("#f2a45c"),
    hex("#e8705a"),
    hex("#f6cf7a"),
    hex("#dd86a8"),
    hex("#b592dc"),
  ],
  cord: hex("#3a2c38"),
  // Paths and water.
  cobble: hex("#b3a9b0"),
  cobbleJoint: hex("#6a6470"),
  water: hex("#39587c"),
  waterDeep: hex("#22395a"),
  lily: hex("#6d9a68"),
  lilyLit: hex("#a8c884"),
  lotus: hex("#f4bdd2"),
  flowers: [hex("#f0a8c8"), hex("#c9a6ec"), hex("#fff0e0"), hex("#f4d27a")],
  /** Cats' eyes in the hedges. */
  eyes: hex("#dcee86"),
  // The night's sky, already dark: nothing lights it.
  zenith: hex("#14123a"),
  skyMid: hex("#2b2763"),
  skyLow: hex("#5a4a92"),
  horizon: hex("#8a6cab"),
  moon: hex("#fff3cf"),
  moonGlow: hex("#b9b6f2"),
  star: hex("#f4efff"),
  cloud: hex("#5b539a"),
  cloudLit: hex("#8f88c8"),
  mist: hex("#7a70b4"),
  /** What a flame shows: its heart, its paper, the air round it. */
  flame: hex("#fff4cf"),
  amber: hex("#ffb95e"),
  amberDeep: hex("#f08a3c"),
} satisfies Record<string, RGB | RGB[]>;
