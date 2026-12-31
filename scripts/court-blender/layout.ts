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
} from "../../apps/client/src/court-frame";
import { COURT, coverWindows, windowOf, type ModelLayout } from "./windows";

/** Picture px to a game px each part is painted at (cut.py makes it smaller). */
const FINE = { court: 2, dress: 2, around: 1, cover: 4 } as const;

/** What render.py builds a court from. */
export function layoutOf(court: CourtId): ModelLayout {
  const { obstacles: cover, hazards } = ARENAS[court];
  const [left, right, top, bottom] = COURT;
  return {
    folder: court.replaceAll("-", "_"),
    cover,
    hazards,
    windows: {
      court: [left, right, top - (STANDS + COURT_BEYOND), bottom + COURT_APRON],
      dress: COURT,
      around: windowOf(MODELED_SURROUND_RECT),
      ...coverWindows(cover),
    },
  };
}

/** The parts to render, and how fine. */
export const partsOf = (court: CourtId) =>
  Object.keys(layoutOf(court).windows).map(
    (part) => [part, FINE[part.split("-")[0] as keyof typeof FINE]] as const,
  );
