/**
 * Coilworks' two yards in the rain (chapter 7, panels 6 and 8; painted by
 * scenery/paint/switchyard.ts, magnet-yard*.ts, yard-gate.ts): the Switchyard
 * with Auralynx's transformer, the Magnet Yard by night and on an evening
 * long ago, and what lies past its far gate.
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
  /** The yard on an evening before the storm, the sun still up. */
  "magnet-yard-evening": {
    layers: {
      far: [{ picture: "coilworks-evening" }],
      mid: [{ picture: "magnet-yard-evening" }],
    },
    ground: "painted",
    light: "late",
    sun: "left",
  },
  /** The same evening later on: first stars, a lamp lit. */
  "magnet-yard-dusk": {
    layers: {
      far: [{ picture: "coilworks-dusk" }],
      mid: [{ picture: "magnet-yard-dusk" }],
    },
    ground: "painted",
    light: "dusk",
  },
  /** Past the far gate: the Ring's great stair, dark, and the last lever. */
  "yard-gate": {
    layers: {
      far: [{ picture: "coilworks-far" }],
      mid: [{ picture: "yard-gate" }],
      near: [{ picture: "coilworks-rain" }],
    },
    ground: "painted",
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
