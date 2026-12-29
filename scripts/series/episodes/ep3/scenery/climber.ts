/**
 * Voltkit seen through a stairwell's window: a dark shape before the landing's
 * lamp, two big ears and the box on its head. Its feet are below the sill.
 */
import { newCanvas } from "../../../engine/paint";
import { bump, clamp, ease } from "../../../engine/time";
import { createRoofActors, SHEET, type Actor } from "../cast/roof-actors";
import { facing } from "../roof/views";
import { CATCHES_BREATH, LANDINGS_AT, STAIR_STEPS } from "../plan/moments";
import { STAIR_WINDOW } from "./tower-art";

/** Draws it, and the flight behind it, on the `k`th landing: in cm about the
 *  middle of the window's foot, up is less. */
export type Climber = (
  c: CanvasRenderingContext2D,
  t: number,
  k: number,
) => void;

const SHAPE = "#24122c",
  FLIGHT = "rgba(122,66,44,.62)";
/** It is so many cm high from its feet to its own ears, and its feet are so
 *  far under the sill. */
const TALL = 150,
  UNDER = 54;
/** From one end of its way across the window to the other, and how much higher
 *  that is. */
const WAY = 132,
  CLIMBS = 34;
/** How far it sinks into each heavy step, and for how long. */
const SINKS = { deep: 6, long: 0.2 } as const;
/** The last landing has no next one: it takes as long as this. */
const LAST_TAKES = 0.5;

/** How far across the `k`th landing it is, 0 to 1. */
function acrossAt(t: number, k: number) {
  const from = LANDINGS_AT[k],
    until = LANDINGS_AT[k + 1] ?? from + LAST_TAKES,
    stops = CATCHES_BREATH.from > from && CATCHES_BREATH.until < until;
  if (!stops) return clamp((t - from) / (until - from), 0, 1);
  const rests = CATCHES_BREATH.until - CATCHES_BREATH.from,
    rested = clamp(t - CATCHES_BREATH.from, 0, rests);
  return clamp((t - from - rested) / (until - from - rests), 0, 1);
}

const VOLTKIT: Actor = {
  ...{ id: "voltkit", facing: "down", at: { x: 0, y: 0, up: 0 } },
  box: { onHead: true },
};
/** All of it in one color, and where its feet are on the sheet. */
async function paintShape() {
  const actors = await createRoofActors(["voltkit"]);
  actors.settle([VOLTKIT]);
  const lens = facing(0, 4),
    figure = actors.stand([VOLTKIT]).on(lens)[1].art as HTMLCanvasElement,
    { canvas, c } = newCanvas(figure.width, figure.height);
  c.drawImage(figure, 0, 0);
  c.globalCompositeOperation = "source-in";
  c.fillStyle = SHAPE;
  c.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

/** The stairs it is on: they go up the way it goes. */
function drawFlight(c: CanvasRenderingContext2D, way: 1 | -1) {
  const { wide, tall } = STAIR_WINDOW,
    slope = CLIMBS / WAY,
    treads = 7;
  c.save();
  c.scale(way, 1);
  c.fillStyle = FLIGHT;
  c.beginPath();
  c.moveTo(-wide, tall);
  for (let i = 0; i <= treads; i++) {
    const x = -wide / 2 + (i * wide) / treads,
      y = -8 - (x + wide / 2) * slope;
    c.lineTo(x, y + (slope * wide) / treads);
    c.lineTo(x, y);
  }
  c.lineTo(wide, tall);
  c.fill();
  c.strokeStyle = FLIGHT;
  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(-wide / 2, -58);
  c.lineTo(wide / 2, -58 - wide * slope);
  c.stroke();
  c.restore();
}

export async function paintClimber(): Promise<Climber> {
  const shape = await paintShape();
  return (c, t, k) => {
    // Stairs turn: to the left first, then to the right.
    const way = k % 2 ? 1 : -1,
      gone = acrossAt(t, k),
      { left, right } = STAIR_STEPS[k],
      weighs = (at: number) => bump(t, at - 0.03, at + SINKS.long - 0.03),
      onLeft = weighs(left),
      onRight = weighs(right),
      sinks = SINKS.deep * (onLeft + onRight),
      breath =
        ease(t, CATCHES_BREATH.from, CATCHES_BREATH.from + 0.1) *
        (1 - ease(t, CATCHES_BREATH.until - 0.08, CATCHES_BREATH.until + 0.04));
    drawFlight(c, way);
    const wall = c.getTransform();
    c.save();
    c.translate(
      way * (gone - 0.5) * WAY,
      UNDER - (gone - 0.5) * CLIMBS + sinks,
    );
    // It leans into the stairs, and rocks from foot to foot.
    c.rotate(((way * 5 + 4 * (onRight - onLeft)) * Math.PI) / 180);
    c.scale(1 + 0.03 * breath, 1 - 0.06 * breath);
    // (Seen from so far below it would be squat: it is slimmer by most of that.)
    c.scale((wall.d / wall.a) ** 0.7, 1);
    drawShape(c, shape);
    c.restore();
  };
}
/** Its feet at 0, 0. */
function drawShape(c: CanvasRenderingContext2D, shape: HTMLCanvasElement) {
  const k = TALL / SHEET.dense;
  c.drawImage(
    shape,
    ...([-(shape.width / 2) * k, -SHEET.foot * TALL] as const),
    ...([shape.width * k, shape.height * k] as const),
  );
}
