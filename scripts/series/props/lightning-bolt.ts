/** A bolt behind the forest in the round window: from the cloud down into the
 *  trees, crooked and forked, thinner the further it is from its start. */
import { rng } from "../../../apps/client/src/lobby-dens/kit";
import { WINDOW } from "../engine/set-treehouse";
import type { Point } from "../engine/arms";

/** From where to where: in the half of the window that every lens shows. */
const FROM: Point = { x: WINDOW.x + 34, y: WINDOW.y - 100 },
  TO: Point = { x: WINDOW.x + 54, y: WINDOW.y + 52 };
interface Branch {
  at: readonly Point[];
  wide: number;
}
const luck = rng(23);
/** Crooked from one point to another: halved, and each half put aside. */
function crooked(a: Point, b: Point, aside: number): Point[] {
  if (aside < 0.9) return [a, b];
  const by = (luck() * 2 - 1) * aside,
    long = Math.hypot(b.x - a.x, b.y - a.y),
    middle = {
      x: (a.x + b.x) / 2 - ((b.y - a.y) / long) * by,
      y: (a.y + b.y) / 2 + ((b.x - a.x) / long) * by,
    };
  return [
    ...crooked(a, middle, aside * 0.56).slice(0, -1),
    ...crooked(middle, b, aside * 0.56),
  ];
}
const TRUNK: Branch = { at: crooked(FROM, TO, 17), wide: 1.5 };
/** Where along it another leaves it, and how far that one goes. */
const FORKS = [
  { from: 0.3, by: { x: 25, y: 34 }, wide: 0.85 },
  { from: 0.52, by: { x: -30, y: 36 }, wide: 0.8 },
  { from: 0.72, by: { x: 17, y: 24 }, wide: 0.6 },
] as const;
const BRANCHES: readonly Branch[] = [
  TRUNK,
  ...FORKS.map(({ from, by, wide }) => {
    const root = TRUNK.at[Math.round(from * (TRUNK.at.length - 1))];
    return {
      at: crooked(root, { x: root.x + by.x, y: root.y + by.y }, 7),
      wide,
    };
  }),
];
/** Its glow, wide and faint, and then its white core. */
const LAID = [
  { wider: 9, color: "#8fb4ff", much: 0.16 },
  { wider: 3.6, color: "#c4d8ff", much: 0.42 },
  { wider: 1, color: "#ffffff", much: 1 },
] as const;

/** `bright`: 0 to 1. */
export function drawBolt(c: CanvasRenderingContext2D, bright: number) {
  if (bright <= 0) return;
  c.save();
  c.lineJoin = c.lineCap = "round";
  for (const { wider, color, much } of LAID) {
    c.strokeStyle = color;
    c.globalAlpha = much * bright;
    for (const { at, wide } of BRANCHES)
      for (let i = 1; i < at.length; i++) {
        c.lineWidth = wide * wider * (1 - (0.6 * i) / at.length);
        c.beginPath();
        c.moveTo(at[i - 1].x, at[i - 1].y);
        c.lineTo(at[i].x, at[i].y);
        c.stroke();
      }
  }
  c.restore();
}
