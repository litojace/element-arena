// Rain across the picture: thin, slanted, nearer drops longer.
const dice = (n: number) => {
  const v = Math.sin(n * 78.2 + 12.9) * 43758.5453;
  return v - Math.floor(v);
};
/** Drops a square of the picture's height. */
const DROPS = 150;
/** How far aside it is blown for each unit it falls, to the left: the way the wheel turns. */
export const SLANT = 0.34;
/** A round place no streak crosses, so a face stays clear: in the canvas's pixels. */
export interface Clear {
  x: number;
  y: number;
  r: number;
}
export function rain(
  c: CanvasRenderingContext2D,
  [w, h]: [number, number],
  clear: readonly Clear[],
) {
  const { width, height } = c.canvas,
    many = Math.round((DROPS * w) / h);
  c.save();
  c.globalCompositeOperation = "screen";
  c.lineCap = "round";
  for (let i = 0; i < many; i++) {
    const near = dice(i) ** 2.2,
      x = dice(i + 500) * width * 1.25,
      y = dice(i + 900) * height * 1.1 - height * 0.08,
      long = height * (0.025 + 0.085 * near),
      end = { x: x - long * SLANT, y: y + long },
      crosses = clear.some(
        (o) =>
          Math.hypot(o.x - (x + end.x) / 2, o.y - (y + end.y) / 2) <
          o.r + long / 2,
      );
    if (crosses) continue;
    const streak = c.createLinearGradient(x, y, end.x, end.y),
      tint = x < width / 2 ? "255 226 170" : "190 222 255";
    streak.addColorStop(0, `rgb(${tint} / 0)`);
    streak.addColorStop(1, `rgb(${tint} / ${0.16 + 0.3 * near})`);
    c.strokeStyle = streak;
    c.lineWidth = height * (0.0008 + 0.0016 * near);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(end.x, end.y);
    c.stroke();
  }
  c.restore();
}
