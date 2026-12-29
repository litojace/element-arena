/** Shadopus behind the vent pipe, which is much too thin for it: its soft body
 *  and one wide eye behind, its arms round the pipe in a tight hug. */
import { newCanvas, type Picture } from "../../../engine/paint";
import { drawEye } from "../../../props/ink-eye";
import { CM } from "../../ep2/kitchen/surfaces";
import { VENT_PIPE } from "../roof-map";
import { shadowUnder, upright, type Thing } from "../roof/placed-art";
import { fillInk, sinkInLump } from "./ink-lump";
import {
  drawSuckers,
  evenly,
  TUBE_COLORS,
  tubePath,
  type Pt,
  type Tube,
} from "./ink-tube";

/** Room for it, in cm about the pipe's foot. */
const ROOM = { x: -80, y: -140, w: 160, h: 155 } as const,
  DENSE = 6;
/** The eye is drawn as large as ink-eye.ts likes it: so many to a cm. */
const FINE = 14;
const BODY = { x: 3, foot: 4, half: 55, tall: 112 } as const,
  EYE = { x: 33, y: -76, half: 12.5 } as const,
  PIPE = VENT_PIPE.radius * CM;

/** Round on top, widest low down, and resting on the floor in soft folds. */
function bodyShape(): Path2D {
  const { x, foot, half, tall } = BODY,
    path = new Path2D(),
    at = (across: number, up: number) =>
      [x + across * half, foot - up * tall] as const;
  path.moveTo(...at(0, 1));
  path.bezierCurveTo(...at(0.52, 1.01), ...at(0.8, 0.8), ...at(0.86, 0.52));
  path.bezierCurveTo(...at(0.9, 0.32), ...at(1.02, 0.2), ...at(1.06, 0.09));
  path.bezierCurveTo(...at(1.1, -0.03), ...at(0.86, -0.05), ...at(0.7, -0.01));
  path.bezierCurveTo(...at(0.5, -0.07), ...at(0.28, -0.07), ...at(0.1, -0.02));
  path.bezierCurveTo(
    ...at(-0.1, -0.07),
    ...at(-0.36, -0.07),
    ...at(-0.5, -0.02),
  );
  path.bezierCurveTo(
    ...at(-0.72, -0.07),
    ...at(-1.12, -0.05),
    ...at(-1.08, 0.08),
  );
  path.bezierCurveTo(...at(-1.04, 0.2), ...at(-0.92, 0.32), ...at(-0.88, 0.52));
  path.bezierCurveTo(...at(-0.82, 0.8), ...at(-0.54, 1.01), ...at(0, 1));
  path.closePath();
  return path;
}

/** One arm: out of the dark on one side of the pipe, across its front, and at
 *  the far edge on round behind it, or its tip curled up on the metal. */
interface Hug {
  /** The side it comes from: -1 left, 1 right. */
  way: -1 | 1;
  /** How high it leaves the body, and how high it is across the pipe, in cm. */
  from: number;
  to: number;
  thick: number;
  /** Its tip stays in front. */
  curls?: boolean;
}
/** The furthest back first. */
const HUGS: readonly Hug[] = [
  { way: 1, from: 47, to: 62, thick: 5.6 },
  { way: -1, from: 63, to: 47, thick: 6.2 },
  { way: -1, from: 26, to: 40, thick: 5.8 },
  { way: 1, from: 33, to: 24, thick: 6.4 },
  { way: 1, from: 13, to: 7, thick: 5.8 },
  { way: -1, from: 14, to: 14, thick: 6.6, curls: true },
];
/** We look down on it a little: its front hangs so much lower. */
const SAG = 5;
function spineOf({ way, from, to, thick, curls }: Hug): Pt[] {
  const x0 = way * 33,
    x1 = curls ? -way * 6 : -way * (PIPE - thick * 0.35),
    line: Pt[] = [];
  for (let i = 0; i <= 60; i++) {
    const k = i / 60,
      s = k * k * (3 - 2 * k),
      x = x0 + (x1 - x0) * k,
      // (Round the front of a pipe: lowest in the middle.)
      round = Math.sqrt(Math.max(0, 1 - (x / (PIPE + 6)) ** 2));
    line.push([x, -(from + (to - from) * s) + SAG * round]);
  }
  if (!curls) return evenly(line);
  // Up and in, a turn and a quarter.
  const [x, y] = line[line.length - 1],
    wide = 8;
  for (let i = 1; i <= 60; i++) {
    const k = i / 60,
      r = wide * (1 - 0.72 * k),
      a = Math.PI / 2 - way * -k * Math.PI * 2.3;
    line.push([x + Math.cos(a) * r, y - wide + Math.sin(a) * r]);
  }
  return evenly(line);
}
const tubeOf = (hug: Hug): Tube => ({
  spine: spineOf(hug),
  half: (k) => hug.thick * (hug.curls ? 1.06 - 0.74 * k : 1.06 - 0.2 * k),
});

