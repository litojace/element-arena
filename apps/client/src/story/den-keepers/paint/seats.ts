/**
 * What two of the Keepers bring with them (docs/den-keepers.md, "Who can be
 * where"): Tidelotl's tub, and the water bubble it goes about in; Snoozaku's
 * little cloud. Drawn in the dens' way: thin warm pen, one sun from the
 * upper left, round the point the Keeper's feet stand on (0, 0).
 * Never loaded by the game (tests/unit/den-keepers.test.ts).
 */
import { rng, type Ctx } from "../../../lobby-dens/paint-kit";

const PEN = "rgba(66,36,18,.82)";
const PEN_W = 1.3;

function outlined(c: Ctx, path: Path2D, fill: string | CanvasGradient) {
  c.fillStyle = fill;
  c.fill(path);
  c.strokeStyle = PEN;
  c.lineWidth = PEN_W;
  c.lineJoin = "round";
  c.stroke(path);
}

const TUB = { rx: 53, ry: 9, top: -32, foot: 2 };
/** The tub's inside and its water, behind Tidelotl. */
export function tubBack(c: Ctx) {
  const rim = new Path2D();
  rim.ellipse(0, TUB.top, TUB.rx, TUB.ry, 0, 0, 7);
  outlined(c, rim, "#8a5a30");
  const water = new Path2D();
  water.ellipse(0, TUB.top + 1.5, TUB.rx - 5, TUB.ry - 2.6, 0, 0, 7);
  const g = c.createLinearGradient(0, TUB.top - 8, 0, TUB.top + 9);
  g.addColorStop(0, "#5cc4d8");
  g.addColorStop(1, "#a8ecef");
  c.fillStyle = g;
  c.fill(water);
}
/** The tub's staves and hoops, in front of it, and its bath foam. */
export function tubFront(c: Ctx) {
  const { rx, ry, top, foot } = TUB;
  const base = rx - 8;
  const side = new Path2D(
    `M${-rx} ${top}A${rx} ${ry} 0 0 0 ${rx} ${top}L${base} ${foot}A${base} ${ry * 0.8} 0 0 1 ${-base} ${foot}Z`,
  );
  const g = c.createLinearGradient(-rx, 0, rx, 0);
  g.addColorStop(0, "#d79a5c");
  g.addColorStop(0.3, "#e4ae70");
  g.addColorStop(1, "#a9693a");
  outlined(c, side, g);
  c.save();
  c.clip(side);
  c.strokeStyle = "rgba(80,42,18,.45)";
  c.lineWidth = 0.9;
  for (let i = -5; i <= 5; i++) {
    const a = (i / 6) * (Math.PI / 2);
    c.beginPath();
    c.moveTo(Math.sin(a) * rx, top);
    c.lineTo(Math.sin(a) * base, foot + ry);
    c.stroke();
  }
  // two brass hoops
  for (const [y, k] of [
    [top + 13, 0.97],
    [foot - 5, 0.885],
  ] as const) {
    c.strokeStyle = PEN;
    c.lineWidth = 5.4;
    c.beginPath();
    c.ellipse(0, y, rx * k, ry * 0.95, 0, 0, Math.PI);
    c.stroke();
    c.strokeStyle = "#e7bd55";
    c.lineWidth = 3.4;
    c.stroke();
  }
  c.restore();
  foam(c);
}
/** Bath foam along the tub's near rim, in front of its chin. */
function foam(c: Ctx) {
  const { rx, ry, top } = TUB;
  const r = rng(41);
  const bubbles = Array.from({ length: 15 }, (_, i) => {
    const a = Math.PI * (0.06 + 0.88 * (i / 14));
    return {
      x: Math.cos(a) * (rx - 7),
      y: top + Math.sin(a) * (ry - 3) - 1 - r() * 2,
      s: 4.2 + r() * 3.4,
    };
  });
  puffs(c, bubbles, "rgba(70,110,130,.8)", ["#ffffff", "#f3fbfd", "#d9f0f6"]);
}

