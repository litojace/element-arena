/** Over the empty roof: its open floor in units, and what stands on it. */
import { lands, type Lens, type Place } from "../../ep2/kitchen/lens";
import { lying } from "../../ep2/kitchen/surfaces";
import { AIR_CONDITIONERS, HOUSE, OPEN_FLOOR, STAIRS, TANK } from "../roof-map";

const OPEN = "#7dffb0",
  TAKEN = "#ff5a5a",
  POLE = "#fff3b0";
/** Poles as high as a champion, at x / y. */
const POLES = [-6, -3, 0, 3, 6, 9] as const,
  POLE_ROWS = [-1.5, 0.5, 2.5] as const;

export function drawMarks(c: CanvasRenderingContext2D, lens: Lens) {
  const line = (points: readonly Place[], color: string, wide: number) => {
    c.beginPath();
    for (const p of points) {
      const { x, y } = lands(lens, p);
      c.lineTo(x, y);
    }
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.stroke();
  };
  const box = (
    it: { x0: number; x1: number; back: number; front: number },
    color: string,
    share: number,
  ) => {
    const corners = lying([it.x0, it.x1], [it.back, it.front], 0);
    line([...corners, corners[0], corners[1]], color, 5);
    c.save();
    c.globalAlpha = share;
    c.fillStyle = color;
    c.fill();
    c.restore();
  };
  box(OPEN_FLOOR, OPEN, 0.1);
  for (let y = Math.ceil(OPEN_FLOOR.back); y <= OPEN_FLOOR.front; y++)
    line(
      [OPEN_FLOOR.x0, OPEN_FLOOR.x1].map((x) => ({ x, y, up: 0 })),
      "rgba(125,255,176,.45)",
      2,
    );
  const tank = {
    ...{ x0: TANK.x - TANK.radius, x1: TANK.x + TANK.radius },
    ...{ back: TANK.y - TANK.radius, front: TANK.y + TANK.radius },
  };
  for (const it of [STAIRS, HOUSE, tank, ...Object.values(AIR_CONDITIONERS)])
    box(it, TAKEN, 0.35);
  c.font = "600 26px Archivo";
  c.textAlign = "center";
  c.fillStyle = POLE;
  for (const y of POLE_ROWS)
    for (const x of POLES) {
      const foot = { x, y, up: 0 };
      line([foot, { ...foot, up: 1 }], POLE, 6);
      const top = lands(lens, { ...foot, up: 1.06 });
      c.fillText(`${x} / ${y}`, top.x, top.y);
    }
}
