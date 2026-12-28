/** What hangs from the corner of a mouth that sleeps well. */
export function drawDrool(
  c: CanvasRenderingContext2D,
  t: number,
  { x, y }: { x: number; y: number },
  /** How much of it hangs there, 0 to 1. */
  k = 1,
  /** How far it swings from straight down, in radians. */
  swing = 0,
) {
  const long = 9 + 3 * Math.sin(t * 1.3);
  if (k <= 0) return;
  c.save();
  c.translate(x, y);
  c.rotate(swing);
  c.scale(k, k);
  c.beginPath();
  c.moveTo(-1.6, 0);
  c.quadraticCurveTo(-1.2, long * 0.6, -2.6, long);
  c.arc(0, long, 2.7, Math.PI, 0, true);
  c.quadraticCurveTo(1.2, long * 0.6, 1.6, 0);
  c.closePath();
  c.fillStyle = "#c9ecff";
  c.fill();
  c.lineWidth = 0.9;
  c.lineJoin = "round";
  c.strokeStyle = "#3f6f96";
  c.stroke();
  c.beginPath();
  c.arc(-0.9, long - 0.4, 0.8, 0, 7);
  c.fillStyle = "#fff";
  c.fill();
  c.restore();
}
