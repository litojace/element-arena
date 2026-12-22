/**
 * Pearlwater Shallows' colours (docs/story/chapter-2.md, section 2: a stilt
 * village on tidal flats beside Tidelotl's Lagoon): a mild, washed, sunny
 * coast. The water and the ruins' stone are the Lagoon court's own
 * (world-art/lagoon.ts), so the comic and the fight show one place.
 */
import { hex, type RGB } from "./brush";

export const SHALLOWS = {
  // The afternoon sky, from the zenith to the horizon, and the sun's warmth.
  zenith: hex("#5ea6d4"),
  skyHigh: hex("#97cbe4"),
  skyMid: hex("#d5e8e0"),
  skyLow: hex("#fae6c4"),
  sunGlow: hex("#ffeab4"),
  sunCore: hex("#fff7e6"),
  /** The sea air: what distance turns every colour toward. */
  haze: hex("#cfe0da"),
  cloudLit: hex("#fffaf0"),
  cloudShade: hex("#e3e0dc"),
  cloudBelly: hex("#c9bfc6"),
  // The water, deep to shoal, and its foam.
  seaFar: hex("#4f9fbe"),
  seaDeep: hex("#2b86a6"),
  sea: hex("#33a8b3"),
  lagoon: hex("#5ccdbd"),
  shoal: hex("#a9e2cd"),
  foam: hex("#f8fbf1"),
  // Glacelle's ice: a wave stopped, a pool frozen over.
  ice: hex("#a5dcee"),
  iceLit: hex("#e2f6fb"),
  iceDeep: hex("#5aa9c9"),
  // The reef's rock and its corals.
  reef: hex("#7f7a80"),
  reefDeep: hex("#4d5560"),
  corals: [hex("#e58a78"), hex("#e9b06b"), hex("#b98bb5")],
  // The ruins: the idol, its steps.
  ruin: hex("#c6c3a8"),
  ruinLit: hex("#e9e2c6"),
  ruinShade: hex("#7f8f88"),
  ruinDeep: hex("#4c5f5e"),
  pearl: hex("#fdf6ee"),
  moss: hex("#7d9a5c"),
  weed: hex("#5c7a4a"),
  reed: hex("#a9a860"),
  // The flats: wet sand, its ripples, dry crests, the damp under a pool.
  sandDry: hex("#eedcb2"),
  sand: hex("#d6bd8d"),
  sandWet: hex("#b2946a"),
  sandDeep: hex("#836847"),
  // Dusk over the Flats: the sky from the zenith down to the low sun.
  duskZenith: hex("#59639f"),
  duskHigh: hex("#a57fae"),
  duskMid: hex("#ee9a8d"),
  duskLow: hex("#ffc27a"),
  duskSun: hex("#fff0c2"),
  // Later, the sun gone and the lamps lit.
  lateZenith: hex("#2f3a74"),
  lateHigh: hex("#6a5c9c"),
  lateMid: hex("#c27a94"),
  lateLow: hex("#f2a878"),
  /** What nightfall leaves of a daylit colour. */
  lateLight: hex("#c9a2b4"),
  lateShade: hex("#85789f"),
  duskCloud: hex("#f7b39c"),
  duskCloudShade: hex("#8f79a8"),
  /** What dusk leaves of a daylit colour (multiplied over the painting). */
  duskLight: hex("#ffd2ae"),
  duskShade: hex("#b899bd"),
  /** And of the side a thing turns to us with the sun behind it. */
  backLight: hex("#d9a39c"),
  backShade: hex("#8f789f"),
  /** A long shade on the evening's sand. */
  duskGround: hex("#4a3148"),
  lampLight: hex("#ffd27a"),
  // Night: a high small moon on the left, everything else a deep blue.
  nightZenith: hex("#0f1836"),
  nightLow: hex("#2f4470"),
  nightSea: hex("#0c1a30"),
  nightShade: hex("#46578c"),
  moon: hex("#eef4ff"),
  hedge: hex("#101c2a"),
  glass: hex("#6b4426"),
  paper: hex("#ecd9b0"),
  // Wood: driftwood gray-brown planks, tarred hulls.
  wood: hex("#ad9272"),
  woodLit: hex("#d6c09a"),
  woodShade: hex("#6d5642"),
  woodDeep: hex("#3f3026"),
  tar: hex("#5a4a42"),
  // Painted boards, sun-faded: each house its own.
  paintCream: hex("#f0e4c8"),
  paintSea: hex("#8cc0b2"),
  paintCoral: hex("#e59a80"),
  paintBlue: hex("#86acc6"),
  paintSun: hex("#ecc46f"),
  // Roof shingles.
  roofCoral: hex("#c4715b"),
  roofTeal: hex("#5d8f8e"),
  roofSlate: hex("#7a8797"),
  rope: hex("#cdb083"),
  brass: hex("#d9a94b"),
  iron: hex("#5d6266"),
  rust: hex("#9a5f42"),
  shell: hex("#ead7c8"),
  dark: hex("#2f2a2a"),
} satisfies Record<string, RGB | RGB[]>;
