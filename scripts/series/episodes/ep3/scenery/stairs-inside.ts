/** What is behind a landing's window once its light is on: plaster, a flight of
 *  stairs with its rail, a lamp. In cm about the middle of the window's foot. */
import { STAIR_WINDOW } from "./tower-art";

/** A stair is so high and so deep. */
export const STAIR = { rise: 12, deep: 34 } as const;
/** Over the window's foot in its middle: the darker paint's edge, the rail. */
const PAINT_UP = 84,
  RAIL_UP = 46;
const PEN = "#2a1428";

/** The flight goes up to the right, or with `way` -1 to the left; it `lands`
 *  in the window's middle, or goes on. */
export function drawStairsInside(
  c: CanvasRenderingContext2D,
  { way, lands }: { way: 1 | -1; lands: boolean },
) {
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
  const slope = STAIR.rise / STAIR.deep,
    line = (x: number, over: number) =>
      -over - (lands ? Math.min(0, x) : x) * slope,
    /** Along the flight, and level where it lands. */
    along = (over: number, past = 0) =>
      [-half - past, 0, half + past].map((x) => [x, line(x, over)] as const);
  c.fillStyle = "rgba(92, 44, 66, .55)";
  c.beginPath();
  for (const at of along(PAINT_UP)) c.lineTo(...at);
  c.lineTo(half, 20);
  c.lineTo(-half, 20);
  c.fill();
  c.strokeStyle = "rgba(255, 214, 160, .35)";
  c.lineWidth = 2;
  c.beginPath();
  for (const at of along(PAINT_UP + 1)) c.lineTo(...at);
  c.stroke();
  // The rail on its posts.
  const pole = (points: readonly (readonly [number, number])[], w: number) => {
    for (const [width, color] of [
      [w + 3, PEN],
      [w, "#6f8f9c"],
    ] as const) {
      c.lineWidth = width;
      c.strokeStyle = color;
      c.beginPath();
      for (const at of points) c.lineTo(...at);
      c.stroke();
    }
  };
  for (let x = -half + 17; x < half; x += STAIR.deep)
    pole(
      [
        [x, line(x, RAIL_UP - 2)],
        [x, 20],
      ],
      3.5,
    );
  pole(along(RAIL_UP, 6), 7);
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
