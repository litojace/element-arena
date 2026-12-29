/**
 * Live Wire, out of Coilemur's tail and hooked to a back: pulled taut, blue,
 * and shining by itself. One line in the air, between two spots at one depth.
 */
import { newCanvas } from "../../../engine/paint";
import type { Place } from "../../ep2/kitchen/lens";
import { CM } from "../../ep2/kitchen/surfaces";
import { upright, type Thing } from "../roof/placed-art";

const DENSE = 9;
/** Round it, for its glow, in cm. */
const ROOM = 16;
const BLUE = "#39c6ff",
  PALE = "#e8fbff",
  INK = "#123a6e";
/** Its strokes from the outside in: how wide, in cm, and how strong. */
const GLOW = [
  [13, 0.1],
  [8, 0.16],
  [4.6, 0.32],
] as const;
/** A fine tremble runs along it. */
const TREMBLE = { high: 0.35, long: 14 } as const;

export function liveWire(from: Place, to: Place, layer = 0, t = 0): Thing {
  const long = Math.hypot(to.x - from.x, to.up - from.up) * CM,
    w = long + 2 * ROOM,
    h = 2 * ROOM,
    { canvas, c } = newCanvas(w * DENSE, h * DENSE);
  c.scale(DENSE, DENSE);
  c.translate(ROOM, ROOM);
  c.lineCap = c.lineJoin = "round";
  const line = new Path2D();
  for (let x = 0; x <= long; x += 1.5) {
    // (Its two ends are held.)
    const held = Math.min(1, x / 12, (long - x) / 12);
    line.lineTo(
      x,
      Math.sin((x / TREMBLE.long) * Math.PI * 2 + t * 40) * TREMBLE.high * held,
    );
  }
  const stroke = (color: string, wide: number, alpha = 1) => {
    c.globalAlpha = alpha;
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.stroke(line);
  };
  for (const [wide, alpha] of GLOW) stroke(BLUE, wide, alpha);
  stroke(INK, 3.6);
  stroke(BLUE, 2.4);
  stroke(PALE, 0.9);
  // A hook at the far end, round what it holds.
  c.globalAlpha = 1;
  const hook = new Path2D("M-1 0C5 -6 9 -1 6 3.4C4 6 0.5 5 0.6 2.4");
  c.translate(long, 0);
  for (const [color, wide] of [
    [INK, 4.2],
    [BLUE, 2.8],
    [PALE, 1],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.stroke(hook);
  }
  const turn = (Math.atan2(from.up - to.up, to.x - from.x) * 180) / Math.PI;
  return (lens) => [
    upright(
      lens,
      { canvas, x: -ROOM, y: -ROOM, w, h },
      { at: from, turn, layer, own: 1, moves: true },
    ),
  ];
}
/** What the wire throws on whoever is near its middle. */
export const wireLight = (from: Place, to: Place) =>
  ({
    at: {
      x: (from.x + to.x) / 2,
      y: from.y + 0.3,
      up: (from.up + to.up) / 2,
    },
    color: [0.1, 0.42, 0.7],
    reach: 0.55,
    power: 1,
  }) as const;