/** The part of it that is out so far. */
const outBy = (whole: Tube, reach: number): Tube => ({
  spine: evenly(
    whole.spine.slice(0, Math.max(2, Math.ceil(whole.spine.length * reach))),
  ),
  half: (k) => whole.half(k * reach),
});
/** `reach`: how far round it is, up to 1. */
function drawHug(c: CanvasRenderingContext2D, hug: Hug, reach: number) {
  if (reach <= 0) return;
  const tube = outBy(tubeOf(hug), reach),
    whole = tubePath(tube),
    [root] = tube.spine;
  // Its thin shadow on the metal.
  c.save();
  c.beginPath();
  c.rect(-PIPE, ROOM.y, 2 * PIPE, ROOM.h);
  c.clip();
  c.translate(0.8, 3);
  c.filter = `blur(${0.7 * DENSE}px)`;
  c.fillStyle = "rgba(10, 6, 28, .5)";
  c.fill(whole);
  c.restore();
  c.fillStyle = TUBE_COLORS.line;
  c.fill(tubePath(tube, { more: 0.95 }));
  c.save();
  c.fillStyle = TUBE_COLORS.skin;
  c.fill(whole);
  c.clip(whole);
  // Light along its top: what is lit is what a copy a little lower leaves.
  c.save();
  c.translate(0, -hug.thick * 0.55);
  c.fillStyle = TUBE_COLORS.lit;
  c.globalAlpha = 0.6;
  c.fill(tubePath(tube, { share: 0.62 }));
  c.restore();
  drawSuckers(c, tube, {
    ...{ from: 0.3, to: 0.97, size: 0.2, apart: 0.85 },
    aside: [-0.5 * hug.way],
  });
  if (!hug.curls) {
    // It turns away from us round the pipe's edge.
    const edge = -hug.way * (PIPE + hug.thick),
      away = c.createLinearGradient(edge, 0, edge + hug.way * 13, 0);
    away.addColorStop(0, `${TUBE_COLORS.line}d0`);
    away.addColorStop(1, `${TUBE_COLORS.line}00`);
    c.fillStyle = away;
    c.fillRect(ROOM.x, ROOM.y, ROOM.w, ROOM.h);
  }
  c.restore();
  sinkInLump(c, root, hug.thick * 2.1);
}
function paint(draw: (c: CanvasRenderingContext2D) => void): Picture {
  const { canvas, c } = newCanvas(ROOM.w * DENSE, ROOM.h * DENSE);
  c.scale(DENSE, DENSE);
  c.translate(-ROOM.x, -ROOM.y);
  draw(c);
  return { canvas, ...ROOM };
}
/** On its way there, and then holding on. */
export interface Hold {
  /** Where its body is on the roof. */
  at: { x: number; y: number };
  /** 1 a flat lump that is dragged, 0 up on its foot. */
  low: number;
  /** 0 no arm is round the pipe yet, 1 all are. */
  clasped: number;
  /** How wide its eye is open. */
  open: number;
}
const HELD: Hold = { at: VENT_PIPE, low: 0, clasped: 1, open: 1.25 };
/** Each arm takes this share of the time that all of them take. */
const ONE_ARM = 0.45;
const reachOf = (clasped: number, i: number) =>
  Math.min(
    1,
    Math.max(0, clasped - (i / (HUGS.length - 1)) * (1 - ONE_ARM)) / ONE_ARM,
  );
/** `looks`: where its eye goes, to the picture's right and down, up to 1. */
export function roundThePipe(
  looks: { x: number; y: number },
  hold: Hold = HELD,
): Thing {
  const pipe = { x: VENT_PIPE.x, y: VENT_PIPE.y, up: 0 },
    at = { x: hold.at.x, y: hold.at.y, up: 0 },
    flat = [1 + 0.22 * hold.low, 1 - 0.5 * hold.low] as const;
  const behind = paint((c) => {
      c.scale(...flat);
      fillInk(c, bodyShape(), BODY);
    }),
    arms = paint((c) =>
      HUGS.forEach((hug, i) => drawHug(c, hug, reachOf(hold.clasped, i))),
    ),
    eye = paint((c) => {
      c.translate(EYE.x * (flat[0] - 1), EYE.y * (flat[1] - 1));
      c.scale(1 / FINE, 1 / FINE);
      drawEye(
        c,
        {
          ...{ x: EYE.x * FINE, y: EYE.y * FINE, eye: EYE.half * FINE },
          ...{ bark: 0, arms: [] },
        },
        { open: hold.open, ...looks },
      );
    });
  return (lens) => [
    shadowUnder(lens, at, [150, 80]),
    upright(lens, behind, { at, layer: -2 }),
    upright(lens, arms, { at: pipe, layer: 2 }),
    upright(lens, eye, { at, layer: 3 }),
  ];
}
