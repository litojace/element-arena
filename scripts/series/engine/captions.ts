/**
 * What is said, and the sounds that matter with the sound off: white words
 * with a black edge and no box behind them.
 */
import { FRAME } from "./camera";
import { clamp, ease } from "./time";

/**
 * Where words may stand. TikTok, Reels and Shorts all draw over the edges,
 * and published sizes disagree, so this keeps inside the strictest set
 * found (Shorts': 288 top, 672 bottom, 192 right, Dec 2026), the same on
 * the left so the words stay in the middle.
 */
export const SAFE = {
  left: 192,
  right: FRAME.width - 192,
  top: 288,
  bottom: FRAME.height - 672,
} as const;

export interface Caption {
  text: string;
  from: number;
  to: number;
  /** The top of its first line's capitals, or the middle of a sound's word. */
  y: number;
  /** The middle of a spoken line's words, if not the picture's. */
  x?: number;
  /** A sound is drawn like a shout: where it stands, its size, its tilt. */
  sound?: {
    x: number;
    size: number;
    tilt: number;
    /** How wide its black edge is, if not as wide as its size asks: dots side
     *  by side would run together into a bar. */
    edge?: number;
  };
  /** It never fades: the film ends with it on the screen. */
  stays?: boolean;
  /** What is said piece by piece comes so too, each in the place it has in the
   *  whole, from when: no joke is read before it is told. */
  pieces?: readonly { text: string; from: number }[];
}
const SIZE = 78;
const LEADING = 1.22;
const FADE_S = 0.12;
export const CAPTION_FONT = "Anton";

const WIDE = SAFE.right - SAFE.left - 24;
/** As small as a caption gets, for a line that is a little too long. */
const SMALLEST = 0.85;

/** Lines no wider than the safe column: where the text itself breaks, or
 *  as even as they can be. */
function linesOf(c: CanvasRenderingContext2D, text: string) {
  const written = text.split("\n");
  if (written.length > 1 || c.measureText(text).width <= WIDE) return written;
  const words = text.split(" ");
  let best: string[] | undefined,
    least = Infinity;
  for (let cut = 1; cut < words.length; cut++) {
    const pair = [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
    const widest = Math.max(...pair.map((l) => c.measureText(l).width));
    if (widest < least) [best, least] = [pair, widest];
  }
  if (!best) throw new Error(`Caption of one word too wide: "${text}"`);
  return best;
}
/** The size at which every line fits. */
function sizeOf(c: CanvasRenderingContext2D, lines: readonly string[]) {
  const widest = Math.max(...lines.map((l) => c.measureText(l).width));
  const k = Math.min(1, WIDE / widest);
  if (k < SMALLEST)
    throw new Error(
      `Caption too wide for the safe column: "${lines.join(" / ")}"`,
    );
  return SIZE * k;
}
/** No font of ours has an arrow: this one is as thick as Anton's stems. */
const ARROW = "→";
function arrowPath(size: number) {
  const path = new Path2D();
  const [long, half, head, wing] = [0.72, 0.075, 0.34, 0.25].map(
    (k) => k * size,
  );
  const y = -0.43 * size;
  path.moveTo(0, y - half);
  path.lineTo(long - head, y - half);
  path.lineTo(long - head, y - wing);
  path.lineTo(long, y);
  path.lineTo(long - head, y + wing);
  path.lineTo(long - head, y + half);
  path.lineTo(0, y + half);
  path.closePath();
  return { path, long };
}
const setType = (c: CanvasRenderingContext2D, size: number) => {
  c.font = `${size}px ${CAPTION_FONT}`;
  c.letterSpacing = `${size * 0.02}px`;
};
function stroked(
  c: CanvasRenderingContext2D,
  text: string,
  size: number,
  edge = size * 0.2,
) {
  if (text.endsWith(ARROW)) {
    const { path, long } = arrowPath(size),
      gap = size * 0.24;
    const words = text.slice(0, -ARROW.length).trimEnd();
    c.save();
    c.translate(-(long + gap) / 2, 0);
    stroked(c, words, size);
    c.translate(c.measureText(words).width / 2 + gap, 0);
    c.stroke(path);
    c.fill(path);
    c.restore();
    return;
  }
  setType(c, size);
  c.lineJoin = "round";
  c.strokeStyle = "#0d0d0f";
  c.lineWidth = edge;
  c.strokeText(text, 0, 0);
  c.fillStyle = "#ffffff";
  c.fillText(text, 0, 0);
}

const wordsOf = (text: string) => text.split(/\s+/);
/** Which piece each word of the whole is in. */
const pieceOfWords = ({ text, pieces }: Caption) =>
  pieces?.flatMap((it, i) => wordsOf(it.text).map(() => i)) ??
  wordsOf(text).map(() => 0);
/** Neighbors with the same `key`, together. */
function runsBy<T>(all: readonly T[], key: (it: T) => number) {
  const runs: { key: number; of: T[] }[] = [];
  for (const it of all) {
    const last = runs.at(-1);
    if (last?.key === key(it)) last.of.push(it);
    else runs.push({ key: key(it), of: [it] });
  }
  return runs;
}
/** Where a line so `wide` begins, its middle at `x`. */
function leftOf(wide: number, x = FRAME.width / 2) {
  const left = x - wide / 2;
  if (left < SAFE.left || left + wide > SAFE.right)
    throw new Error(
      `A caption round ${x} is ${wide.toFixed(0)} wide: it leaves the safe column`,
    );
  return left;
}
/** A caption's lines, each word in its place from the start, and there once
 *  its piece is said. */
function drawSpoken(c: CanvasRenderingContext2D, t: number, it: Caption) {
  setType(c, SIZE);
  const lines = linesOf(c, it.text),
    size = sizeOf(c, lines),
    pieceOf = pieceOfWords(it),
    shown = c.globalAlpha;
  let word = 0;
  setType(c, size);
  lines.forEach((line, i) => {
    const words = wordsOf(line).map((text) => ({
      text,
      piece: pieceOf[word++],
    }));
    const wide = (text: string) => c.measureText(text).width,
      left = leftOf(wide(line), it.x);
    let before = "";
    for (const { key, of } of runsBy(words, (w) => w.piece)) {
      const text = of.map((w) => w.text).join(" "),
        from = it.pieces?.[key].from ?? it.from,
        x = left + wide(before) + wide(text) / 2;
      before += `${text} `;
      if (t < from) continue;
      c.save();
      c.globalAlpha = shown * clamp((t - from + 1 / 30) / FADE_S);
      c.translate(x, it.y + SIZE * (0.86 + i * LEADING));
      stroked(c, text, size);
      c.restore();
    }
  });
}

/** Draws the words due at `t`. */
export function drawCaptions(
  c: CanvasRenderingContext2D,
  t: number,
  captions: readonly Caption[],
) {
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  for (const it of captions) {
    if (t < it.from || t >= it.to) continue;
    c.save();
    c.globalAlpha = clamp(
      Math.min(
        (t - it.from + 1 / 30) / FADE_S,
        it.stays ? 1 : (it.to - t) / FADE_S,
      ),
    );
    if (it.sound) {
      const { x, size, tilt, edge } = it.sound;
      const grow = 0.8 + 0.2 * ease(t, it.from - 0.03, it.from + 0.1);
      c.translate(x, it.y);
      c.rotate(tilt);
      c.scale(grow, grow);
      stroked(c, it.text, size, edge);
    } else drawSpoken(c, t, it);
    c.restore();
  }
  c.restore();
}