/** Round puffs as one shape: a pen line round them all, then each lit. */
function puffs(
  c: Ctx,
  list: readonly { x: number; y: number; s: number }[],
  pen: string,
  [lit, mid, dark]: readonly [string, string, string],
) {
  c.fillStyle = pen;
  for (const { x, y, s } of list) {
    c.beginPath();
    c.arc(x, y, s + PEN_W * 0.8, 0, 7);
    c.fill();
  }
  for (const { x, y, s } of list) {
    const g = c.createRadialGradient(x - s / 3, y - s / 2, 0, x, y, s * 1.1);
    g.addColorStop(0, lit);
    g.addColorStop(0.55, mid);
    g.addColorStop(1, dark);
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, s, 0, 7);
    c.fill();
  }
}

/** Snoozaku's little cloud, in its dream wisps' lilac: behind it, before it. */
const CLOUD = {
  back: [
    [-36, -14, 17],
    [-8, -14, 19],
    [22, -14, 18],
    [42, -10, 13],
  ],
  front: [
    [-46, -5, 13],
    [-26, -1, 16],
    [-2, 1, 17],
    [23, -1, 16],
    [45, -5, 12],
  ],
} as const;
export const cloud = (side: keyof typeof CLOUD) => (c: Ctx) =>
  puffs(
    c,
    CLOUD[side].map(([x, y, s]) => ({ x, y, s })),
    "rgba(92,74,150,.8)",
    ["#ffffff", "#efe9ff", "#c7baf0"],
  );

/** A line along a path's text. */
function lines(c: Ctx, d: string, colour: string, width: number) {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.lineCap = c.lineJoin = "round";
  c.stroke(new Path2D(d));
}
/** The same, only where it lies inside `clip`. */
function inside(
  c: Ctx,
  clip: Path2D,
  d: string,
  colour: string,
  width: number,
) {
  c.save();
  c.clip(clip);
  lines(c, d, colour, width);
  c.restore();
}

/** The blob's edge: round, never quite. */
const BUBBLE =
  "M0 -103C38 -104 62 -80 61 -48C60 -14 36 8 -2 7C-38 8 -62 -16 -60 -50C-59 -82 -36 -103 0 -103Z";
/** A ball of water to go about in: behind the swimmer, and before it. */
export function bubbleBack(c: Ctx) {
  const blob = new Path2D(BUBBLE);
  const g = c.createRadialGradient(-16, -66, 8, 0, -46, 66);
  g.addColorStop(0, "rgba(150,226,244,.5)");
  g.addColorStop(0.7, "rgba(84,178,222,.55)");
  g.addColorStop(1, "rgba(50,128,196,.75)");
  c.fillStyle = g;
  c.fill(blob);
}
export function bubbleFront(c: Ctx) {
  const blob = new Path2D(BUBBLE);
  c.save();
  c.clip(blob);
  // deeper towards its foot, over the swimmer's belly
  const g = c.createLinearGradient(0, -50, 0, 8);
  g.addColorStop(0, "rgba(120,212,240,0)");
  g.addColorStop(0.5, "rgba(96,192,232,.42)");
  g.addColorStop(1, "rgba(58,146,210,.72)");
  c.fillStyle = g;
  c.fillRect(-70, -110, 140, 120);
  c.restore();
  lines(c, BUBBLE, "rgba(28,62,96,.8)", 2);
  inside(c, blob, BUBBLE, "rgba(214,246,255,.75)", 5);
  lines(c, BUBBLE, "rgba(28,62,96,.8)", 1.4);
  lines(c, "M-45 -72Q-36 -90 -17 -95M-50 -58l-1 5", "#fff", 4.4);
  lines(c, "M44 -14Q36 -3 24 0", "rgba(255,255,255,.6)", 2.8);
  for (const [x, y, r] of [
    [66, -92, 6],
    [77, -76, 3.2],
    [-68, -8, 4.6],
  ] as const) {
    const drop = new Path2D();
    drop.arc(x, y, r, 0, 7);
    c.fillStyle = "rgba(120,206,238,.85)";
    c.fill(drop);
    lines(
      c,
      `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`,
      "rgba(28,62,96,.8)",
      1.5,
    );
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(x - r * 0.35, y - r * 0.4, r * 0.3, 0, 7);
    c.fill();
  }
}
