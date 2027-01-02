/** The dark houses close behind the tower, nearly as tall: from its roof they
 *  stand behind the signs, so from across the street they stand there too. Flat
 *  and in cm, each on its own. */
import { rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import type { Pen } from "../../ep2/kitchen/materials";
import { painted } from "../../ep2/kitchen/surfaces";

interface Plan {
  /** Its left edge from the tower's middle. */
  x: number;
  wide: number;
  /** Its roof is so far below the tower's. */
  lower: number;
  color: string;
  /** What stands on its roof. */
  top: "tank" | "mast" | "house";
}
/** The furthest first. */
const PLANS: readonly Plan[] = [
  { x: -4700, wide: 1500, lower: 1750, color: "#2a1d4c", top: "mast" },
  { x: 2750, wide: 1700, lower: 1250, color: "#2a1d4c", top: "house" },
  { x: -2950, wide: 1550, lower: 620, color: "#21163f", top: "tank" },
  { x: 950, wide: 1500, lower: 330, color: "#21163f", top: "mast" },
];
const HIGH = 10800,
  /** Room over its roof, and pixels a cm. */
  OVER = 420,
  DENSE = 0.22;
const WINDOW = { wide: 120, tall: 150, across: 215, story: 290 } as const,
  LIT = ["#ffcf8a", "#ffdca6", "#cfe2ff", "#86b4ff", "#ff9ad0"],
  /** So many of them have somebody up. */
  AWAKE = 0.2;
const INK = "#120a26",
  EDGE = "#5a4a86";

function onRoof(c: Pen, { top, wide }: Plan) {
  c.fillStyle = c.strokeStyle = INK;
  c.lineWidth = 16;
  if (top === "mast") {
    c.fillRect(wide * 0.3, -110, wide * 0.24, 110);
    c.fillRect(wide * 0.66, -400, 16, 400);
    c.fillRect(wide * 0.66 - 50, -300, 116, 12);
    c.fillRect(wide * 0.66 - 34, -230, 84, 12);
  } else if (top === "house") c.fillRect(wide * 0.52, -230, wide * 0.3, 230);
  else {
    const [x, half] = [wide * 0.34, 120];
    for (const side of [-0.8, 0, 0.8])
      c.fillRect(x + side * half - 8, -90, 16, 90);
    c.fillRect(x - half, -300, 2 * half, 220);
    c.beginPath();
    c.moveTo(x - half * 1.15, -298);
    c.lineTo(x, -390);
    c.lineTo(x + half * 1.15, -298);
    c.fill();
  }
}
function paintNeighbor(plan: Plan, seed: number) {
  const { wide, color } = plan,
    r = rng(seed);
  return painted(wide, HIGH + OVER, DENSE, (c) => {
    c.translate(0, OVER);
    onRoof(c, plan);
    c.fillStyle = color;
    c.fillRect(0, 0, wide, HIGH);
    const columns = Math.floor((wide - 120) / WINDOW.across),
      left = (wide - columns * WINDOW.across + WINDOW.across - WINDOW.wide) / 2;
    for (let y = 150; y < HIGH; y += WINDOW.story)
      for (let i = 0; i < columns; i++) {
        const x = left + i * WINDOW.across,
          lit = r() < AWAKE,
          bright = 0.45 + 0.4 * r();
        c.fillStyle = INK;
        c.globalAlpha = 0.65;
        c.fillRect(x, y, WINDOW.wide, WINDOW.tall);
        if (lit) {
          c.fillStyle = LIT[Math.floor(r() * LIT.length)];
          c.globalAlpha = bright;
          c.fillRect(x, y, WINDOW.wide, WINDOW.tall);
          c.fillStyle = INK;
          c.fillRect(x + WINDOW.wide / 2 - 5, y, 10, WINDOW.tall);
        }
        c.globalAlpha = 1;
      }
    // The side away from the signs, and its cornice.
    c.fillStyle = "rgba(10,5,30,.4)";
    c.fillRect(wide * 0.92, 0, wide * 0.08, HIGH);
    c.fillStyle = EDGE;
    c.fillRect(0, 0, wide, 20);
    c.fillStyle = INK;
    c.fillRect(0, 20, wide, 24);
  });
}

/** Draws them round the tower's middle `x`, its roof at `y`; `size`: pixels a
 *  cm where they stand. */
export function paintNeighbors() {
  const all = PLANS.map((plan, i) => ({
    ...plan,
    art: paintNeighbor(plan, 71 + i),
  }));
  return (c: CanvasRenderingContext2D, x: number, y: number, size: number) => {
    for (const { art, wide, lower, ...at } of all)
      c.drawImage(
        art,
        ...([x + at.x * size, y + (lower - OVER) * size] as const),
        ...([wide * size, (HIGH + OVER) * size] as const),
      );
  };
}
