// A court's layout and its pictures' windows as numbers for Blender, read
// from the game itself: a model can't drift from what the game plays on.
import { ARENAS } from "../../packages/shared/src/index";
import type { CourtId } from "../../apps/client/src/arena-courts";
import {
  BLOCK_PAD,
  COURT_APRON,
  COURT_BEYOND,
  STANDS,
  MODELED_SURROUND_RECT,
} from "../../apps/client/src/court-frame";

/** x0, x1, y0, y1 in the game's px. */
type Window = [number, number, number, number];

const WIDTH = 1600,
  HEIGHT = 900;
/** Picture px to a game px each part is painted at (cut.py makes it smaller). */
const FINE = { court: 2, dress: 2, around: 1, cover: 4 } as const;

/** What render.py builds a court from. */
export function layoutOf(court: CourtId) {
  const { obstacles: cover, hazards } = ARENAS[court];
  const r = MODELED_SURROUND_RECT;
  const windows: Record<string, Window> = {
    court: [0, WIDTH, -(STANDS + COURT_BEYOND), HEIGHT + COURT_APRON],
    dress: [0, WIDTH, 0, HEIGHT],
    around: [r.x, r.x + r.w, r.y, r.y + r.h],
  };
  cover.forEach(({ x, y, w, h }, i) => {
    windows[`cover-${i}`] = [
      x - BLOCK_PAD,
      x + w + BLOCK_PAD,
      y - BLOCK_PAD,
      y + h + BLOCK_PAD,
    ];
  });
  return { folder: court.replaceAll("-", "_"), cover, hazards, windows };
}

/** The parts to render, and how fine. */
export const partsOf = (court: CourtId) =>
  Object.keys(layoutOf(court).windows).map(
    (part) => [part, FINE[part.split("-")[0] as keyof typeof FINE]] as const,
  );
