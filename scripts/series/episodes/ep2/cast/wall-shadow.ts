/** The huge shadow somebody throws on the back wall from beside a small lamp
 *  (kitchen-map.ts, `shadowOnWall`). */
import { newCanvas } from "../../../engine/paint";
import type { Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { facingUs } from "../kitchen/surfaces";
import { CABINETS, WALL_Y } from "../kitchen-map";

export interface ThrownShadow {
  /** The middle of its foot along the wall, and how many times as big as its
   *  owner it is. */
  x: number;
  times: number;
  /** How high the lamp is: what is at that height stays there. */
  lampUp: number;
}
interface Sheet {
  wide: number;
  high: number;
  foot: number;
  dense: number;
}
/** Night violet, so that it is a shadow and not a hole. */
const COLOR = "#2a1430",
  THICK = 0.74;
/** Its edge is soft, in the sheet's own heights; and it is painted small. */
const SOFT = 0.008,
  SMALLER = 0.5;
/** Just before the cupboards: it lies on them as on the wall. */
const AT_Y = WALL_Y + CABINETS.deep + 0.08;

export function createWallShadow({ wide, high, foot, dense }: Sheet) {
  const size = { w: wide * dense * SMALLER, h: high * dense * SMALLER },
    { canvas, c } = newCanvas(size.w, size.h);
  return (
    owner: readonly HTMLCanvasElement[],
    at: Place,
    { x, times, lampUp }: ThrownShadow,
  ): InRoom => {
    const thrown = (up: number) => lampUp + (up - lampUp) * times,
      top = thrown(at.up + foot),
      floor = thrown(at.up + foot - high);
    c.globalCompositeOperation = "source-over";
    c.clearRect(0, 0, size.w, size.h);
    c.filter = `blur(${SOFT * dense * SMALLER}px)`;
    for (const it of owner) c.drawImage(it, 0, 0, size.w, size.h);
    c.filter = "none";
    c.globalCompositeOperation = "source-in";
    c.fillStyle = COLOR;
    c.globalAlpha = THICK;
    c.fillRect(0, 0, size.w, size.h);
    c.globalAlpha = 1;
    // (Nothing of it goes under the floor.)
    const seen = (size.h * top) / (top - floor);
    if (seen < size.h) c.clearRect(0, seen, size.w, size.h);
    const half = (wide / 2) * times;
    return {
      ...{ at: { x, y: AT_Y, up: 0 }, shadow: [0, 0], lights: [] },
      surfaces: () => [
        {
          ...{ art: canvas, moves: true },
          corners: facingUs([x - half, x + half], AT_Y, [floor, top]),
        },
      ],
    };
  };
}
