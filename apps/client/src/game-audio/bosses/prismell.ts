import { PRISMELL_SHEET } from "../../sounds/game/prismell";
import type { BossSounds } from "../boss-kit";
import { GAME_LEVEL } from "../levels";

/** Prismell, all glass: taps, chimes and light that hums. */
export const PRISMELL_SOUNDS: BossSounds = {
  sheet: PRISMELL_SHEET,
  attacks: {
    // Lane: a glass tapped faster and faster. (The longer one is a Spire
    // captain's wind-up.)
    "prism-lance": {
      warning: {
        clips: ["lance-short-warn", "lance-warn"],
        db: GAME_LEVEL.warning,
      },
      hit: { clips: ["lance-hit"], db: GAME_LEVEL.moment },
    },
    // The same lane; then off a mirror, a moment later and higher.
    refraction: {
      warning: { clips: ["lance-short-warn"], db: GAME_LEVEL.warning },
      hit: {
        clips: ["beam-1", "beam-2"],
        db: GAME_LEVEL.moment,
        pick: "nth",
      },
    },
    // Room: a fan of light opens, ray by ray.
    "fan-display": {
      warning: { clips: ["fan-warn"], db: GAME_LEVEL.warning },
      hit: { clips: ["fan-hit"], db: GAME_LEVEL.moment + 0.5 },
    },
    // Its own, look away: two notes back and forth, brighter and brighter.
    glare: {
      warning: { clips: ["glare-warn"], db: GAME_LEVEL.warning },
      hit: { clips: ["glare-hit"], db: GAME_LEVEL.moment },
    },
    // Circle, from above: a ring of glass sinks round somebody.
    "halo-crush": {
      warning: { clips: ["halo-warn"], db: GAME_LEVEL.warning - 0.5 },
      hit: { clips: ["halo-hit"], db: GAME_LEVEL.moment },
    },
    // Its Ascendant form's own (the Spire's boss floors).
    // Circle, where the light falls; then it opens somewhere else.
    eclipse: {
      warning: { clips: ["eclipse-warn"], db: GAME_LEVEL.warning - 0.5 },
      hit: { clips: ["eclipse-hit"], db: GAME_LEVEL.moment },
    },
    // On a raider, for all to hear: the others hand them the light.
    "umbral-prism": {
      begins: { clips: ["umbral"], db: GAME_LEVEL.warning },
      warning: { clips: ["umbral-last-warn"], db: GAME_LEVEL.warning - 0.5 },
      hit: { clips: ["halo-hit"], db: GAME_LEVEL.moment },
    },
  },
  moments: {
    chapter: { clips: ["chapter"], db: GAME_LEVEL.moment + 0.5 },
    beaten: { clips: ["beaten"], db: GAME_LEVEL.moment + 4 },
  },
  props: {
    // A chain of light flickers as its raiders move.
    link: {
      clips: ["link-1", "link-2", "link-3", "link-4", "link-5", "link-6"],
      db: GAME_LEVEL.moment - 2,
      pick: "nth",
      gap: 0.4,
    },
    shield: { clips: ["shield"], db: GAME_LEVEL.moment + 1 },
    turn: { clips: ["turn-1", "turn-2"], db: GAME_LEVEL.moment - 3 },
    scramble: { clips: ["scramble"], db: GAME_LEVEL.moment - 2 },
    cleansed: { clips: ["cleansed"], db: GAME_LEVEL.moment - 1 },
  },
};
