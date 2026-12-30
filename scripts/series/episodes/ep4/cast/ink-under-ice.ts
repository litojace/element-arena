/**
 * Shadopus, only ever seen through the ice: a shape hardly lighter than the
 * water, with no line round it and no hard edge. The ice's own mirror and
 * scratches lie over it (lake.ts, `under`). First one feels something big;
 * only then can its arms be counted.
 */
import { css, hex } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import { RIG_TALL } from "../../../engine/studio";
import { lands, type Lens } from "../../ep2/kitchen/lens";
import type { Spot } from "../../ep2/kitchen-map";
import {
  evenly,
  rounded,
  tubePath,
  type Pt,
  type Tube,
} from "../../ep3/props/ink-tube";
import type { UnderIce } from "../lake/lake";

export type ArmPoint = readonly [across: number, toward: number, deep: number];
export type Pen = CanvasRenderingContext2D;
/** Its skin down there, what light still reaches its upper side, and its
 *  suckers. */
export const DEEP = {
  skin: "#10132f",
  lit: "#3a3570",
  dots: "#8a90c0",
  strong: 0.86,
} as const;

/** What `paint` draws, sunk in the water: as dark as the hour, with soft
 *  edges. */
export function sink(
  c: Pen,
  paint: (c: Pen) => void,
  soft: number,
  dusk: readonly number[],
) {
  const sheet = newCanvas(FRAME.width, FRAME.height),
    by = newCanvas(FRAME.width, FRAME.height);
  sheet.c.save();
  paint(sheet.c);
  sheet.c.restore();
  by.c.drawImage(sheet.canvas, 0, 0);
  by.c.globalCompositeOperation = "source-in";
  by.c.fillStyle = css([
    Math.min(255, dusk[0] * 255),
    Math.min(255, dusk[1] * 255),
    Math.min(255, dusk[2] * 255),
  ]);
  by.c.fillRect(0, 0, FRAME.width, FRAME.height);
  sheet.c.globalCompositeOperation = "multiply";
  sheet.c.drawImage(by.canvas, 0, 0);
  c.save();
  c.globalAlpha = DEEP.strong;
  c.filter = `blur(${soft}px)`;
  c.drawImage(sheet.canvas, 0, 0);
  c.restore();
}
export const sunk =
  (paint: (c: Pen, lens: Lens) => void, soft: number): UnderIce =>
  (c, lens, { dusk }) =>
    sink(c, (on) => paint(on, lens), soft, dusk);
/** One row of suckers along an arm, barely there. */
function drawDots(c: Pen, { spine, half }: Tube, strong: number) {
  const last = spine.length - 1;
  let since = 0;
  c.fillStyle = css(hex(DEEP.dots), strong);
  for (let i = Math.round(last * 0.22); i < last * 0.96; i++) {
    const [x, y] = spine[i],
      [px, py] = spine[i - 1],
      long = Math.hypot(x - px, y - py) || 1,
      r = half(i / last);
    since += long;
    if (since < r * 1.15) continue;
    since = 0;
    c.beginPath();
    c.arc(
      ...([
        x - ((y - py) / long) * r * 0.4,
        y + ((x - px) / long) * r * 0.4,
      ] as const),
      ...([r * 0.27, 0, 7] as const),
    );
    c.fill();
  }
}
/** Its arms as one body, a little light along the upper side of each. */
export function drawArms(
  c: Pen,
  tubes: readonly Tube[],
  unit: number,
  dots: number,
) {
  for (const tube of tubes) {
    const path = tubePath(tube);
    c.fillStyle = DEEP.skin;
    c.fill(path);
    c.save();
    c.clip(path);
    c.translate(0, -unit * 1.6);
    c.fillStyle = css(hex(DEEP.lit), 0.4);
    c.fill(tubePath(tube, { share: 0.55 }));
    c.restore();
    drawDots(c, tube, dots);
  }
}

export const inWater = (
  lens: Lens,
  { x, y }: Spot,
  [across, toward, deep]: ArmPoint,
) =>
  lands(lens, {
    x: x + across / RIG_TALL,
    y: y + toward / RIG_TALL,
    up: deep / RIG_TALL,
  });
/** `line` with a small hook at its end: up for the two at the back, down for
 *  the two in front, so that each of the eight tips is seen alone. */
