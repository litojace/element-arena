/** Shadopus behind the vent pipe, which is much too thin for it: the lump and
 *  its one wide eye behind, eight arms clamped round it, four a side. */
import { newCanvas, type Picture } from "../../../engine/paint";
import { drawEye, type Arm } from "../../../props/ink-eye";
import { VENT_PIPE } from "../roof-map";
import { upright, type Thing } from "../roof/placed-art";
import { drawArmOfLump, drawLump, halfAt } from "./ink-lump";

/** Room for it, in cm about the pipe's foot. */
const ROOM = { x: -80, y: -140, w: 160, h: 155 } as const,
  DENSE = 6;
/** The arms are drawn as large as ink-eye.ts likes them: so many to a cm. */
const FINE = 14;
const LUMP = { x: 5, foot: 3, half: 56, tall: 108, runsOut: 0.6 } as const,
  EYE = { x: 30, y: -72, half: 12.5 } as const;
/** How high each side's arms come out of the lump, in cm: the sides by turns,
 *  so that all eight can be counted. */
const ARMS = {
  left: [-60, -44, -27, -10],
  right: [-52, -35, -18, -3],
} as const;
const THICK = 5.6;
/** In the lump beside the pipe, with dark all round it. */
const rootOf = (way: 1 | -1, up: number) =>
  LUMP.x + way * (halfAt(LUMP, LUMP.foot - up + THICK) - THICK * 1.7);
/** Out of the dark beside the pipe, up a little and across it, to hold on. */
const armsOf = (side: "left" | "right"): Arm[] => {
  const way = side === "left" ? -1 : 1;
  return ARMS[side].map((up) => ({
    root: [rootOf(way, up) * FINE, up * FINE],
    bend: [way * 26 * FINE, (up - 13) * FINE],
    tip: [-way * 19 * FINE, (up - 5) * FINE],
    ...{ thick: THICK * FINE, curl: side === "left" ? 1 : -1 },
  }));
};
function paint(draw: (c: CanvasRenderingContext2D) => void): Picture {
  const { canvas, c } = newCanvas(ROOM.w * DENSE, ROOM.h * DENSE);
  c.scale(DENSE, DENSE);
  c.translate(-ROOM.x, -ROOM.y);
  draw(c);
  return { canvas, ...ROOM };
}
const inFine = (c: CanvasRenderingContext2D, draw: () => void) => {
  c.save();
  c.scale(1 / FINE, 1 / FINE);
  draw();
  c.restore();
};
/** `looks`: where its eye goes, to the picture's right and down, up to 1. */
export function roundThePipe(looks: { x: number; y: number }, t = 0): Thing {
  const at = { x: VENT_PIPE.x, y: VENT_PIPE.y, up: 0 };
  const behind = paint((c) => drawLump(c, LUMP)),
    before = paint((c) => {
      inFine(c, () => {
        for (const arm of [...armsOf("left"), ...armsOf("right")])
          drawArmOfLump(c, arm, t);
        drawEye(
          c,
          {
            ...{ x: EYE.x * FINE, y: EYE.y * FINE, eye: EYE.half * FINE },
            ...{ bark: 0, arms: [] },
          },
          { open: 1.25, ...looks },
        );
      });
    });
  return (lens) => [
    upright(lens, behind, { at, layer: -2 }),
    upright(lens, before, { at, layer: 2 }),
  ];
}
