/**
 * Hearthhollow, the village at the foot of Candlewax Peaks (chapter 6;
 * painted by scenery/paint/hearthhollow*.ts). Its square comes three ways:
 * every hearth cold; the first hearth lit (panel 8); the festival, with
 * every window and lantern alight, by night. Then its close places: the
 * soup kitchen, the woodpile by the first house, the Chestnut Grove above.
 * And its sky: up between the chimneys (panel 3), and the festival with a
 * storm on the northern horizon (panel 18), then each of its two forks.
 */
import type { Backdrop } from "./backdrop";

const SKY = [{ picture: "hearthhollow-far" }] as const;
const DUSK = [{ picture: "hearthhollow-dusk" }] as const;

/** The festival by night, under whatever else stands in its sky. */
const festival = (...sky: string[]): Backdrop => ({
  layers: {
    far: ["hearthhollow-night-far", ...sky].map((picture) => ({ picture })),
    mid: [
      { picture: "hearthhollow-night-mid" },
      { picture: "hearthhollow-lanterns" },
      { picture: "hearthhollow-lights", motion: "breathe" },
    ],
  },
  ground: "painted",
  light: "dim",
});
/** The storm to its north, and one of its forks when it strikes. */
const storm = (...fork: string[]) => festival("hearthhollow-storm", ...fork);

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
        { picture: "hearthhollow-hearth", motion: "breathe" },
      ],
    },
    ground: "painted",
    light: "late",
  },
  "hearthhollow-festival": festival(),
  "hearthhollow-storm": storm(),
  "hearthhollow-storm-gold": storm("hearthhollow-fork-gold"),
  "hearthhollow-storm-blue": storm("hearthhollow-fork-blue"),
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
