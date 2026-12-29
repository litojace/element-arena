/**
 * Shadopus, only ever seen through the ice: its arms and its mantle, dark
 * violet, the deeper the more of the water's own color. Arms are given in rig
 * units about whoever they open round, as the block-out measured them
 * (block-out/scenes/ep4-mirror.json): across, toward us, and how deep they are
 * seen to lie.
 */
import { css, hex } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import { RIG_TALL } from "../../../engine/studio";
import { lands, type Lens } from "../../ep2/kitchen/lens";
import type { Spot } from "../../ep2/kitchen-map";
import {
  drawSuckers,
  evenly,
  TUBE_COLORS,
  tubePath,
  type Pt,
  type Tube,
} from "../../ep3/props/ink-tube";
import type { UnderIce } from "../lake/lake";

export type ArmPoint = readonly [across: number, toward: number, deep: number];
export type InkArm = readonly ArmPoint[];
/** The water it is seen through, and how much of it. */
const WATER = "#5c2070",
  VEIL = 0.48;
const ARM = { root: 5.6, tip: 1.9, line: 0.75 } as const;

const at = (lens: Lens, { x, y }: Spot, [across, toward, deep]: ArmPoint) =>
  lands(lens, {
    x: x + across / RIG_TALL,
    y: y + toward / RIG_TALL,
    up: deep / RIG_TALL,
  });
/** A smooth way through the points, ending in a small hook to its own side. */
function spineOf(lens: Lens, spot: Spot, arm: InkArm): Tube["spine"] {
  const seen = arm.map((it) => {
      const { x, y } = at(lens, spot, it);
      return [x, y] as const;
    }),
    [last, before] = [seen[seen.length - 1], seen[seen.length - 2]],
    unit = at(lens, spot, arm[0]).size / RIG_TALL,
    way = Math.atan2(last[1] - before[1], last[0] - before[0]),
    curls = last[0] < seen[0][0] ? 1 : -1;
  const line: Pt[] = [...seen];
  let turn = way,
    [x, y] = last;
  for (let i = 0; i < 12; i++) {
    turn += curls * 0.045 * (i + 2);
    x += Math.cos(turn) * 1.7 * unit;
    y += Math.sin(turn) * 1.7 * unit;
    line.push([x, y]);
  }
  // (Corners rounded off: each point gives half its place to its neighbors.)
  let smooth: readonly Pt[] = evenly(line, 90);
  for (let k = 0; k < 14; k++)
    smooth = smooth.map((p, i) =>
      i === 0 || i === smooth.length - 1
        ? p
        : [
            (smooth[i - 1][0] + 2 * p[0] + smooth[i + 1][0]) / 4,
            (smooth[i - 1][1] + 2 * p[1] + smooth[i + 1][1]) / 4,
          ],
    );
  return evenly(smooth);
}
function drawArm(c: CanvasRenderingContext2D, tube: Tube, unit: number) {
  c.fillStyle = TUBE_COLORS.line;
  c.fill(tubePath(tube, { more: ARM.line * unit }));
  c.fillStyle = TUBE_COLORS.skin;
  c.fill(tubePath(tube));
  c.save();
  c.clip(tubePath(tube));
  // Light from above along its upper side.
  c.translate(-unit * 0.9, -unit * 1.2);
  c.globalAlpha = 0.55;
  c.fillStyle = TUBE_COLORS.lit;
  c.fill(tubePath(tube, { share: 0.5 }));
  c.restore();
  drawSuckers(c, tube, {
    ...{ from: 0.2, to: 0.97, size: 0.3, aside: [0.42], apart: 0.92 },
  });
}
/** What `paint` draws, sunk in the water: tinted by it, darkened by the hour,
 *  soft at its edges, and `seen` so far. */
export const sunk =
  (
    paint: (c: CanvasRenderingContext2D, lens: Lens) => void,
    { veil = VEIL, soft = 1.2, seen = 1 } = {},
  ): UnderIce =>
  (c, lens, { dusk }) => {
    const sheet = newCanvas(FRAME.width, FRAME.height);
    paint(sheet.c, lens);
    sheet.c.globalCompositeOperation = "source-atop";
    sheet.c.fillStyle = css(hex(WATER), veil);
    sheet.c.fillRect(0, 0, FRAME.width, FRAME.height);
    sheet.c.globalCompositeOperation = "multiply";
    const [r, g, b] = dusk.map((it) => Math.min(255, it * 255));
    const tinted = newCanvas(FRAME.width, FRAME.height);
    tinted.c.drawImage(sheet.canvas, 0, 0);
    tinted.c.globalCompositeOperation = "source-in";
    tinted.c.fillStyle = css([r, g, b]);
    tinted.c.fillRect(0, 0, FRAME.width, FRAME.height);
    sheet.c.drawImage(tinted.canvas, 0, 0);
    c.save();
    c.globalAlpha = seen;
    c.filter = `blur(${soft}px)`;
    c.drawImage(sheet.canvas, 0, 0);
    c.restore();
  };
export const armsUnder = (spot: Spot, arms: readonly InkArm[]) =>
  sunk((c, lens) => {
    for (const arm of arms) {
      const unit = at(lens, spot, arm[0]).size / RIG_TALL;
      drawArm(
        c,
        {
          spine: spineOf(lens, spot, arm),
          half: (k) =>
            unit *
            (ARM.root + (ARM.tip - ARM.root) * k ** 0.85) *
            Math.sqrt(1 - Math.max(0, (k - 0.97) / 0.03) ** 2 * 0.9),
        },
        unit,
      );
    }
  });

