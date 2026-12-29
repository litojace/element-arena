/**
 * Whatever stands in water goes INTO it (HANDOVER.md, "Water"): its foot is
 * not seen, it ends at the waterline in a dark wet band with a ragged edge,
 * and the rings that go out from it pass behind it and before it.
 */
import {
  css,
  hex,
  valueNoise,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";

/** A round pole in the water: its middle at the waterline, and its width. */
export interface Standing {
  x: number;
  y: number;
  wide: number;
}
/** How flat a circle on the water looks from up here. */
const LYING = 0.2;
const WET = hex("#1c1413"),
  LIGHT = "255,236,205";

/** Where the water comes to on its near side: round it, and never still. */
const lineAt = ({ x, y, wide }: Standing, at: number) => {
  const out = Math.min(1, Math.abs(at - x) / (wide / 2));
  return (
    y +
    (wide / 2) * LYING * Math.sqrt(1 - out * out) +
    (valueNoise(at / 2.2, y, 9) - 0.5) * 1.7
  );
};
/** Nothing painted from here on is seen under the water. */
export function trimAtWater(
  c: CanvasRenderingContext2D,
  it: Standing,
  top: number,
) {
  const from = it.x - it.wide / 2 - 3,
    to = it.x + it.wide / 2 + 3;
  c.beginPath();
  c.moveTo(from, top);
  for (let at = from; at <= to; at += 0.5) c.lineTo(at, lineAt(it, at));
  c.lineTo(to, top);
  c.closePath();
  c.clip();
}
/** The wood it has drunk itself dark in, higher here and lower there. */
export function paintWetBand(c: CanvasRenderingContext2D, it: Standing) {
  const { x, wide } = it;
  for (let at = x - wide / 2; at < x + wide / 2; at += 0.5) {
    const foot = lineAt(it, at),
      high = 7 + valueNoise(at / 3.1, it.y, 4) * 8;
    const g = c.createLinearGradient(0, foot - high, 0, foot);
    g.addColorStop(0, css(WET, 0));
    g.addColorStop(0.35, css(WET, 0.46));
    g.addColorStop(1, css(WET, 0.74));
    c.fillStyle = g;
    c.fillRect(at, foot - high, 0.55, high);
  }
}

const RINGS = 3,
  /** One goes out for so long, in seconds, and so far, in widths of the pole. */
  LASTS = 3.4,
  GOES = 1.7,
  PIECES = 60;
/** The rings round it at `t`: their far half before it is drawn, their near
 *  half after it. Broken, soft, and gone before they are a neat oval. */
export function drawRings(
  c: CanvasRenderingContext2D,
  t: number,
  { x, y, wide }: Standing,
  half: "far" | "near",
) {
  const from = half === "far" ? Math.PI : 0;
  c.save();
  for (let ring = 0; ring < RINGS; ring++) {
    const k = (t / LASTS + ring / RINGS) % 1,
      out = wide * (0.56 + GOES * k),
      strong =
        0.55 * Math.sin(Math.PI * Math.min(1, k * 1.15 + 0.12)) * (1 - k);
    if (strong <= 0) continue;
    for (let i = 0; i < PIECES; i++) {
      const a = from + (i / PIECES) * Math.PI,
        there = valueNoise(Math.cos(a) * 3.3 + ring * 7 + x, a * 1.4 + k, 21),
        seen = Math.max(0, there * 1.7 - 0.55);
      if (seen <= 0.02) continue;
      c.strokeStyle = `rgba(${LIGHT},${Math.min(1, seen) * strong})`;
      c.lineWidth = 0.5 + 0.9 * seen;
      c.beginPath();
      c.ellipse(x, y, out, out * LYING, 0, a, a + Math.PI / PIECES);
      c.stroke();
    }
  }
  c.restore();
}
