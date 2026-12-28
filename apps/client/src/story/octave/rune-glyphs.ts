/**
 * The Cloud Deck's four runes (raid-cloud-deck-pieces.ts) as plain shapes a
 * fight's canvas can draw: circle, star, moon and wave, in their colours.
 */
import type Phaser from "phaser";
import { RUNE, RUNES } from "../../raid-cloud-deck-pieces";

const TAU = Math.PI * 2;
const INK = 0x1c1712;

const arc = (r: number, from: number, to: number, steps: number, x = 0) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / steps;
    return { x: x + Math.cos(a) * r, y: Math.sin(a) * r };
  });
/** Each rune at size 1, and whether it is a line or a filled shape. */
const SHAPES = {
  circle: { points: arc(0.72, 0, TAU, 28), line: true },
  star: {
    points: Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * TAU - TAU / 4,
        r = i % 2 ? 0.44 : 1;
      return { x: Math.cos(a) * r, y: Math.sin(a) * r };
    }),
    line: false,
  },
  // The outer curve, and back along the inner one.
  moon: {
    points: [
      ...arc(0.95, 0.9, TAU - 0.9, 20),
      ...arc(0.76, TAU - 1.35, 1.35, 16, 0.42),
    ],
    line: false,
  },
  wave: {
    points: Array.from({ length: 25 }, (_, i) => ({
      x: -1 + i / 12,
      y: Math.sin((i / 24) * TAU * 1.5) * 0.36,
    })),
    line: true,
  },
};

/** Draw pad `index`'s rune `size` px from its middle to its edge. */
export function drawRune(
  g: Phaser.GameObjects.Graphics,
  index: number,
  x: number,
  y: number,
  size: number,
  light: number,
) {
  if (light <= 0) return;
  const rune = RUNES[index % RUNES.length];
  const { points, line } = SHAPES[rune];
  const colour = parseInt(RUNE[rune].slice(1), 16);
  const at = points.map((p) => ({ x: x + p.x * size, y: y + p.y * size }));
  g.lineStyle(line ? 13 : 7, INK, 0.75 * light).strokePoints(at, !line, !line);
  if (line) g.lineStyle(7, colour, light).strokePoints(at, false);
  else g.fillStyle(colour, light).fillPoints(at, true);
}
