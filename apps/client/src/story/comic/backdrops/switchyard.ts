/**
 * Coilworks' two yards in the rain (chapter 7, panels 6 and 8; painted by
 * scenery/paint/switchyard.ts, magnet-yard*.ts, yard-gate.ts): the Switchyard
 * with Auralynx's transformer, the Magnet Yard by night and on an evening
 * long ago, and what lies past its far gate.
 *
 * Where the cast stands, in percent of the panel's height from its foot
 * (`spot.bottom`). The eye line is at 44 in every picture. A champion is
 * 34 tall with its feet at 14, and (44 - feet) x 1.13 tall at any depth.
 * - switchyard: open from 0 to 24. The transformer's foot is at 27 (its lid, to
 *   stand on, at 57), the levers' at 25, the capacitors' at 30.
 * - magnet yard, both hours: open from 0 to 19. The wagons' wheels are at 20,
 *   the lamp's foot at 24, the magnets' at 25, the fence's at 30.
 * - yard gate: open from 0 to 15. The magnets' feet are at 17, the lever's at
 *   28, the stair's at 31.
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
    // It stands in the picture, at 42 across: to the right of Superpup, the
    // only one whose shade isn't painted (chapter-7-yard.ts).
    sun: "right",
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
