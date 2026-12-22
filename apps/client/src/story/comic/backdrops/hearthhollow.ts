/**
 * Hearthhollow, the village at the foot of Candlewax Peaks (chapter 6;
 * painted by scenery/paint/hearthhollow*.ts). Its square comes three ways:
 * every hearth cold; the first hearth catching (panel 8), then lit; the
 * festival, with
 * every window and lantern alight, by night. Then its close places: the
 * soup kitchen, the woodpile by the first house, the Chestnut Grove above.
 * And its sky: up between the chimneys (panel 3), and north over the
 * plain, where a storm comes up with its two forks (panel 18).
 */
import type { Backdrop, ScenePiece } from "./backdrop";

const SKY = [{ picture: "hearthhollow-far" }] as const;
const DUSK = [{ picture: "hearthhollow-dusk" }] as const;

/** The festival by night: every window and lantern alight. */
const FESTIVAL: Backdrop = {
  layers: {
    far: [{ picture: "hearthhollow-night-far" }],
    mid: [
      { picture: "hearthhollow-night-mid" },
      { picture: "hearthhollow-lanterns" },
      { picture: "hearthhollow-lights", motion: "burn" },
    ],
  },
  ground: "painted",
  light: "dim",
};
/** One fork of lightning: up and down in 0.4 s, never a blink. */
const fork = (picture: string, at: number): ScenePiece => ({
  picture,
  at,
  until: at + 200,
  over: 200,
});

export const HEARTHHOLLOW_BACKDROPS = {
  hearthhollow: {
    layers: { far: SKY, mid: [{ picture: "hearthhollow-mid" }] },
    ground: "painted",
    light: "late",
  },
  "hearthhollow-first-hearth": {
    layers: {
      far: SKY,
      mid: [
        { picture: "hearthhollow-mid" },
        {
          picture: "hearthhollow-hearth",
          motion: "burn",
          at: 300,
          over: 900,
        },
      ],
    },
    ground: "painted",
    light: "late",
  },
  "hearthhollow-hearth-lit": {
    layers: {
      far: SKY,
      mid: [
        { picture: "hearthhollow-mid" },
        { picture: "hearthhollow-hearth", motion: "burn" },
      ],
    },
    ground: "painted",
    light: "late",
  },
  "hearthhollow-festival": FESTIVAL,
  // Over the roofs, to the north: the storm comes in from the right, then
  // its two forks strike.
  "hearthhollow-storm": {
    layers: {
      far: [
        { picture: "hearthhollow-night-far" },
        {
          picture: "hearthhollow-storm",
          at: 600,
          over: 1600,
          slide: { from: { x: 24, y: 0 }, at: 600, ms: 2600 },
        },
        fork("hearthhollow-fork-gold", 3600),
        fork("hearthhollow-fork-blue", 4100),
      ],
    },
    ground: "none",
    light: "dim",
  },
  "hearthhollow-chimneys": {
    layers: {
      far: [{ picture: "hearthhollow-sky-up" }],
      mid: [{ picture: "hearthhollow-sky-roofs" }],
    },
    ground: "painted",
    light: "late",
  },
  "hearthhollow-kitchen": {
    layers: {
      mid: [{ picture: "hearthhollow-kitchen" }],
      near: [
        { picture: "hearthhollow-teapot", anchor: "left" },
        { picture: "hearthhollow-steam", anchor: "left", motion: "breathe" },
      ],
    },
    ground: "painted",
  },
  "hearthhollow-woodpile": {
    layers: { far: DUSK, mid: [{ picture: "hearthhollow-woodpile" }] },
    ground: "painted",
    light: "late",
  },
  "hearthhollow-grove": {
    layers: { far: DUSK, mid: [{ picture: "hearthhollow-grove" }] },
    ground: "painted",
    light: "late",
  },
} satisfies Record<string, Backdrop>;
