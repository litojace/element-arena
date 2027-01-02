/** Shadopus behind the vent pipe, which is much too thin for it: its soft body
 *  and one wide eye behind, its arms round the pipe in a tight hug. */
import { newCanvas, type Picture } from "../../../engine/paint";
import { mix } from "../../../engine/time";
import { drawEye } from "../../../props/ink-eye";
import { CM } from "../../ep2/kitchen/surfaces";
import { VENT_PIPE } from "../roof-map";
import { shadowUnder, upright, type Thing } from "../roof/placed-art";
import { fillInk, sinkInLump } from "./ink-lump";
import {
  bezier,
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
  EYE = { x: 35, y: -77, half: 12.5 } as const,
  /** So far to the left of that it is while it lies low. */
  EYE_IN = 38,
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
/** Seven, one over the other, from one side and the other: each is seen whole,
 *  so that they can be counted. In the order in which they close. */
const HUGS: readonly Hug[] = [
  { way: 1, from: 55, to: 51, thick: 4.3 },
  { way: -1, from: 25, to: 21, thick: 4.4 },
  { way: -1, from: 76, to: 72, thick: 4, curls: true },
  { way: 1, from: 35, to: 31, thick: 4.3 },
  { way: -1, from: 65, to: 62, thick: 4.1 },
  { way: 1, from: 14, to: 11, thick: 4.4 },
  { way: -1, from: 45, to: 41, thick: 4.3 },
];
export const HUGGERS = HUGS.length;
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
    wide = 5.4;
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
function paint(
  draw: (c: CanvasRenderingContext2D) => void,
  room: typeof ROOM | typeof KEYS_ROOM = ROOM,
): Picture {
  const { canvas, c } = newCanvas(room.w * DENSE, room.h * DENSE);
  c.scale(DENSE, DENSE);
  c.translate(-room.x, -room.y);
  draw(c);
  return { canvas, ...room };
}
/** The eighth, out of its side to our right: it has the ring of keys on its
 *  curled tip, and something pulls them. */
export interface KeysArm {
  /** As large as they are to be, in cm about their ring. */
  art: Picture;
  /** How they hang, in degrees: 0 straight down, -90 straight out to our right. */
  swings: number;
  /** 0 pulled out long, 1 held close, the tip all the way round the ring. */
  grip: number;
}
const KEYS_ROOM = { x: 0, y: -130, w: 190, h: 140 } as const,
  KEYS_ARM = {
    root: [42, -40],
    /** The ring, pulled out and held close. */
    out: [86, -98],
    close: [72, -88],
    half: [6.6, 3],
    curl: { wide: 5, turns: [0.7, 1.9] },
  } as const;
function drawKeysArm(
  c: CanvasRenderingContext2D,
  { art, swings, grip }: KeysArm,
  flat: readonly [number, number],
) {
  const { root, out, close, half, curl } = KEYS_ARM,
    from: Pt = [root[0] * flat[0], root[1] * flat[1]],
    [x, y] = [mix(out[0], close[0], grip), mix(out[1], close[1], grip)],
    // (Its line ends under the ring, and goes on round it.)
    under: Pt = [x, y + curl.wide],
    sags = 10 + 12 * grip,
    way = bezier(
      from,
      [from[0] + 22, from[1] + sags],
      [under[0] - 12, under[1] + 18],
      under,
    ),
    turns = mix(curl.turns[0], curl.turns[1], grip),
    tube: Tube = {
      spine: evenly([
        ...Array.from({ length: 40 }, (_, i) => way(i / 39)),
        ...Array.from({ length: 50 }, (_, i): Pt => {
          const k = (i + 1) / 50,
            turn = Math.PI / 2 - k * turns * Math.PI * 2,
            r = curl.wide * (1 - 0.35 * k);
          return [x + Math.cos(turn) * r, y + Math.sin(turn) * r];
        }),
      ]),
      half: (k) => mix(half[0], half[1], k ** 0.8),
    };
  c.save();
  c.translate(x, y);
  c.rotate((swings * Math.PI) / 180);
  c.drawImage(art.canvas, art.x, art.y, art.w, art.h);
  c.restore();
  const whole = tubePath(tube);
  c.fillStyle = TUBE_COLORS.line;
  c.fill(tubePath(tube, { more: 0.95 }));
  c.save();
  c.fillStyle = TUBE_COLORS.skin;
  c.fill(whole);
  c.clip(whole);
  c.translate(0, -half[1]);
  c.globalAlpha = 0.6;
  c.fillStyle = TUBE_COLORS.lit;
  c.fill(tubePath(tube, { share: 0.5 }));
  c.restore();
  sinkInLump(c, tube.spine[0], half[0] * 2.4);
}

/** On its way there, and then holding on. */
export interface Hold {
  /** Where its body is on the roof. */
  at: { x: number; y: number };
  /** 1 a flat lump that is dragged, 0 up on its foot. */
  low: number;
  /** How far round the pipe each of its arms is, up to 1. */
  arms: readonly number[];
  /** How wide its eye is open. */
  open: number;
  keys: KeysArm;
  /** The pipe, and what is round it, leans over by so many degrees. */
  leans: number;
}
/** `looks`: where its eye goes, to the picture's right and down, up to 1. */
export function roundThePipe(
  looks: { x: number; y: number },
  { low, arms, open, keys, leans, ...hold }: Hold,
): Thing {
  if (arms.length !== HUGGERS)
    throw new Error(`The pipe: ${arms.length} arms told, it has ${HUGGERS}`);
  const pipe = { x: VENT_PIPE.x, y: VENT_PIPE.y, up: 0 },
    at = { ...hold.at, up: 0 },
    flat = [1 + 0.22 * low, 1 - 0.5 * low] as const;
  const behind = paint((c) => {
      c.scale(...flat);
      fillInk(c, bodyShape(), BODY);
    }),
    round = paint((c) => HUGS.forEach((hug, i) => drawHug(c, hug, arms[i]))),
    eighth = paint((c) => drawKeysArm(c, keys, flat), KEYS_ROOM),
    eye = paint((c) => {
      c.translate(EYE.x * (flat[0] - 1) - EYE_IN * low, EYE.y * (flat[1] - 1));
      c.scale(1 / FINE, 1 / FINE);
      drawEye(
        c,
        {
          ...{ x: EYE.x * FINE, y: EYE.y * FINE, eye: EYE.half * FINE },
          ...{ bark: 0, arms: [] },
        },
        { open, ...looks },
      );
    });
  return (lens) => [
    shadowUnder(lens, at, [150, 80]),
    upright(lens, behind, { at, layer: -2, moves: true }),
    upright(lens, round, { at: pipe, layer: 2, turn: leans, moves: true }),
    // (Behind the pipe, as all of it is: it is dragged along there.)
    upright(lens, eighth, { at, layer: -1.5, moves: true }),
    upright(lens, eye, { at, layer: -1, moves: true }),
  ];
}
