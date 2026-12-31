// A drop of ink that has just let go of his paw, falling straight down.
type Seen = { x: number; y: number; unit: number };
const PEN = 0.05;

/** `r`: how large, in the scene's units. The lantern lights it from below. */
export function falling(
  c: CanvasRenderingContext2D,
  { x, y, unit }: Seen,
  r: number,
) {
  c.save();
  c.translate(x, y);
  c.scale(unit, unit);
  c.beginPath();
  c.arc(0, 0, r, -Math.PI * 0.18, Math.PI * 1.18);
  c.quadraticCurveTo(-r * 0.35, -r * 1.1, 0, -r * 2.3);
  c.quadraticCurveTo(
    r * 0.35,
    -r * 1.1,
    r * Math.cos(Math.PI * 0.18),
    -r * Math.sin(Math.PI * 0.18),
  );
  c.closePath();
  c.lineJoin = "round";
  c.lineWidth = PEN * 2;
  c.strokeStyle = "#0a0620";
  c.stroke();
  const ink = c.createLinearGradient(0, -r * 1.6, 0, r);
  ink.addColorStop(0, "#35196a");
  ink.addColorStop(1, "#a24fae");
  c.fillStyle = ink;
  c.fill();
  c.fillStyle = "#fff0e2";
  c.beginPath();
  c.ellipse(-r * 0.34, -r * 0.1, r * 0.2, r * 0.32, 0.2, 0, Math.PI * 2);
  c.fill();
  c.restore();
}
