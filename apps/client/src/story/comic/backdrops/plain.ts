/** Backdrops that are no place, for any chapter: colour in the comic's element. */
import type { Backdrop } from "./backdrop";

export const PLAIN_BACKDROPS = {
  /** A ray burst for a big moment, clods of dirt flying past in front. */
  burst: { layers: { near: [{ picture: "burst-near" }] }, ground: "strip" },
  /** Rays from the middle, where two meet (the finale's DO!). */
  meet: { layers: {}, ground: "strip" },
  /** A plain halftone close-up. */
  close: { layers: {}, ground: "none" },
  /** Black, for a voice in the dark: its caption is cream. */
  black: { layers: {}, ground: "none" },
  /** The court a fight is on: its own picture is laid in (briefing/scene.ts). */
  court: {
    layers: {},
    ground: "painted",
    floor: { eye: 58, wall: 40 },
  },
} satisfies Record<string, Backdrop>;
