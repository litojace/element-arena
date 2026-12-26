/**
 * Where "GOAL!" stands on the screen: at the goal the ball went into, on
 * the pitch's side of its mouth, and always whole. The Plaza draws it on
 * the canvas and the HUD is DOM laid over that, so at the goal's own height
 * the name card or the coins could cut it. It is held to the part of the
 * screen free of HUD, as near the goal as that allows; with the goal off
 * the screen, that is the edge on its side. It steps aside for whoever
 * stands there (the keeper always does), if it needn't go far.
 *
 * Worked out once, when the goal is scored, from the boxes the name tags
 * already use (plaza-hud-cover.ts), and kept in screen pixels while it
 * shows: nothing is measured per frame, and the camera can't carry it
 * under the HUD.
 */
import { COVER_MARGIN, underCover, type CoverRect } from "./plaza-hud-cover";
import { PLAZA_SPRITE_PX } from "./plaza-cosmetics";
import { screenBox, type PlazaView } from "./plaza-hud-fade";

/** The words' size in world px, round the point they are drawn at (centred
 *  on x, standing on y), their outline and their rise included. */
export interface SignSize {
  half: number;
  up: number;
  down: number;
}
/** Big words over the Plaza: their size, the ink round them, and how far
 *  they rise while they show, in world px. */
export const SIGN = { font: 72, ink: 7, rise: 50 } as const;
/** Who scored, under them, when it was a person: the size, the ink, how far
 *  its baseline is below theirs, and the widest it may be before it shrinks. */
const BY = { font: 32, ink: 5, under: 40, width: 240 } as const;
/** You watch the match from this far outside the pitch (px): news of a goal
 *  reaches everyone in the Plaza, and only those here see the sign. */
export const WATCHING = 200;
/** Its baseline's height over the goal mouth's middle, in world px. */
const SIGN_OVER = 50;
/** Room between the sign and the screen's edge where no HUD tells it. */
const EDGE = 14;
/** HUD boxes whose tops are this near the highest one's are its top row. */
const ROW = 24;
/** Room kept between the sign and a HUD box. */
const GAP = COVER_MARGIN + 2;
/** How much farther from the goal the sign may stand to hide nobody (screen
 *  px): a little over its own width, so it is still on that goal's side. */
const ASIDE = 180;

/** Where somebody standing at (x, y) in the world is on the screen, their
 *  name included. */
export const figureBox = (
  view: PlazaView,
  { x, y }: { x: number; y: number },
): CoverRect => screenBox(view, x - 30, y - PLAZA_SPRITE_PX - 18, x + 30, y);

/** Sets the scorer's font, shrunk to fit; returns the name's measure. */
function byFont(g: CanvasRenderingContext2D, by: string, display: string) {
  g.font = `400 ${BY.font}px ${display}`;
  const wide = g.measureText(by).width;
  if (wide > BY.width)
    g.font = `400 ${(BY.font * BY.width) / wide}px ${display}`;
  return g.measureText(by);
}
/** Who scored, under words standing at (x, y): the caller's alpha holds. */
export function drawSignBy(
  g: CanvasRenderingContext2D,
  by: string,
  x: number,
  y: number,
  display: string,
) {
  byFont(g, by, display);
  g.lineWidth = BY.ink;
  g.fillStyle = "#fff8e6";
  g.strokeText(by, x, y + BY.under);
  g.fillText(by, x, y + BY.under);
}

/** The words' size from the canvas's own measure, in the Plaza's display
 *  font (canvas-fonts.ts), with the line under them if there is one. */
export function signSize(
  g: CanvasRenderingContext2D,
  text: string,
  display: string,
  by?: string,
): SignSize {
  g.save();
  g.font = `400 ${SIGN.font}px ${display}`;
  g.textAlign = "center";
  const m = g.measureText(text),
    ink = SIGN.ink / 2,
    who = by ? byFont(g, by, display) : undefined;
  g.restore();
  return {
    half: Math.max(m.width, who?.width ?? 0) / 2 + ink,
    up: m.actualBoundingBoxAscent + ink + SIGN.rise,
    down: who
      ? BY.under + who.actualBoundingBoxDescent + BY.ink / 2
      : m.actualBoundingBoxDescent + ink,
  };
}

/** A point of the screen, in the world as the camera stands now. */
export const underScreen = (
  { cam, Z, NW, NH }: Omit<PlazaView, "covers">,
  at: { x: number; y: number },
) => ({ x: (at.x - NW / 2) / Z + cam.x, y: (at.y - NH / 2) / Z + cam.y });

/** The screen the sign may use: inside the HUD's own margins (so clear of
 *  a notch) and under its top row. */
function room({ NW, NH, covers }: PlazaView): CoverRect {
  const all = { x0: EDGE, y0: EDGE, x1: NW - EDGE, y1: NH - EDGE };
  if (!covers.length) return all;
  const top = Math.min(...covers.map((c) => c.y0)),
    row = covers.filter((c) => c.y0 < top + ROW);
  return {
    x0: Math.max(all.x0, Math.min(...covers.map((c) => c.x0))),
    x1: Math.min(all.x1, Math.max(...covers.map((c) => c.x1))),
    y0: Math.max(all.y0, ...row.map((c) => c.y1 + GAP)),
    y1: all.y1,
  };
}

/**
 * The point on the screen to draw the sign at (centred on x, standing on
 * y, before its rise), for a goal at `mouth` in the world. `inward`: 1
 * when the pitch lies to the right of it, -1 to the left. `figures`: who is
 * there (figureBox).
 */
export function goalSignAt(
  view: PlazaView,
  mouth: { x: number; y: number },
  inward: 1 | -1,
  size: SignSize,
  figures: readonly CoverRect[] = [],
) {
  const x = mouth.x + inward * size.half,
    y = mouth.y - SIGN_OVER,
    want = screenBox(
      view,
      x - size.half,
      y - size.up,
      x + size.half,
      y + size.down,
    ),
    w = want.x1 - want.x0,
    h = want.y1 - want.y0,
    free = room(view),
    // As near as it comes with nothing in the way, then beside each box.
    holdX = (v: number) => Math.max(free.x0, Math.min(free.x1 - w, v)),
    holdY = (v: number) => Math.max(free.y0, Math.min(free.y1 - h, v)),
    near = { x: holdX(want.x0), y: holdY(want.y0) },
    xs = [near.x],
    ys = [near.y];
  for (const c of [...view.covers, ...figures]) {
    xs.push(holdX(c.x0 - GAP - w), holdX(c.x1 + GAP));
    ys.push(holdY(c.y0 - GAP - h), holdY(c.y1 + GAP));
  }
  // The nearest spot clear of the HUD, and the nearest that hides nobody.
  let best = near,
    least = Infinity,
    open = near,
    openFar = Infinity;
  for (const x0 of xs)
    for (const y0 of ys) {
      const far = Math.hypot(x0 - want.x0, y0 - want.y0);
      if (far >= least && far >= openFar) continue;
      const box = { x0, y0, x1: x0 + w, y1: y0 + h };
      if (underCover(box, view.covers)) continue;
      if (far < least) {
        least = far;
        best = { x: x0, y: y0 };
      }
      if (far < openFar && !underCover(box, figures)) {
        openFar = far;
        open = { x: x0, y: y0 };
      }
    }
  if (openFar <= least + ASIDE) best = open;
  return { x: best.x + w / 2, y: best.y + size.up * view.Z };
}
