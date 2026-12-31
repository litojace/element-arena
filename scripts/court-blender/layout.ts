// A duel court's layout and its pictures' windows as numbers for Blender, read
// from the game itself: a model can't drift from what the game plays on. A
// raid arena's are in raid-layout.ts, a Spire zone's in spire-layout.ts.
import { ARENAS } from "../../packages/shared/src/index";
import type { CourtId } from "../../apps/client/src/arena-courts";
import {
  COURT_APRON,
  COURT_BEYOND,
  STANDS,
  MODELED_SURROUND_RECT,
  SHARP_SIDED,
} from "../../apps/client/src/court-frame";
import { POND_LIFE } from "../../apps/client/src/courts/lily-marsh-afloat";
import {
  COURT,
  coverWindows,
  sidesOf,
  windowOf,
  type ModelLayout,
} from "./windows";

/** What only one court's model reads, from the client's own tables. */
const OWN: Partial<Record<CourtId, Partial<ModelLayout>>> = {
  "tide-pools": { afloat: POND_LIFE },
};

/** What render.py builds a court from. */
export function layoutOf(court: CourtId): ModelLayout {
  const { obstacles: cover, hazards } = ARENAS[court];
  const [left, right, top, bottom] = COURT;
  const { windows: sideWindows, ...sides } = SHARP_SIDED.has(court)
    ? sidesOf()
    : { windows: {} };
  return {
    folder: court.replaceAll("-", "_"),
    cover,
    hazards,
    windows: {
      court: [left, right, top - (STANDS + COURT_BEYOND), bottom + COURT_APRON],
      dress: COURT,
      around: windowOf(MODELED_SURROUND_RECT),
      ...coverWindows(cover),
      ...sideWindows,
    },
    ...sides,
    ...OWN[court],
  };
}
