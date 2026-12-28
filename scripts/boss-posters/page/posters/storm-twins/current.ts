// The current that leaps from one umbrella's tip to the other's (canvas): a
// forked bolt, gold at Fizz's end and blue at Crackle's, white where they meet.
import type { See, Vec } from "../../poster";

type Spot = { x: number; y: number };
/** A repeatable -1 to 1. */
const dice = (n: number) => {
  const v = Math.sin(n * 57.3 + 8.1) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
};
const GOLD = "#ffa414",
  BLUE = "#2a86ff",
  HEART = "#fffdf0";
/** The bolts between the tips: how far each bows aside, of the way, and its width. */
const STRANDS = [
  { bow: 0.04, wide: 0.3 },
  { bow: -0.2, wide: 0.13 },
] as const;
/** Forks off the first bolt: where along it, which way (degrees off its own), how long. */
const FORKS = [
  { at: 0.23, turn: -74, long: 1.0 },
  { at: 0.34, turn: 80, long: 1.5 },
  { at: 0.56, turn: -96, long: 1.25 },
  { at: 0.78, turn: 98, long: 1.3 },
] as const;
const JOINTS = 9;
function jagged(a: Spot, b: Spot, bow: number, rough: number, seed: number) {
  return Array.from({ length: JOINTS + 1 }, (_, i): Spot => {
    const k = i / JOINTS,
      free = Math.sin(k * Math.PI),
      aside =
        free * bow + (i % JOINTS ? rough * 1.5 * dice(seed + i * 3.7) : 0);
    return {
      x: a.x + (b.x - a.x) * k - (b.y - a.y) * aside,
      y: a.y + (b.y - a.y) * k + (b.x - a.x) * aside,
    };
  });
}
/** A bolt as a shape: full where it starts, a point where `fades` lets it end. */
function bolt(spots: Spot[], wide: number, fades: boolean) {
  const left: Spot[] = [],
    right: Spot[] = [];
  spots.forEach((spot, i) => {
    const from = spots[Math.max(0, i - 1)],
      to = spots[Math.min(spots.length - 1, i + 1)],
      long = Math.hypot(to.x - from.x, to.y - from.y) || 1,
      half = (wide / 2) * (fades ? 1 - i / (spots.length - 1) : 1),
      [nx, ny] = [
        (-(to.y - from.y) / long) * half,
        ((to.x - from.x) / long) * half,
      ];
    left.push({ x: spot.x + nx, y: spot.y + ny });
    right.unshift({ x: spot.x - nx, y: spot.y - ny });
  });
  const shape = new Path2D();
  for (const { x, y } of [...left, ...right]) shape.lineTo(x, y);
  shape.closePath();
  return shape;
}
export function current(
  c: CanvasRenderingContext2D,
  see: See,
  [fizz, crackle]: readonly [Vec, Vec],
) {
  const a = see(fizz),
    b = see(crackle),
    unit = (a.unit + b.unit) / 2,
    middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    halo = ({ x, y }: Spot, r: number, inner: string, outer: string) => {
      const g = c.createRadialGradient(x, y, 0, x, y, r * unit);
      g.addColorStop(0, inner);
      g.addColorStop(1, outer);
      c.fillStyle = g;
      c.fillRect(x - r * unit, y - r * unit, 2 * r * unit, 2 * r * unit);
    },
    own = c.createLinearGradient(a.x, a.y, b.x, b.y);
  own.addColorStop(0, GOLD);
  own.addColorStop(0.46, "#ffd05a");
  own.addColorStop(0.54, "#7cc4ff");
  own.addColorStop(1, BLUE);
  c.save();
  c.globalCompositeOperation = "screen";
  halo(middle, 2.6, "rgb(255 250 226 / 0.55)", "rgb(190 210 255 / 0)");
  halo(a, 1.1, "rgb(255 214 110 / 0.8)", "rgb(255 180 60 / 0)");
  halo(b, 1.1, "rgb(150 214 255 / 0.8)", "rgb(80 150 255 / 0)");
  c.restore();
  const main = jagged(a, b, STRANDS[0].bow, 0.1, 2),
    along = Math.atan2(b.y - a.y, b.x - a.x),
    bolts = [
      ...STRANDS.map(({ bow, wide }, i) => ({
        spots: i ? jagged(a, b, bow, 0.07, 11 * i + 5) : main,
        wide,
        fades: false,
      })),
      ...FORKS.map(({ at, turn, long }, i) => {
        const from = main[Math.round(at * JOINTS)],
          way = along + (turn * Math.PI) / 180,
          to = {
            x: from.x + Math.cos(way) * long * unit,
            y: from.y + Math.sin(way) * long * unit,
          };
        return {
          spots: jagged(from, to, 0, 0.1, 40 + i * 9),
          wide: 0.17,
          fades: true,
        };
      }),
    ];
  c.save();
  c.lineJoin = "round";
  // Its glow, its color, its white heart.
  for (const { spots, wide, fades } of bolts) {
    c.save();
    c.shadowColor = "rgb(255 244 214 / 0.9)";
    c.shadowBlur = 0.22 * unit;
    c.fillStyle = own;
    c.fill(bolt(spots, wide * unit, fades));
    c.restore();
  }
  c.fillStyle = HEART;
  for (const { spots, wide, fades } of bolts)
    c.fill(bolt(spots, wide * 0.52 * unit, fades));
  c.restore();
  c.save();
  c.globalCompositeOperation = "screen";
  for (const tip of [a, b])
    halo(tip, 0.34, "rgb(255 255 250 / 1)", "rgb(255 250 230 / 0)");
  c.restore();
}
