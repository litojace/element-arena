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
  /** A sound is drawn like a shout: where it stands, its size, its tilt. */
  sound?: { x: number; size: number; tilt: number };
}
const SIZE = 78;
const LEADING = 1.22;
const FADE_S = 0.12;
export const CAPTION_FONT = "Anton";

/** Lines no wider than the safe column, as even as they can be. */
function linesOf(c: CanvasRenderingContext2D, text: string) {
  const wide = SAFE.right - SAFE.left - 24;
  if (c.measureText(text).width <= wide) return [text];
  const words = text.split(" ");
  let best: string[] | undefined,
    least = Infinity;
  for (let cut = 1; cut < words.length; cut++) {
    const pair = [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
    const widest = Math.max(...pair.map((l) => c.measureText(l).width));
    if (widest < least) [best, least] = [pair, widest];
  }
  if (!best || least > wide)
    throw new Error(`Caption too wide for the safe column: "${text}"`);
  return best;
}
function stroked(c: CanvasRenderingContext2D, text: string, size: number) {
  c.font = `${size}px ${CAPTION_FONT}`;
  c.letterSpacing = `${size * 0.02}px`;
  c.lineJoin = "round";
  c.strokeStyle = "#0d0d0f";
  c.lineWidth = size * 0.2;
  c.strokeText(text, 0, 0);
  c.fillStyle = "#ffffff";
  c.fillText(text, 0, 0);
}

/** Draws the words due at `t`; says where they stood, for the checks. */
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
      Math.min((t - it.from + 1 / 30) / FADE_S, (it.to - t) / FADE_S),
    );
    if (it.sound) {
      const { x, size, tilt } = it.sound;
      const grow = 0.8 + 0.2 * ease(t, it.from - 0.03, it.from + 0.1);
      c.translate(x, it.y);
      c.rotate(tilt);
      c.scale(grow, grow);
      stroked(c, it.text, size);
    } else {
      c.font = `${SIZE}px ${CAPTION_FONT}`;
      c.letterSpacing = `${SIZE * 0.02}px`;
      linesOf(c, it.text).forEach((line, i) => {
        c.save();
        c.translate(FRAME.width / 2, it.y + SIZE * (0.86 + i * LEADING));
        stroked(c, line, SIZE);
        c.restore();
      });
    }
    c.restore();
  }
  c.restore();
}
