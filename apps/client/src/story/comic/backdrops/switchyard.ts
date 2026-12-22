/**
 * Coilworks' two yards in the rain (chapter 7, panels 6 and 8; painted by
 * scenery/paint/switchyard.ts): the Switchyard with Auralynx's transformer,
 * and the Magnet Yard's far gate.
 */
import type { Backdrop, ScenePiece } from "./backdrop";

const STORM: ScenePiece[] = [{ picture: "coilworks-sky" }];

export const SWITCHYARD_BACKDROPS = {
  switchyard: {
    layers: {
      far: STORM,
      mid: [{ picture: "switchyard" }],
      near: [{ picture: "coilworks-rain" }],
    },
    ground: "painted",
    light: "moon",
  },
  "magnet-yard": {
    layers: {
      far: STORM,
      mid: [{ picture: "magnet-yard" }],
      near: [
        { picture: "coilworks-rain" },
        { picture: "magnet-bucket", anchor: "left" },
      ],
    },
    ground: "painted",
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