/** The four at our left as they open; the others mirror them. */
const LEFT: readonly InkArm[] = [
  [
    [-6.6, -4.6, -16],
    [-25.4, -17.8, -15],
    [-40.6, -28.4, -13],
    [-50.8, -35.6, -10],
  ],
  [
    [-7.9, -1, -16],
    [-30.8, -3.8, -15],
    [-49.2, -6, -13],
    [-61.5, -7.6, -10],
  ],
  [
    [-7.4, 3, -16],
    [-28.7, 11.6, -15],
    [-46, 18.6, -13],
    [-57.5, 23.2, -10],
  ],
  [
    // (A little further out than measured: clear of the mirrored tail.)
    [-4.2, 7, -16],
    [-19, 27.4, -15],
    [-31, 43.6, -13],
    [-39, 53.6, -10],
  ],
];
const mirroredArm = (arm: InkArm): InkArm =>
  arm.map(([across, toward, deep]) => [-across, toward, deep]);
export const FLOWER: readonly InkArm[] = [
  ...LEFT,
  ...[...LEFT].reverse().map(mirroredArm),
];

/** The eight that trail off from its mantle to both sides: where each leaves
 *  it and how it goes down, as shares of its half height. */
const TRAILING = [
  { root: 0.62, lies: -0.75, reach: 1.5, thick: 1 },
  { root: 0.7, lies: -0.2, reach: 1.42, thick: 1.12 },
  { root: 0.62, lies: 0.42, reach: 1.2, thick: 1.12 },
  { root: 0.4, lies: 0.85, reach: 0.86, thick: 0.95 },
] as const;
/** Its mantle, wide and flat, seen from a little above: `deep` rig units down,
 *  `toward` us of its spot, half as wide as `wide`. It has no hard edge
 *  anywhere, and each arm swells into it. */
export const shapeUnder = (
  spot: Spot,
  { deep = 62, toward = 108, wide = 50 } = {},
) =>
  sunk(
    (c, lens) => {
      const { x, y, size } = at(lens, spot, [0, toward, -deep]),
        unit = size / RIG_TALL,
        [w, h] = [wide * unit, wide * 0.34 * unit];
      const tubes = ([-1, 1] as const).flatMap((side) =>
        TRAILING.map(({ root, lies, reach, thick }, i): Tube => {
          const spine = Array.from({ length: 48 }, (_, n) => {
            const k = n / 47,
              sway = Math.sin(k * 6.2 + i * 1.9 + side * 0.7) * k;
            return [
              side * w * (root + reach * k),
              h * (lies * (0.55 + 0.95 * k) + 0.3 * sway),
            ] as const;
          });
          return {
            spine: evenly(spine),
            // Wide where it leaves the mantle, as if webbed to it.
            half: (k) =>
              unit *
              thick *
              (2 + 5.4 * (1 - k) + 9 * Math.max(0, 1 - k * 5) ** 2),
          };
        }),
      );
      const mantle = new Path2D();
      mantle.moveTo(-w * 0.94, 0);
      mantle.bezierCurveTo(
        -w * 0.8,
        -h * 0.8,
        -w * 0.42,
        -h * 1.12,
        0,
        -h * 1.05,
      );
      mantle.bezierCurveTo(w * 0.42, -h * 1.12, w * 0.8, -h * 0.8, w * 0.94, 0);
      mantle.bezierCurveTo(w * 0.72, h * 0.72, w * 0.34, h * 0.94, 0, h * 0.86);
      mantle.bezierCurveTo(
        -w * 0.34,
        h * 0.94,
        -w * 0.72,
        h * 0.72,
        -w * 0.94,
        0,
      );
      c.save();
      c.translate(x, y);
      c.fillStyle = TUBE_COLORS.skin;
      for (const tube of tubes) c.fill(tubePath(tube));
      c.fill(mantle);
      for (const tube of tubes)
        drawSuckers(c, tube, {
          ...{ from: 0.26, to: 0.97, size: 0.26, aside: [0.45], apart: 1 },
        });
      // Round: a dim light on its back, the dark toward its lower side.
      c.globalCompositeOperation = "source-atop";
      const back = c.createRadialGradient(
        ...([-w * 0.16, -h * 0.55, 0] as const),
        ...([-w * 0.1, -h * 0.3, w * 0.8] as const),
      );
      back.addColorStop(0, css(hex("#8d6fd0"), 0.5));
      back.addColorStop(0.5, css(hex("#4a2f86"), 0.25));
      back.addColorStop(1, css(hex("#120a2a"), 0));
      c.fillStyle = back;
      c.fillRect(-w * 3, -h * 4, w * 6, h * 8);
      const under = c.createLinearGradient(0, -h * 0.4, 0, h);
      under.addColorStop(0, css(hex("#0d0720"), 0));
      under.addColorStop(1, css(hex("#0d0720"), 0.7));
      c.fillStyle = under;
      c.fill(mantle);
      // Pale freckles over its back.
      c.fillStyle = css(hex("#b9a2ee"), 0.32);
      for (let i = 0; i < 26; i++) {
        const a = i * 2.4,
          far = Math.sqrt((i + 0.6) / 26) * 0.76;
        c.beginPath();
        c.ellipse(
          ...([
            Math.cos(a) * far * w,
            Math.sin(a) * far * h - h * 0.12,
          ] as const),
          ...([unit * (1.5 - far), unit * (0.9 - far * 0.5)] as const),
          ...([0, 0, 7] as const),
        );
        c.fill();
      }
      c.restore();
    },
    { veil: 0.34, soft: 4.5, seen: 0.92 },
  );
