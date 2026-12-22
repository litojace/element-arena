/**
 * The Sky Terrace (chapter 6; painted by scenery/paint/sky-terrace.ts):
 * at dusk with its three braziers cold (panels 11 and 12), by night with
 * all three burning (13 and 14), and its edge, the village far below (15
 * and 16). The pier close by the eye is a prop, `sky-terrace-pier`.
 */
import type { Backdrop } from "./backdrop";

const NIGHT = [{ picture: "sky-terrace-night-far" }] as const;

export const SKY_TERRACE_BACKDROPS = {
  "sky-terrace": {
    layers: {
      far: [{ picture: "sky-terrace-far" }],
      mid: [{ picture: "sky-terrace-mid" }],
    },
    ground: "painted",
    light: "late",
  },
  "sky-terrace-alight": {
    layers: {
      far: NIGHT,
      mid: [
        { picture: "sky-terrace-night" },
        { picture: "sky-terrace-fires" },
        { picture: "sky-terrace-glow", motion: "breathe" },
      ],
    },
    ground: "painted",
    light: "dim",
  },
  "sky-terrace-edge": {
    layers: { far: NIGHT, mid: [{ picture: "sky-terrace-edge" }] },
    ground: "painted",
    light: "dim",
  },
} satisfies Record<string, Backdrop>;
