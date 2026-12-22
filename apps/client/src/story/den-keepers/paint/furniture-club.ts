/** What the Clubhouse gives its small Keepers (spots/club.ts). */
import type { Ctx } from "../../../lobby-dens/paint-kit";
import { HANG } from "../spots/hang";
import {
  chain,
  cord,
  grain,
  inked,
  lit,
  PEN,
  handle,
  meltLeft,
  ring,
  softShadow,
  strokes,
  sunlit,
  wallHook,
} from "./furniture-kit";

const TWINE = "#f1e3c4",
  BRASS = "#e2b04a",
  GOLD = "#e9b53f",
  RED = "#d4213f";

/** A chain from a hook by the bunting to the lantern's handle. */
export function lampCord(c: Ctx) {
  const top = -HANG["club-lamp-cord"];
  wallHook(c, 0, top, BRASS);
  chain(c, top, -105, BRASS);
  handle(c, BRASS);
}
/** A hook and a twine each: Fizz lower, Crackle higher. */
export function twinsCords(c: Ctx) {
  for (const [x, y] of [
    [-22, -82],
    [32, -95],
  ] as const) {
    wallHook(c, x, -HANG["club-twins-cords"], BRASS);
    cord(c, x, -HANG["club-twins-cords"], y - 3, TWINE);
    ring(c, x, y, BRASS, 4);
  }
}

/** The window sill's end, drawn again over the curtain: it hangs behind. */
export function sill(c: Ctx) {
  const d = "M-64 4H70Q72 4 72 7V17Q72 20 69 20H-64";
  c.fillStyle = "#e0d3bf";
  c.fill(new Path2D(d));
  strokes(c, null, d, PEN, 1.3);
  strokes(c, null, "M-64 8H67", "rgba(255,255,255,.9)", 2);
  strokes(c, null, "M-64 17H68", "rgba(90,60,40,.2)", 2.4);
  meltLeft(c, [-66, 0, -36, 24]);
}

/** A plump gold cushion on the ledge, dented by the sleeper. */
export function cushion(c: Ctx) {
  softShadow(c, 4, 15, 66, 7);
  const body = new Path2D(
    "M-56 -8C-62 -16 -52 -20 -44 -15Q0 -4 44 -15C52 -20 62 -16 57 -8Q63 3 57 12C60 18 52 19 45 15Q0 20 -45 15C-52 19 -61 18 -57 12Q-63 3 -56 -8Z",
  );
  inked(c, body, sunlit(c, GOLD, [-40, -20, 26, 26]));
  strokes(c, body, "M-54 -7Q0 9 54 -7", RED, 3.4);
  strokes(
    c,
    body,
    "M-54 -9.4Q0 6.6 54 -9.4M-54 -4.8Q0 11.4 54 -4.8",
    "rgba(24,14,10,.55)",
    0.9,
  );
  strokes(
    c,
    body,
    "M-48 -12q6 5 12 6M48 -12q-6 5 -12 6M-50 12q7 -5 13 -5M50 12q-7 -5 -13 -5",
    "rgba(80,40,6,.45)",
    1.3,
  );
  strokes(c, body, "M-46 6Q-20 13 6 13", "rgba(255,252,230,.5)", 2.2);
}

/** A crate of comics on the floor; their covers are what it stands on. */
export function crate(c: Ctx) {
  softShadow(c, 8, 53, 68, 8, 0.5);
  // comics, a little askew, showing over the crate's edge
  const books: [number, number, string][] = [
    [-2, 0, "#f4ead5"],
    [3, 4, RED],
    [-4, 8, "#7fc6e6"],
    [1, 12, GOLD],
  ];
  for (const [x, y, col] of books.reverse()) {
    const book = new Path2D(
      `M${-46 + x} ${y}H${46 + x}V${y + 4.6}H${-46 + x}Z`,
    );
    inked(c, book, col, 1.5);
  }
  const top = new Path2D("M-46 -7H42L48 0H-52Z");
  inked(c, top, sunlit(c, "#f0e2c4", [-40, -10, 30, 6]), 1.2);
  const WOOD = "#b9803f";
  const back = new Path2D("M-54 14H54V52H-54Z");
  inked(c, back, lit(WOOD, -0.62));
  for (const y of [14, 27.5, 41]) {
    const slat = new Path2D(`M-54 ${y}H54V${y + 11}H-54Z`);
    inked(c, slat, sunlit(c, WOOD, [-54, y - 10, 54, y + 26]), 1.2);
    grain(c, slat, [-54, y, 54, y + 11], y);
    strokes(c, slat, `M-54 ${y + 1.6}H54`, "rgba(255,248,226,.5)", 1.4);
  }
  for (const x of [-54, 44]) {
    const post = new Path2D(`M${x} 12H${x + 10}V53H${x}Z`);
    inked(c, post, sunlit(c, "#a06a30", [x, 10, x + 14, 50]), 1.2);
    for (const y of [19.5, 33, 46.5]) {
      c.fillStyle = "rgba(24,14,10,.75)";
      c.beginPath();
      c.arc(x + 5, y, 1.3, 0, 7);
      c.fill();
    }
  }
}
