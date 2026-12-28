// Rain across the picture: thin, slanted, nearer drops longer.
const dice = (n: number) => {
  const v = Math.sin(n * 78.2 + 12.9) * 43758.5453;
  return v - Math.floor(v);
};
/** Drops a square of the picture's height. */
const DROPS = 150;
export function rain(c: CanvasRenderingContext2D, [w, h]: [number, number]) {
  const { width, height } = c.canvas,
    many = Math.round((DROPS * w) / h);
  c.save();
  c.globalCompositeOperation = "screen";
  c.lineCap = "round";
  for (let i = 0; i < many; i++) {
    const near = dice(i) ** 2.2,
      x = dice(i + 500) * width * 1.1,
      y = dice(i + 900) * height * 1.1 - height * 0.08,
      long = height * (0.025 + 0.085 * near),
      end = { x: x - long * 0.2, y: y + long },
      streak = c.createLinearGradient(x, y, end.x, end.y),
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
