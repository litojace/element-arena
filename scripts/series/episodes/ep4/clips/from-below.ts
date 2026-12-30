/** Shots 52 and 54: from under the ice, what waits there. */
import { ease, mix } from "../../../engine/time";
import { paintItsEye, paintWindow } from "../shots/from-below";
import { paintedShotOf, type PaintedClip } from "./clip";

/** The window alone; the arms from every side; they stop; the eye. */
const THEY_ALL_SLEEP: PaintedClip = {
  shot: paintedShotOf("52"),
  paints(t, { c }) {
    paintWindow(c, {
      ...{ t, arms: ease(t, 0.8, 2.6), eye: ease(t, 3.2, 3.5) },
    });
  },
};
/** It has seen it, and it wasn't the one. */
const IT_SAW: PaintedClip = {
  shot: paintedShotOf("54"),
  paints: (t, { c }) => paintItsEye(c, mix(1, 1.45, ease(t, 0.2, 0.34))),
};

export const FROM_BELOW_CLIPS: readonly PaintedClip[] = [
  THEY_ALL_SLEEP,
  IT_SAW,
];
