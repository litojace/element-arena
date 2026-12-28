// Snoozaku's snore: a long soft gust out of its mouth, wider as it goes, with a
// few lines that curl at their ends; and the ways the dreams have come.
import type { Spot } from "../inkpurr/smoke";
type Pen = CanvasRenderingContext2D;
const MIST = "226 234 255";

/** From its mouth to where it has got to, `wide` there. */
export function snore(c: Pen, from: Spot, to: Spot, wide: number) {
  const dx = to.x - from.x,
    dy = to.y - from.y,
    long = Math.hypot(dx, dy),
    at = (k: number, side: number) => ({
      x: from.x + dx * k - (dy / long) * side * wide * k ** 0.8,
      y: from.y + dy * k + (dx / long) * side * wide * k ** 0.8,
    });
  c.save();
  for (let i = 0; i < 70; i++) {
    const k = (i + 1) / 70,
      side = Math.sin(i * 2.4) * 0.5,
      { x, y } = at(k, side),
      r = wide * (0.1 + 0.55 * k),
      soft = c.createRadialGradient(x, y, 0, x, y, r);
    soft.addColorStop(0, `rgb(${MIST} / ${0.3 * (1 - k * 0.85)})`);
    soft.addColorStop(1, `rgb(${MIST} / 0)`);
    c.fillStyle = soft;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  c.lineCap = "round";
  const way = Math.atan2(dy, dx);
  for (const [side, start, end, curl] of [
    [-0.8, 0.42, 0.78, 1],
    [-0.3, 0.3, 0.92, 1],
    [0.28, 0.36, 0.84, -1],
    [0.8, 0.46, 0.72, -1],
  ]) {
    const steps = 40,
      r = wide * 0.17,
      tip = at(end, side),
      // The curl turns outward, away from the gust's middle.
      out = way + (curl * -Math.PI) / 2,
      middle = { x: tip.x + Math.cos(out) * -r, y: tip.y + Math.sin(out) * -r };
    c.beginPath();
    for (let i = 0; i <= steps; i++) {
      const p = at(start + ((end - start) * i) / steps, side);
      if (i) c.lineTo(p.x, p.y);
      else c.moveTo(p.x, p.y);
    }
    c.arc(middle.x, middle.y, r, out, out + curl * 4, curl < 0);
    c.lineWidth = wide * 0.045;
    c.strokeStyle = `rgb(${MIST} / 0.8)`;
    c.stroke();
  }
  c.restore();
}
/** Behind something thrown: three lines along the way it came, thin at their far ends. */
export function flew(c: Pen, from: Spot, over: Spot, to: Spot, large: number) {
  c.save();
  for (const [side, start] of [
    [-0.32, 0.42],
    [0.02, 0.26],
    [0.34, 0.5],
  ]) {
    const steps = 36,
      end = 0.8;
    for (let i = 0; i < steps; i++) {
      const spot = (k: number) => {
          const u = 1 - k;
          return {
            x: u * u * from.x + 2 * u * k * over.x + k * k * to.x,
            y:
              u * u * from.y +
              2 * u * k * over.y +
              k * k * to.y +
              side * large * k,
          };
        },
        k = start + ((end - start) * i) / steps,
        a = spot(k),
        b = spot(k + (end - start) / steps),
        into = i / steps;
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(b.x, b.y);
      c.lineWidth = large * 0.05 * into + 0.5;
      c.strokeStyle = `rgb(${MIST} / ${0.75 * into})`;
      c.stroke();
    }
  }
  c.restore();
}
