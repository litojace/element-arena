/**
 * A leg over its own body, which goes over into it at the hip. Behind, the two
 * are one outline: the rump's line ends where the leg's begins, and neither
 * goes on inside the other (the owner, 29 Dec: lines that stick together).
 *
 * From the side its line has two halves here, cut along the middle of the leg.
 * In a run that middle turns fast, and a cut end shows: a shot that asks for
 * soft legs (episode.ts) has them drawn by soft-leg.ts.
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import { BODY_ART_IN_RIG } from "../engine/studio";
import { drawBut, drawWithin, type Draw } from "../engine/within";
import { footShape } from "./foot";
import { LIMB_FURS } from "./furs";
import { DOWN, heelBegins, toesBegin } from "./heel";
import {
  between,
  builtOf,
  drawBentLeg,
  drawItsFur,
  drawItsLine,
  drawStillBody,
  HALVES,
  swellsOf,
  type Leg,
} from "./leg";
import { drawLineRound, type Swells } from "./one-line";

type Built = ReturnType<typeof builtOf>;
/** Its line alone, from the side: out of its own body it comes from nothing in
 *  front; the one behind is whole, up to where `drawGrownLeg` ends it. */
function drawBothHalves(c: CanvasRenderingContext2D, leg: Leg, ahead: number) {
  const built = builtOf(leg),
    { from, unit, way, shapes } = built,
    half = (side: 1 | -1, swells?: Swells) => {
      c.save();
      c.clip(halfOf(built, side * ahead));
      drawLineRound(c, shapes, LIMB_FURS[leg.who].leg.ink, swells);
      c.restore();
    };
  c.save();
  c.translate(from.x, from.y);
  c.scale(unit, unit);
  half(1, swellsOf(way, leg));
  half(-1);
  c.restore();
}
/** Everything on one side of the middle of a leg: 1 to the picture's right of
 *  one that hangs; and so far `over` that middle. */
function halfOf(built: Built, side: number, over = 0) {
  const { ankle } = built,
    long = Math.hypot(ankle.x, ankle.y) || 1,
    down = { x: ankle.x / long, y: ankle.y / long },
    path = new Path2D(),
    half = new Path2D();
  half.rect(-over, -WIDE, WIDE, WIDE * 2);
  path.addPath(
    half,
    new DOMMatrix([down.y * side, -down.x * side, down.x, down.y, 0, 0]),
  );
  return path;
}
/** So far a mask goes over that middle: along its own soft edge a hair of the
 *  other half's line would stay. */
const SEAM = 0.6;
/** Further than any leg goes. */
const WIDE = 200;
/** Behind the middle of its leg, from the hip down to its heel, but for its
 *  toes. */
function drawBehindIt(c: CanvasRenderingContext2D, leg: Leg) {
  const built = builtOf(leg),
    { from, unit, ankle, foot } = built,
    ends = between(c, leg.out ?? DOWN, ...heelBegins(ankle, leg.out));
  ends.addColorStop(0, `rgba(0,0,0,${leg.melts ?? 1})`);
  ends.addColorStop(1, "#0000");
  c.save();
  c.translate(from.x, from.y);
  c.scale(unit, unit);
  c.fillStyle = ends;
  c.fill(halfOf(built, -(leg.ahead ?? 0), SEAM));
  if (foot && foot.toes) {
    const { way, span } = toesBegin(ankle, foot.turn, foot.toes),
      keeps = between(c, way, ...span);
    keeps.addColorStop(0, "#0000");
    keeps.addColorStop(1, "#000");
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = keeps;
    c.fill(footShape(foot, -TOES_LINE));
    // (On its instep that side of its ankle is on the floor, not in its body.)
    if (leg.instep) {
      const instep = new Path2D(),
        around = HALVES[2] + TOES_LINE;
      instep.arc(
        ...([ankle.x, ankle.y, around] as const),
        ...([foot.turn + Math.PI, foot.turn + 2 * Math.PI] as const),
      );
      c.fillStyle = "#000";
      c.fill(instep);
    }
  }
  c.restore();
}
/** Round a foot, so far its line goes out. */
const TOES_LINE = 2;
/** Its body a line's width ahead and up: what is in both is inside the line
 *  round its rump. */
export const aheadOfItsRump =
  (drawsTorso: Draw, { size, ahead = 0 }: Leg): Draw =>
  (c) => {
    const line = CHAMPION_OUTLINE * 1.5 * size * BODY_ART_IN_RIG;
    c.translate(line * ahead, -line / 2);
    drawsTorso(c);
  };
export function drawGrownLeg(
  c: CanvasRenderingContext2D,
  leg: Leg,
  drawsTorso: Draw,
) {
  // (A sole toward us has its line all round: it grows out of nothing.)
  if (leg.toes === "up") return drawBentLeg(c, leg);
  const { ahead } = leg,
    drawLine = () =>
      ahead
        ? drawBut(
            c,
            (on) => drawBothHalves(on, leg, ahead),
            drawsTorso,
            (on) => drawBehindIt(on, leg),
          )
        : drawItsLine(c, leg);
  drawLine();
  drawItsFur(c, leg);
  drawWithin(
    c,
    drawsTorso,
    (on) => drawItsFur(on, leg),
    (on) => drawStillBody(on, leg),
    ...(ahead ? [aheadOfItsRump(drawsTorso, leg)] : []),
  );
  drawLine();
}
