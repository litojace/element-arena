import { LUMIWICK_SHEET } from "../../sounds/game/lumiwick";
import type { BossSounds } from "../boss-kit";
import { GAME_LEVEL } from "../levels";

/** Lumiwick, a paper lantern with wings: flames, cloth and a warm bell. */
export const LUMIWICK_SOUNDS: BossSounds = {
  sheet: LUMIWICK_SHEET,
  attacks: {
    // Lane: wings beating faster and faster. (The longer one is a Spire
    // captain's wind-up.)
    "dive-bomb": {
      warning: {
        clips: ["dive-short-warn", "dive-warn"],
        db: GAME_LEVEL.warning,
      },
      hit: { clips: ["dive-hit"], db: GAME_LEVEL.moment },
    },
    // Circle, from above; up to nine land 0.18 s apart, softly.
    "ember-rain": {
      warning: { clips: ["rain-warn"], db: GAME_LEVEL.warning - 0.5 },
      hit: {
        clips: ["ember-1", "ember-2", "ember-3"],
        db: GAME_LEVEL.moment - 3,
      },
      every: 2,
    },
    // Room: it breathes in, wider and wider.
    "wing-gust": {
      warning: { clips: ["gust-warn"], db: GAME_LEVEL.warning },
      hit: { clips: ["gust-hit"], db: GAME_LEVEL.moment },
    },
    // Jump: a flame turned up and up.
    "flame-ring": {
      warning: { clips: ["ring-warn"], db: GAME_LEVEL.warning - 0.5 },
      hit: { clips: ["ring-hit"], db: GAME_LEVEL.moment },
    },
    // Circle, from below; the burning floor itself is quiet.
    "scorched-earth": {
      warning: { clips: ["scorch-warn"], db: GAME_LEVEL.warning - 0.5 },
      hit: { clips: ["scorch-hit"], db: GAME_LEVEL.moment },
    },
    // A fuse on you, and only you hear it: get away from the others.
    "heat-mark": {
      own: true,
      warning: { clips: ["fuse-warn"], db: GAME_LEVEL.warning },
      hit: { clips: ["fuse-hit"], db: GAME_LEVEL.moment + 0.5 },
    },
    // Its Ascendant form's own (the Spire's boss floors).
    // Lane, and cold: it blows the flames out.
    "snuff-gale": {
      warning: { clips: ["gale-warn"], db: GAME_LEVEL.warning },
      hit: { clips: ["gale-hit"], db: GAME_LEVEL.moment },
    },
    // Two rings on one fuse: everyone hears it burn down.
    "bound-wicks": {
      begins: { clips: ["wicks"], db: GAME_LEVEL.warning },
      warning: { clips: ["fuse-warn"], db: GAME_LEVEL.warning - 1 },
      hit: { clips: ["fuse-hit"], db: GAME_LEVEL.moment + 0.5 },
    },
  },
  moments: {
    chapter: { clips: ["chapter"], db: GAME_LEVEL.moment + 0.5 },
    beaten: { clips: ["beaten"], db: GAME_LEVEL.moment + 4 },
  },
  props: {
    takeoff: { clips: ["takeoff"], db: GAME_LEVEL.moment },
    // One, two, three: the third brings it down.
    lit: {
      clips: ["lit-1", "lit-2", "lit-3"],
      db: GAME_LEVEL.moment - 1,
      pick: "nth",
    },
    "burnt-out": { clips: ["burnt-out"], db: GAME_LEVEL.moment - 2 },
  },
};
