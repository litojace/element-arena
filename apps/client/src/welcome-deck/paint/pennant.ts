/**
 * The ship's pennant in the wind, as a row of frames: the cloth is painted
 * once, flat, and each frame bends it into a wave that runs from the staff to
 * the tip, its folds lit and shaded by how they turn. The last frame leads
 * back into the first.
 */
import type { Ctx } from "../../story/comic/scenery/paint/brush";
import type { ScenePicture } from "../../story/comic/scenery/paint/scene-picture";
import { PENNANT_FRAMES, PICTURES } from "../layout";
import { bent, C, type P, px, py, UNIT } from "./deck-pen";

/** Where the cloth is tied to the staff, how long it is, how high there. */
const STAFF = -232,
  TOP = 292,
  LONG = 58,
  HIGH = 22;
/** Pixels a frame unit it is saved at, and how much finer the flat cloth is. */
const SCALE = 1.1,
  FINER = 3;
const BOX = PICTURES.pennant;
const TURN = Math.PI * 2;

/** The cloth pulled flat. */
function cloth(c: Ctx) {
  const middle = TOP - HIGH / 2;
  bent(
    c,
    [STAFF, TOP],
    [[[STAFF + LONG, middle]], [[STAFF, TOP - HIGH]], [[STAFF, TOP]]],
    C.cloth.rose,
    { line: 2.4, grain: 0.4, seed: 141 },
  );
  // A star on it: no words, no letters.
  const at = (k: number): P => {
    const a = Math.PI / 2 + (k * Math.PI) / 5,
      d = k % 2 ? 2.4 : 5.6;
    return [STAFF + 12 + Math.cos(a) * d, middle + Math.sin(a) * d];
  };
  bent(
    c,
    at(0),
    Array.from({ length: 9 }, (_, k) => [at(k + 1)] as const),
    C.cream,
    { line: 1.6, grain: 0.1 },
  );
}

/** How far the cloth is off its line, in deck units: `along` 0 at the staff,
 *  1 at the tip; `turn` 0 to 1 through the loop. Tied, it can't move there. */
export function wave(along: number, turn: number) {
  const free = Math.min(1, along * 1.5) * (0.45 + 0.55 * along);
  return (
    free *
    (4.6 * Math.sin(TURN * (1.25 * along - turn)) +
      1.3 * Math.sin(TURN * (2.4 * along - 2 * turn) + 0.9))
  );
}

/** A canvas of one frame, drawn to in deck units. */
function flatCloth() {
  const canvas = document.createElement("canvas");
  const k = SCALE * FINER;
  canvas.width = Math.round(BOX.w * UNIT * k);
  canvas.height = Math.round(BOX.h * UNIT * k);
  const c = canvas.getContext("2d");
  if (!c)
    throw new Error(`pennant: no 2D context, ${canvas.width}×${canvas.height}`);
  c.scale(k, k);
  c.translate(-px(BOX.x), -py(BOX.up + BOX.h));
  cloth(c);
  return canvas;
}

/** One frame, at the canvas's origin: the flat cloth bent column by column. */
function frame(c: Ctx, flat: HTMLCanvasElement, turn: number) {
  const { width, height } = flat;
  const step = (BOX.w * UNIT) / width,
    high = BOX.h * UNIT;
  const tied = (STAFF - BOX.x) * UNIT;
  let x = 0;
  for (let column = 0; column < width; column++) {
    const along = (column * step - tied) / (LONG * UNIT);
    const off = along > 0 ? wave(along, turn) : 0;
    const next = along > 0 ? wave(along + 0.01, turn) : 0;
    const slope = (next - off) / (0.01 * LONG);
    // As long as when it hung flat: a steep fold takes less room across.
    const wide = step / Math.hypot(1, slope);
    c.drawImage(
      flat,
      ...([column, 0, 1, height] as const),
      ...([x, -off * UNIT, wide + step * 0.6, high] as const),
    );
    // The sun is low on the right: a fold that falls away from it is darker.
    c.fillStyle =
      slope > 0
        ? `rgba(74, 30, 84, ${Math.min(0.42, slope * 0.62)})`
        : `rgba(255, 240, 214, ${Math.min(0.4, -slope * 0.55)})`;
    c.globalCompositeOperation = "source-atop";
    c.fillRect(x, 0, wide, high);
    c.globalCompositeOperation = "source-over";
    x += wide;
  }
}

export const pennant: ScenePicture = {
  w: BOX.w * UNIT * PENNANT_FRAMES,
  h: BOX.h * UNIT,
  scale: SCALE,
  paint(c) {
    const flat = flatCloth();
    for (let i = 0; i < PENNANT_FRAMES; i++) {
      c.save();
      c.translate(i * BOX.w * UNIT, 0);
      frame(c, flat, i / PENNANT_FRAMES);
      c.restore();
    }
  },
};
