/**
 * What the Keepers sit on (docs/den-keepers.md, "Perches"): a shelf in each
 * den's own material, the rooftop's swing hung from its string of lights,
 * Tidelotl's tub and Snoozaku's cloud. Drawn in the dens' way: thin warm
 * pen, one sun from the upper left (paint-kit.ts `volume`).
 *
 * Every perch is drawn round the point the Keeper's feet stand on (0, 0).
 * Never loaded by the game (tests/unit/den-keepers-painted.test.ts).
 */
import {
  css,
  hex,
  mix,
  rng,
  type Ctx,
  type RGB,
} from "../../../lobby-dens/paint-kit";
import { KEEPER_SIZE } from "../spots/size";
import { SWING_ROPE } from "../spots/row";

/** The first layout's shelves and swings (spots/row.ts). */
export type PerchId =
  "oak" | "walnut" | "bamboo" | "steel" | "hull" | "swing" | "longSwing";

const PEN = "rgba(66,36,18,.82)";
const PEN_W = 1.3;

interface Wood {
  top: string;
  front: string;
  bracket: string;
  /** Grain lines (wood), or none (metal). */
  grain: boolean;
}
const SHELVES: Record<Exclude<PerchId, keyof typeof SWING_ROPE>, Wood> = {
  oak: { top: "#d9a468", front: "#b97c43", bracket: "#8f5a2d", grain: true },
  walnut: { top: "#9a6238", front: "#74431f", bracket: "#54301a", grain: true },
  bamboo: { top: "#ecd08c", front: "#d0a555", bracket: "#a87c39", grain: true },
  steel: { top: "#a9bccb", front: "#76899b", bracket: "#54667a", grain: false },
  hull: { top: "#6d7596", front: "#4b5273", bracket: "#383e5b", grain: false },
};
const HALF = 58;
const BACK = -10,
  LIP = 4,
  FOOT = 14;

function outlined(c: Ctx, path: Path2D, fill: string | CanvasGradient) {
  c.fillStyle = fill;
  c.fill(path);
  c.strokeStyle = PEN;
  c.lineWidth = PEN_W;
  c.lineJoin = "round";
  c.stroke(path);
}

/** A plank seen a little from above: its top face, its front edge. */
function plank(c: Ctx, wood: Wood, half = HALF) {
  const top = new Path2D(
    `M${-half + 6} ${BACK}H${half - 6}L${half} ${LIP}H${-half}Z`,
  );
  const front = new Path2D(
    `M${-half} ${LIP}H${half}V${FOOT - 2}Q${half} ${FOOT} ${half - 2} ${FOOT}H${-half + 2}Q${-half} ${FOOT} ${-half} ${FOOT - 2}Z`,
  );
  const light = c.createLinearGradient(-half, 0, half, 0);
  const col = hex(wood.top);
  light.addColorStop(0, css(mix(col, [255, 250, 235] as RGB, 0.28)));
  light.addColorStop(1, wood.top);
  outlined(c, top, light);
  outlined(c, front, wood.front);
  c.save();
  c.clip(front);
  const r = rng(half * 7);
  if (wood.grain) {
    c.strokeStyle = "rgba(60,30,12,.28)";
    c.lineWidth = 0.7;
    for (let i = 0; i < 9; i++) {
      const x = -half + r() * half * 2,
        y = LIP + 2 + r() * 7;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 14, y + r() * 2 - 1, x + 22 + r() * 16, y);
      c.stroke();
    }
  } else
    for (const x of [-half + 7, half - 7]) {
      c.fillStyle = "rgba(20,24,34,.5)";
      c.beginPath();
      c.arc(x, (LIP + FOOT) / 2, 1.8, 0, 7);
      c.fill();
    }
  // the lip catches the light
  c.fillStyle = "rgba(255,248,226,.45)";
  c.fillRect(-half, LIP, half * 2, 1.6);
  c.restore();
}

function shelf(c: Ctx, wood: Wood) {
  // two brackets on the wall, under the plank
  for (const s of [-1, 1]) {
    const x = s * 36;
    outlined(
      c,
      new Path2D(
        `M${x - 4} ${FOOT}H${x + 4}V${FOOT + 15}Q${x} ${FOOT + 19} ${x - 4} ${FOOT + 15}Z`,
      ),
      wood.bracket,
    );
  }
  plank(c, wood);
}

/** The swing: a seat on two ropes up to the rooftop's string of lights. */
function swing(c: Ctx, which: keyof typeof SWING_ROPE) {
  const rope = SWING_ROPE[which] / KEEPER_SIZE;
  c.lineCap = "round";
  for (const s of [-1, 1]) {
    const foot = s * (HALF - 5);
    for (const [w, col] of [
      [4.6, PEN],
      [2.6, "#d8bd8a"],
    ] as const) {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(foot, -3);
      c.lineTo(foot, -rope);
      c.stroke();
    }
    c.strokeStyle = "rgba(96,62,28,.55)";
    c.lineWidth = 0.8;
    for (let y = -rope + 4; y < -6; y += 5) {
      c.beginPath();
      c.moveTo(foot - 1.4, y);
      c.lineTo(foot + 1.4, y + 2.4);
      c.stroke();
    }
  }
  plank(c, SHELVES.oak);
}

/** Each perch's picture, round the Keeper's feet. */
export const PERCHES: Record<PerchId, (c: Ctx) => void> = {
  oak: (c) => shelf(c, SHELVES.oak),
  walnut: (c) => shelf(c, SHELVES.walnut),
  bamboo: (c) => shelf(c, SHELVES.bamboo),
  steel: (c) => shelf(c, SHELVES.steel),
  hull: (c) => shelf(c, SHELVES.hull),
  swing: (c) => swing(c, "swing"),
  longSwing: (c) => swing(c, "longSwing"),
};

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
