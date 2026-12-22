// A proposal beside direction A: the same cat, its near paw on a forearm that
// shows, so that it reads as a paw at phone size.
import { buildOf } from "./build";
import { MEASURES } from "./design-a";
import type { InkpurrDesign } from "./design";
import { inkpurrPieces, type Measures } from "./pieces";

const WITH_FOREARMS: Measures = { ...MEASURES, forearms: true };

export const INKPURR_PAW: InkpurrDesign = {
  name: "paw",
  build: buildOf(WITH_FOREARMS),
  pieces: () => inkpurrPieces(WITH_FOREARMS),
};
