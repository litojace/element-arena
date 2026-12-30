/**
 * What jumps in the finished pictures where one shot takes over from another
 * with no cut to be seen: a prop's angle, a mouth, a line of ink. Checks that
 * follow joints (check-trembles, check-seams) don't see those. Both sides are
 * held against the frames beside them, square by square.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { FRAME } from "./engine/camera";

/** Squares of so many of the picture's pixels. */
const SQUARE = 12,
  GRID = { wide: FRAME.width / SQUARE, high: FRAME.height / SQUARE } as const;
/** Frames looked at on each side. */
export const BESIDE = 3;
/** Of 255, a square's change that is seen, and so many times what it changes
 *  by from any frame beside it to the next. */
const SEEN = 14,
  AS_MUCH = 2;
/** More of the picture than this changes only at a cut. */
const CUT = 0.3;

/** One frame: red, green and blue of each square, row by row. */
export type Squares = Uint8Array;
export interface Jump {
  /** In the picture's pixels. */
  from: { x: number; y: number };
  to: { x: number; y: number };
  squares: number;
  much: number;
}
const changeAt = (a: Squares, b: Squares, square: number) =>
  Math.max(
    ...[0, 1, 2].map((i) => Math.abs(a[square * 3 + i] - b[square * 3 + i])),
  );

/** Squares that touch are one jump. */
function joinedUp(jumping: Map<number, number>, wide: number): Jump[] {
  const left = new Set(jumping.keys()),
    all: Jump[] = [];
  for (const start of left) {
    left.delete(start);
    const group = [start];
    for (const it of group)
      for (const dy of [-1, 0, 1])
        for (const dx of [-1, 0, 1]) {
          const x = (it % wide) + dx,
            next = it + dy * wide + dx;
          if (x >= 0 && x < wide && left.delete(next)) group.push(next);
        }
    const xs = group.map((it) => it % wide),
      ys = group.map((it) => Math.floor(it / wide));
    all.push({
      from: { x: Math.min(...xs) * SQUARE, y: Math.min(...ys) * SQUARE },
      to: {
        x: (Math.max(...xs) + 1) * SQUARE,
        y: (Math.max(...ys) + 1) * SQUARE,
      },
      squares: group.length,
      much: Math.max(...group.map((it) => jumping.get(it)!)),
    });
  }
  return all.sort((a, b) => b.squares - a.squares);
}
/** `frames` are BESIDE before the change of shots and as many after it.
 *  None at a cut: the whole picture is another one. */
export function pictureJumps(
  frames: readonly Squares[],
  wide: number = GRID.wide,
): Jump[] | undefined {
  const squares = frames[0].length / 3,
    border = frames.length / 2,
    jumping = new Map<number, number>();
  let changed = 0;
  for (let square = 0; square < squares; square++) {
    const steps = frames
        .slice(1)
        .map((now, i) => changeAt(frames[i], now, square)),
      [over] = steps.splice(border - 1, 1);
    if (over < SEEN) continue;
    changed++;
    if (over >= AS_MUCH * Math.max(...steps)) jumping.set(square, over);
  }
  return changed > CUT * squares ? undefined : joinedUp(jumping, wide);
}
/** The squares of some frames' files, in their order. */
export function squaresOf(files: readonly string[]): Squares[] {
  const folder = mkdtempSync(join(tmpdir(), "seam-pictures-")),
    list = join(folder, "frames.txt");
  try {
    writeFileSync(
      list,
      files.map((it) => `file '${it}'\nduration 1`).join("\n"),
    );
    const raw = execFileSync(
        "ffmpeg",
        [
          ...["-v", "error", "-f", "concat", "-safe", "0", "-i", list],
          ...["-vf", `scale=${GRID.wide}:${GRID.high}:flags=area`],
          ...["-fps_mode", "passthrough", "-pix_fmt", "rgb24"],
          ...["-f", "rawvideo", "-"],
        ],
        { maxBuffer: 1 << 26 },
      ),
      size = GRID.wide * GRID.high * 3;
    if (raw.length !== size * files.length)
      throw new Error(
        `${raw.length / size} pictures read of ${files.length}, from ${files[0]} on`,
      );
    return files.map((_, i) => raw.subarray(i * size, (i + 1) * size));
  } finally {
    rmSync(folder, { recursive: true });
  }
}
