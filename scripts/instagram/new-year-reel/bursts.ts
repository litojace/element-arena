/**
 * Every firework in the New Year film: when, where, how big, its colours.
 * The picture draws them (film.ts) and the sound gives each its pop
 * (sounds.ts), from this one list.
 */
import type { Burst } from "./fireworks";
import { BURST, LENGTH, POPS, TITLE } from "./story";

/** Where the rocket bursts: over the fountain. */
export const BURST_AT = { x: 560, y: 430 };

export const BURSTS: Burst[] = [
  {
    t: POPS[0],
    x: 260,
    y: 470,
    r: 140,
    rgb: "255,84,84",
    inner: "255,206,120",
    n: 32,
    salt: 1,
  },
  {
    t: POPS[1],
    x: 830,
    y: 430,
    r: 150,
    rgb: "190,110,255",
    inner: "255,170,232",
    n: 32,
    salt: 2,
  },
  {
    t: POPS[2],
    x: 420,
    y: 380,
    r: 130,
    rgb: "110,240,130",
    inner: "236,255,170",
    n: 28,
    salt: 3,
  },
  // The big one: a gold heart into orange, reaching near both sides.
  {
    t: BURST,
    x: BURST_AT.x,
    y: BURST_AT.y,
    r: 520,
    rgb: "255,128,44",
    inner: "255,214,96",
    n: 96,
    salt: 4,
  },
  {
    t: BURST + 0.7,
    x: 250,
    y: 540,
    r: 150,
    rgb: "100,160,255",
    inner: "200,232,255",
    n: 32,
    salt: 5,
  },
  {
    t: BURST + 1.15,
    x: 850,
    y: 510,
    r: 160,
    rgb: "255,80,130",
    inner: "255,214,140",
    n: 32,
    salt: 6,
  },
  // Through the words: two soft ones, then two full ones either side under
  // the words for the last frame (the cover).
  {
    t: TITLE + 1.0,
    x: 170,
    y: 560,
    r: 120,
    rgb: "110,240,150",
    inner: "240,255,190",
    n: 26,
    salt: 7,
  },
  {
    t: TITLE + 1.25,
    x: 915,
    y: 560,
    r: 125,
    rgb: "180,120,255",
    inner: "255,190,240",
    n: 26,
    salt: 8,
  },
  {
    t: LENGTH - 0.48,
    x: 215,
    y: 610,
    r: 165,
    rgb: "255,84,84",
    inner: "255,214,96",
    n: 36,
    salt: 9,
  },
  {
    t: LENGTH - 0.43,
    x: 865,
    y: 600,
    r: 165,
    rgb: "100,160,255",
    inner: "190,255,200",
    n: 36,
    salt: 10,
  },
];