export function hooked(line: readonly Pt[], unit: number, curls: 1 | -1): Pt[] {
  const [last, before] = [line[line.length - 1], line[line.length - 2]];
  let turn = Math.atan2(last[1] - before[1], last[0] - before[0]),
    [x, y] = last;
  const hook: Pt[] = [];
  for (let i = 0; i < 12; i++) {
    turn += curls * 0.045 * (i + 2);
    x += Math.cos(turn) * unit;
    y += Math.sin(turn) * unit;
    hook.push([x, y]);
  }
  return [...line, ...hook];
}

/** The four on one side of whoever they open round, as the block-out measured
 *  them (block-out/scenes/ep4-mirror.json), in rig units: across, toward us,
 *  and how deep they are seen to lie. */
const SIDE: readonly (readonly ArmPoint[])[] = [
  [
    [6.6, -4.6, -16],
    [25.4, -17.8, -15],
    [40.6, -28.4, -13],
    [50.8, -35.6, -10],
  ],
  [
    [7.9, -1, -16],
    [30.8, -3.8, -15],
    [49.2, -6, -13],
    [61.5, -7.6, -10],
  ],
  [
    [7.4, 3, -16],
    [28.7, 11.6, -15],
    [46, 18.6, -13],
    [57.5, 23.2, -10],
  ],
  [
    [4.2, 7, -16],
    [19, 27.4, -15],
    [31, 43.6, -13],
    [39, 53.6, -10],
  ],
];
/** How much longer than measured each arm is, on our left and on our right: all
 *  eight tips are in the picture. */
const LONGER = {
  left: [1.4, 1.22, 1.2, 1.2],
  right: [1.4, 1.2, 1.22, 1.22],
} as const;
const ARM = { root: 9.4, tip: 2.6, hook: 2.5, soft: 7 } as const;
/** How far each of the eight is open, from the left at the back round to the
 *  right at the back: 0 is folded away under whoever it is. */
export type Opened = readonly number[];
export const ALL_OPEN: Opened = Array(8).fill(1);
const FOLDED = 0.12,
  /** It has its whole thickness from here on. */
  THICK_BY = 0.25;

/** The eight round `spot`. */
export const armsUnder = (spot: Spot, opened: Opened = ALL_OPEN) =>
  sunk((c, lens) => {
    const unit = inWater(lens, spot, [0, 0, -16]).size / RIG_TALL;
    const tubes = (["left", "right"] as const).flatMap((which) =>
      SIDE.flatMap((arm, i): Tube[] => {
        const goes = which === "left" ? -1 : 1,
          open = opened[which === "left" ? i : 7 - i],
          thick = Math.min(1, open / THICK_BY),
          long = LONGER[which][i] * (FOLDED + (1 - FOLDED) * open);
        if (thick < 0.02) return [];
        const seen = arm.map(([across, toward, deep]): Pt => {
          const { x, y } = inWater(lens, spot, [
            ...([goes * across * long, toward * long, deep] as const),
          ]);
          return [x, y];
        });
        const spine = rounded(
          evenly(
            hooked(seen, ARM.hook * unit, (goes === 1) === i < 2 ? -1 : 1),
            90,
          ),
          14,
        );
        return [
          {
            spine: evenly(spine),
            half: (k) =>
              unit *
              thick *
              (ARM.root + (ARM.tip - ARM.root) * k ** 0.8) *
              Math.sqrt(1 - Math.max(0, (k - 0.97) / 0.03) ** 2 * 0.9),
          },
        ];
      }),
    );
    drawArms(c, tubes, unit, 0.16);
  }, ARM.soft);

/** Its shape as it glides to the right, seen from above, in halves of its own
 *  length before the arms: a round head first, eight arms after it. */
const GLIDES = {
  flat: 0.74,
  fan: 0.62,
  long: 1.62,
  thick: [0.085, 0.017],
  soft: 7,
} as const;
function trailingArm(i: number, w: number, sways: number): Tube {
  const aside = (i - 3.5) / 3.5,
    long = GLIDES.long + 0.2 * Math.cos(i * 2.1);
  const spine = Array.from({ length: 60 }, (_, n): Pt => {
    const k = n / 59;
    return [
      w * (0.12 - long * k),
      w *
        GLIDES.flat *
        (aside * (0.17 + GLIDES.fan * k ** 1.15) +
          0.085 * Math.sin(k * 6.4 + i * 1.7 + sways) * k),
    ];
  });
  const [from, to] = GLIDES.thick;
  return {
    spine: evenly(spine),
    half: (k) => w * (from + (to - from) * k ** 0.75),
  };
}
/** All of it as it glides to the right, its arms' root at (0, 0), `w` from
 *  there to the end of its head. */
