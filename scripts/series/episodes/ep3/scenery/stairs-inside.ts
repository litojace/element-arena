/** What is behind a landing's window once its light is on: plaster, a flight of
 *  stairs with its rail, a lamp. In cm about the middle of the window's foot. */
import { STAIR_WINDOW } from "./tower-art";

/** A stair is so high; the first is so far over the window's foot. */
export const UPSTAIRS = { rise: 5, deep: 34, foot: 0 } as const;
const PEN = "#2a1428";

/** The flight goes up to the right, or with `way` -1 to the left. */
export function drawStairsInside(c: CanvasRenderingContext2D, way: 1 | -1) {
  const { wide, tall } = STAIR_WINDOW,
    half = wide / 2;
  const wall = c.createLinearGradient(0, -tall, 0, 0);
  wall.addColorStop(0, "#e9a071");
  wall.addColorStop(0.55, "#b96a58");
  wall.addColorStop(1, "#7f4350");
  c.fillStyle = wall;
  c.fillRect(-wide, -tall * 1.2, wide * 2, tall * 1.4);
  // A band of darker paint, as stairwells have.
  c.save();
  c.scale(way, 1);
  const slope = UPSTAIRS.rise / UPSTAIRS.deep,
    line = (x: number, over: number) => -over - (x + half) * slope;
  c.fillStyle = "rgba(92, 44, 66, .55)";
  c.beginPath();
  c.moveTo(-half, line(-half, 96));
  c.lineTo(half, line(half, 96));
  c.lineTo(half, 20);
  c.lineTo(-half, 20);
  c.fill();
  c.strokeStyle = "rgba(255, 214, 160, .35)";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(-half, line(-half, 97));
  c.lineTo(half, line(half, 97));
  c.stroke();
  // The rail on its posts.
  const pole = (x: number, y: number, x2: number, y2: number, w: number) => {
    for (const [width, color] of [
      [w + 3, PEN],
      [w, "#6f8f9c"],
    ] as const) {
      c.lineWidth = width;
      c.strokeStyle = color;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x2, y2);
      c.stroke();
    }
  };
  for (let x = -half + 17; x < half; x += UPSTAIRS.deep)
    pole(x, line(x, 66), x, 20, 3.5);
  pole(-half - 6, line(-half - 6, 68), half + 6, line(half + 6, 68), 7);
  c.restore();
  drawLamp(c);
}
/** On the wall over the window's middle, and what it throws round it. */
function drawLamp(c: CanvasRenderingContext2D) {
  const { tall, wide } = STAIR_WINDOW,
    y = -tall + 6,
    g = c.createRadialGradient(0, y, 4, 0, y, wide * 0.8);
  g.addColorStop(0, "rgba(255, 240, 190, .95)");
  g.addColorStop(0.25, "rgba(255, 214, 140, .5)");
  g.addColorStop(1, "rgba(255, 190, 110, 0)");
  c.save();
  c.globalCompositeOperation = "screen";
  c.fillStyle = g;
  c.fillRect(-wide, -tall * 1.2, wide * 2, tall * 1.4);
  c.restore();
}
/** The pane before it all: a sheen, and the lamp's warmth on who goes by. */
export function drawPane(c: CanvasRenderingContext2D) {
  const { wide, tall } = STAIR_WINDOW,
    half = wide / 2;
  c.fillStyle = "rgba(255, 176, 96, .12)";
  c.fillRect(-wide, -tall * 1.2, wide * 2, tall * 1.4);
  c.fillStyle = "rgba(226, 220, 255, .1)";
  for (const [x, w] of [
    [-half + 26, 30],
    [-half + 70, 12],
  ]) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + w, 0);
    c.lineTo(x + w + 58, -tall);
    c.lineTo(x + 58, -tall);
    c.fill();
  }
}
