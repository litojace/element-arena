/**
 * Stonewool Vale's colours (03-chapter-1.md: "sand and red rock, pale
 * grass, pines on the high ground, amber crystals in the cliffs", the
 * Coliseum world's own art outside its walls): a warm, dry valley in the
 * first hour of the morning. Art, not interface: the colour rules for
 * buttons and words don't reach into a painting (docs/ui-themes.md), as
 * they don't into the courts or the dens.
 */
import { hex, type RGB } from "./brush";

export const VALE = {
  // Sky, from the zenith to the horizon, and the low sun in the west.
  zenith: hex("#7fb4d9"),
  skyHigh: hex("#a9cfe6"),
  skyMid: hex("#eadfc8"),
  skyLow: hex("#f8d4a0"),
  sunGlow: hex("#ffe4a6"),
  sunCore: hex("#fff6dc"),
  /** The air far off: what distance turns every colour toward. */
  haze: hex("#d9c3b8"),
  hazeBlue: hex("#b7b4c6"),
  // Clouds: lit tops warm, shade lilac, bellies rose.
  cloudLit: hex("#fffaf0"),
  cloudShade: hex("#e9dccf"),
  cloudBelly: hex("#d4b8b4"),
  // Red rock, its strata, and talus.
  rockLit: hex("#d98c5f"),
  rockMid: hex("#bd6c48"),
  rockShade: hex("#8e4a36"),
  rockDeep: hex("#6b3528"),
  rockBand: hex("#e7a77a"),
  talus: hex("#c49a78"),
  // The Coliseum's sandstone.
  stone: hex("#d8bf96"),
  stoneShade: hex("#9c8266"),
  stoneDeep: hex("#5e4a3a"),
  // The land: far hills, the woolly grass, the plain.
  hillFar: hex("#c9b47c"),
  hillMid: hex("#bba56f"),
  grassLit: hex("#e8d58f"),
  grass: hex("#c4ae5c"),
  grassDeep: hex("#7f7238"),
  grassGreen: hex("#929d4c"),
  moss: hex("#7f8f4a"),
  // The road: packed sand, its ruts, pebbles.
  road: hex("#e0c79d"),
  roadLit: hex("#f1dfba"),
  roadRut: hex("#b39062"),
  soil: hex("#9b7650"),
  soilDeep: hex("#6e5238"),
  pebble: hex("#b9ab98"),
  pebbleShade: hex("#7d7062"),
  // Trees.
  pineDeep: hex("#2c4a32"),
  pine: hex("#3e6440"),
  pineLit: hex("#6e9152"),
  bark: hex("#5a3f2c"),
  barkLit: hex("#8a6447"),
  leafDeep: hex("#4b6a36"),
  leaf: hex("#6f8f45"),
  leafLit: hex("#a8b867"),
  // Wood, wool, flowers.
  wood: hex("#9a7048"),
  woodLit: hex("#c39a6a"),
  woodShade: hex("#5f4430"),
  wool: hex("#f4ecdc"),
  woolShade: hex("#cfc2ae"),
  face: hex("#3a2e2a"),
  flowers: [hex("#f29bb0"), hex("#fff3e2"), hex("#ffd65b"), hex("#c9a4e8")],
  amber: hex("#ffc95a"),
} satisfies Record<string, RGB | RGB[]>;