function drawGliding(
  c: Pen,
  w: number,
  { unit, sways }: { unit: number; sways: number },
) {
  const h = w * GLIDES.flat;
  const body = new Path2D(
    // The web its arms grow from, a narrow neck, then the round mantle.
    `M${-w * 0.12} ${-h * 0.19}C${w * 0.08} ${-h * 0.25} ${w * 0.16} ${-h * 0.2} ${w * 0.24} ${-h * 0.23}` +
      `C${w * 0.34} ${-h * 0.4} ${w * 0.96} ${-h * 0.46} ${w * 1.02} 0` +
      `C${w * 0.96} ${h * 0.46} ${w * 0.34} ${h * 0.4} ${w * 0.24} ${h * 0.23}` +
      `C${w * 0.16} ${h * 0.2} ${w * 0.08} ${h * 0.25} ${-w * 0.12} ${h * 0.19}Z`,
  );
  c.fillStyle = DEEP.skin;
  c.fill(body);
  const arms = Array.from({ length: 8 }, (_, i) => trailingArm(i, w, sways));
  drawArms(c, arms, unit * 1.6, 0.13);
  // Round: a dim light on its back.
  c.save();
  c.clip(body);
  const back = c.createRadialGradient(
    ...([w * 0.62, -h * 0.16, 0] as const),
    ...([w * 0.62, -h * 0.08, w * 0.42] as const),
  );
  back.addColorStop(0, css(hex(DEEP.lit), 0.5));
  back.addColorStop(1, css(hex(DEEP.lit), 0));
  c.fillStyle = back;
  c.fillRect(-w, -h, w * 3, h * 2);
  c.restore();
}
/** Gliding along under `spot`: `deep` rig units down and `toward` us of it,
 *  `wide` from the arms' root to the end of its head. */
export const shapeUnder = (
  spot: Spot,
  { deep = 72, toward = 150, wide = 108, sways = 0 } = {},
) =>
  sunk((c, lens) => {
    const { x, y, size } = inWater(lens, spot, [0, toward, -deep]),
      unit = size / RIG_TALL;
    c.save();
    c.translate(x, y);
    drawGliding(c, wide * unit, { unit, sways });
    c.restore();
  }, GLIDES.soft);
/** From straight above: its round head, and its eight arms spread out behind it
 *  as in `armsUnder`, thick at the root, each with a curled tip of its own.
 *  In halves of its head's width. */
const ABOVE = {
  spread: 78,
  root: 0.62,
  long: [1.5, 1.95],
  thick: [0.29, 0.07],
  curl: 0.075,
} as const;
function spreadArm(i: number, r: number): Tube {
  const aside = (i - 3.5) / 3.5,
    way = Math.PI + (aside * ABOVE.spread * Math.PI) / 180,
    // The middle ones reach furthest back.
    long = ABOVE.long[1] + (ABOVE.long[0] - ABOVE.long[1]) * Math.abs(aside),
    out: Pt = [Math.cos(way), Math.sin(way)];
  const straight = Array.from({ length: 20 }, (_, n): Pt => {
    const far = r * (ABOVE.root + (long * n) / 19);
    return [out[0] * far, out[1] * far];
  });
  const spine = hooked(straight, r * ABOVE.curl, aside < 0 ? 1 : -1),
    [from, to] = ABOVE.thick;
  return {
    spine: evenly(rounded(evenly(spine, 90), 14)),
    half: (k) =>
      r *
      (from + (to - from) * k ** 0.8) *
      Math.sqrt(1 - Math.max(0, (k - 0.97) / 0.03) ** 2 * 0.9),
  };
}
/** In the picture's own pixels: the middle of its head at (`x`, `y`), `r` its
 *  half width, on its way `turn` degrees clockwise of right. */
export function drawShapeFromAbove(
  c: Pen,
  dusk: readonly number[],
  { x, y, r, turn = 0 }: Record<"x" | "y" | "r", number> & { turn?: number },
) {
  sink(
    c,
    (on) => {
      on.translate(x, y);
      on.rotate((turn * Math.PI) / 180);
      const arms = Array.from({ length: 8 }, (_, i) => spreadArm(i, r));
      drawArms(on, arms, r / 50, 0.16);
      const head = new Path2D();
      head.ellipse(r * 0.06, 0, r * 1.06, r, 0, 0, 7);
      on.fillStyle = DEEP.skin;
      on.fill(head);
    },
    GLIDES.soft,
    dusk,
  );
}
