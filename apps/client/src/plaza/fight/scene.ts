/**
 * What a frame of the fishing close-up is drawn with: the screen, the
 * moment, and how much may move. Every part of the scene takes this.
 */
export interface Scene {
  w: number;
  h: number;
  /** Seconds, for what moves by itself (slower with Reduce motion). */
  time: number;
  /** Low graphics: the painted scene, the fish, line, rod and gauge. */
  low: boolean;
  /** Reduce motion: calmer (docs/network-performance.md, section 31). */
  calm: boolean;
  /** 0 day .. 1 night (the Plaza's own hour). */
  night: number;
  /** The canvas's pixels per CSS pixel. */
  ratio: number;
}
/** How large the fish and the tackle are drawn: 1 on a phone. */
export const tackleScale = ({ w, h }: Pick<Scene, "w" | "h">) =>
  Math.min(1.9, Math.max(0.95, Math.min(w, h) / 390));

/** `v` wrapped into 0..1. */
export const wrap = (v: number) => ((v % 1) + 1) % 1;

/** Two "#rrggbb" colours mixed (k = 0 is a, 1 is b), as "#rrggbb". */
export function mix(a: string, b: string, k: number) {
  const p = (c: string) =>
    [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const A = p(a),
    B = p(b);
  return (
    "#" +
    A.map((v, i) =>
      Math.round(v + (B[i] - v) * k)
        .toString(16)
        .padStart(2, "0"),
    ).join("")
  );
}

/** A soft disc of light of one colour ("r,g,b"), made once. */
const discs = new Map<string, HTMLCanvasElement>();
export function glow(
  g: CanvasRenderingContext2D,
  rgb: string,
  x: number,
  y: number,
  rx: number,
  ry = rx,
) {
  let d = discs.get(rgb);
  if (!d) {
    d = document.createElement("canvas");
    d.width = d.height = 64;
    const q = d.getContext("2d");
    if (!q) return;
    const gr = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    // Falls off as light does: bright in the middle, a long soft edge.
    for (const [at, a] of [
      [0, 1],
      [0.2, 0.62],
      [0.45, 0.24],
      [0.7, 0.07],
      [1, 0],
    ])
      gr.addColorStop(at, `rgba(${rgb},${a})`);
    q.fillStyle = gr;
    q.fillRect(0, 0, 64, 64);
    discs.set(rgb, d);
  }
  g.drawImage(d, x - rx, y - ry, rx * 2, ry * 2);
}
