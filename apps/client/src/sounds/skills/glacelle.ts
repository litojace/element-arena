// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./glacelle.m4a";

export const GLACELLE_SHEET = {
  url,
  clips: {
    "shard-1": { at: 0.0900, length: 0.2827, db: -8.1 },
    "shard-2": { at: 0.4627, length: 0.2194, db: -8.9 },
    "shard-3": { at: 0.7721, length: 0.3139, db: -8.0 },
    "ice-creak": { at: 1.1761, length: 0.1672, db: -4.9 },
    "ice-spread": { at: 1.4333, length: 0.8277, db: -11.7 },
    "ice-groan": { at: 2.4210, length: 2.0000, db: -10.1, loop: true },
    "ice-nip-1": { at: 4.5810, length: 0.2017, db: -12.2 },
    "ice-nip-2": { at: 4.8727, length: 0.1968, db: -12.8 },
    "ice-nip-3": { at: 5.1594, length: 0.2056, db: -11.5 },
    "ice-break": { at: 5.4551, length: 0.3359, db: -11.6 },
    "bloom-seed": { at: 5.8809, length: 0.1971, db: -7.1 },
    "bloom-open": { at: 6.1680, length: 0.4835, db: -10.1 },
    "bloom-freeze-1": { at: 6.7416, length: 0.7506, db: -10.8 },
    "bloom-freeze-2": { at: 7.5822, length: 0.7506, db: -10.6 },
    "breath-out": { at: 8.4228, length: 0.3515, db: -9.6 },
    "breath-blow": { at: 8.9344, length: 1.3000, db: -12.5, loop: true },
    "breath-chill-1": { at: 10.3944, length: 0.1155, db: -10.5 },
    "breath-chill-2": { at: 10.5999, length: 0.1153, db: -11.1 },
    "breath-chill-3": { at: 10.8051, length: 0.1155, db: -11.3 },
    "breath-end": { at: 11.0107, length: 0.2812, db: -11.5 },
    "white-inhale": { at: 11.3819, length: 0.3757, db: -8.5 },
    "white-gust": { at: 11.8476, length: 1.0183, db: -9.5 },
    "white-howl": { at: 13.0259, length: 2.6000, db: -7.5, loop: true },
    "white-sting-1": { at: 15.7859, length: 0.2756, db: -13.3 },
    "white-sting-2": { at: 16.1516, length: 0.2844, db: -12.1 },
    "white-sting-3": { at: 16.5260, length: 0.2898, db: -13.0 },
    "white-settle": { at: 16.9058, length: 0.8986, db: -6.7 },
  },
} satisfies SoundSheet;
