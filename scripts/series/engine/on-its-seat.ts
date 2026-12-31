/** Where the seat, the feet and the tail of one who sits end, for
 *  engine/seat-rules.ts. */
import { drawLegs } from "./figure";
import { GROUND } from "./legs";
import type { SeatRows } from "./seat-rules";
import type { Placed } from "./stage";
import { RIG_TALL, type Studio } from "./studio";

const SOLID = 200;
/** The lowest row of the picture that something solid is in. */
function lowestRow(c: CanvasRenderingContext2D) {
  const { width, height } = c.canvas,
    { data } = c.getImageData(0, 0, width, height);
  for (let i = data.length - 1; i > 0; i -= 4)
    if (data[i] > SOLID) return Math.floor((i - 3) / 4 / width) + 1;
  return NaN;
}
/** Where they end on one who sits at `p`, posed as it was drawn last. */
export function seatRows(studio: Studio, p: Placed): SeatRows {
  const { c, canvas, figures } = studio,
    size = p.tall / RIG_TALL,
    row = (draw: () => void) => {
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, canvas.width, canvas.height);
      draw();
      c.restore();
      return (lowestRow(c) - p.y) / size - GROUND;
    };
  figures.drawOnly(["body"]);
  const seat = row(() => studio.drawCell(p));
  figures.drawAgain();
  return {
    seat,
    feet: row(() => drawLegs(studio, p, "all")),
    tail:
      p.tail && studio.tails
        ? row(() => studio.tails!.draw(studio, p, p.tail!))
        : undefined,
  };
}
