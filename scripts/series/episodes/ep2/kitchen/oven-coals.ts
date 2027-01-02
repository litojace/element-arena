/** The coals in the oven (oven-inside.ts): single lumps, each with its place on
 *  the floor, heaped against the pile of logs and thinning out from it. */
import { rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { BENCH, OVEN } from "../kitchen-map";
import { seen, type Lens } from "./lens";
import type { Pen } from "./materials";
import { PILE } from "./oven-logs";
import { painted, standing, type Surface } from "./surfaces";

export interface Coal {
  x: number;
  y: number;
  /** Half as wide as it is, in cm, and which of the drawn lumps it is. */
  size: number;
  lump: number;
}
type Span = readonly [number, number];
/** Coals from `x` to `x` in, as far from the face, and `y`: the most and the
 *  biggest by the first end of `y`, single small ones by its other end. */
interface Heap {
  into: Span;
  y: Span;
  count: number;
  size: Span;
}
const { face, mouth } = OVEN,
  LUMPS = 7;
const HEAPS: readonly Heap[] = [
  // Along the pile's near side, and its far one.
  {
    ...{ into: [0.05, 0.6], y: [PILE.front - 0.01, PILE.front + 0.17] },
    ...{ count: 24, size: [1.6, 4.2] },
  },
  {
    ...{ into: [0.03, 0.6], y: [PILE.back + 0.01, mouth.back + 0.05] },
    ...{ count: 20, size: [1.6, 4.2] },
  },
  // Before its sawn ends.
  {
    ...{ into: [0.08, 0.15], y: [PILE.front - 0.02, PILE.back + 0.17] },
    ...{ count: 9, size: [1.3, 2.9] },
  },
  // By the mouth, where one sees them from the side too: at the near log's
  // foot, and under the flames beyond the pile and on both sides of it.
  {
    ...{ into: [0.1, 0.34], y: [PILE.front - 0.01, PILE.front + 0.07] },
    ...{ count: 11, size: [1.8, 4] },
  },
  {
    ...{ into: [0.02, 0.2], y: [PILE.back - 0.08, mouth.back + 0.08] },
    ...{ count: 15, size: [2.6, 5] },
  },
  {
    ...{ into: [0.05, 0.13], y: [mouth.front - 0.1, mouth.front - 0.25] },
    ...{ count: 8, size: [1.5, 3.2] },
  },
  // What the flames behind it come up from.
  {
    ...{ into: [0.6, 0.74], y: [mouth.front - 0.03, PILE.front] },
    ...{ count: 7, size: [1.8, 4] },
  },
  {
    ...{ into: [0.6, 0.74], y: [mouth.back + 0.03, PILE.back] },
    ...{ count: 5, size: [1.8, 4] },
  },
];
const mix = ([a, b]: Span, k: number) => a + (b - a) * k;
function heaped({ into, y, count, size }: Heap, n: number): Coal[] {
  const next = rng(311 + n * 97);
  return Array.from({ length: count }, (_, i) => {
    const out = next() ** 2.1;
    return {
      x: face - mix(into, next()),
      y: mix(y, out),
      size: mix(size, (1 - out) * (0.35 + 0.65 * next())),
      lump: (i * 3 + n) % LUMPS,
    };
  });
}
export const COALS: readonly Coal[] = HEAPS.flatMap(heaped);

/** A lump's drawing is so many cm wide and high: 10 is its half width. */
const ART = { wide: 26, high: 19, ground: 17.5 } as const;
/** An uneven lump: dark crust, lit from under it, a crack that glows. */
const lump = (n: number) =>
  painted(ART.wide, ART.high, 10, (c: Pen) => {
    const next = rng(41 + n * 13),
      corners = 7 + (n % 3),
      middle = { x: ART.wide / 2, y: ART.ground },
      tall = 9.5 + 4.5 * next();
    const round = Array.from({ length: corners }, (_, i) => {
      const turn = Math.PI * (1 + i / (corners - 1)),
        far = 0.8 + 0.28 * next();
      return {
        x: middle.x + 10 * far * Math.cos(turn),
        y: middle.y + tall * far * Math.sin(turn),
      };
    });
    const outline = () => {
      c.beginPath();
      c.moveTo(round[0].x + 1.2, middle.y + 1);
      for (const { x, y } of round) c.lineTo(x, y);
      c.lineTo(round[corners - 1].x - 1.4, middle.y + 1);
      c.closePath();
    };
    c.lineJoin = "round";
    outline();
    c.strokeStyle = "#1c0909";
    c.lineWidth = 2;
    c.stroke();
    const crust = c.createLinearGradient(0, middle.y - tall, 0, middle.y);
    crust.addColorStop(0, "#4d2a26");
    crust.addColorStop(0.5, "#34140f");
    crust.addColorStop(0.78, "#8a2a12");
    crust.addColorStop(1, n % 3 ? "#e8641f" : "#b8431a");
    c.fillStyle = crust;
    c.fill();
    c.save();
    outline();
    c.clip();
    // One broken side, a little lighter than the rest.
    const peak = round[2 + (n % 2)],
      side = round[corners - 2];
    c.fillStyle = "rgba(128,70,56,.5)";
    c.beginPath();
    c.moveTo(peak.x, peak.y);
    c.lineTo(round[3 + (n % 2)].x, round[3 + (n % 2)].y);
    c.lineTo(side.x, side.y);
    c.lineTo(middle.x + 2 * next(), middle.y - tall * 0.42);
    c.fill();
    if (n % 2 === 0) {
      c.strokeStyle = "#ff8a2e";
      c.lineWidth = 0.95;
      c.beginPath();
      c.moveTo(middle.x - 5.5, middle.y - tall * 0.2);
      c.lineTo(middle.x - 2.2, middle.y - tall * (0.3 + 0.2 * next()));
      c.lineTo(middle.x + 0.6, middle.y - tall * 0.24);
      c.lineTo(middle.x + 3.4, middle.y - tall * (0.4 + 0.2 * next()));
      c.stroke();
    }
    // Ash, as thin as dust, on top of some.
    if (n % 3 === 1) {
      const ash = c.createLinearGradient(0, middle.y - tall, 0, middle.y);
      ash.addColorStop(0, "rgba(196,178,168,.6)");
      ash.addColorStop(0.42, "rgba(196,178,168,0)");
      c.fillStyle = ash;
      c.fillRect(0, 0, ART.wide, ART.high);
    }
    c.restore();
  });

export function createCoals() {
  const art = Array.from({ length: LUMPS }, (_, n) => lump(n));
  const drawn = (lens: Lens, { x, y, size, lump }: Coal): Surface => {
    const k = size / 10;
    return standing(
      lens,
      {
        canvas: art[lump],
        ...{ x: (-ART.wide / 2) * k, y: -ART.ground * k },
        ...{ w: ART.wide * k, h: ART.high * k },
      },
      { x, y, up: BENCH.tall + 0.004 },
    );
  };
  /** The furthest first: those the pile hides part of, or the others. */
  return (lens: Lens, where: "beyond" | "before"): Surface[] =>
    COALS.filter(({ y }) => y < PILE.back + 0.012 === (where === "beyond"))
      .map((it) => ({ it, far: seen(lens, { ...it, up: BENCH.tall }).far }))
      .sort((a, b) => b.far - a.far)
      .map(({ it }) => drawn(lens, it));
}
