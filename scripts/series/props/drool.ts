/** Half as wide as its drop is. */
const ROUND = 1.8;

/** What hangs from the lip of a mouth that sleeps well: a small drop, with a
 *  soft edge, so that nobody takes it for a tooth. */
export function drawDrool(
  c: CanvasRenderingContext2D,
  t: number,
  { x, y }: { x: number; y: number },
  /** How much of it hangs there, 0 to 1. */
  k = 1,
  /** How far it swings from straight down, in radians. */
  swing = 0,
) {
  const long = 5.4 + 1.4 * Math.sin(t * 1.3);
  if (k <= 0) return;
  c.save();
  c.translate(x, y);
  c.rotate(swing);
  c.scale(k, k);
  c.beginPath();
  c.moveTo(-0.8, 0);
  c.quadraticCurveTo(-0.5, long * 0.6, -ROUND, long);
  c.arc(0, long, ROUND, Math.PI, 0, true);
  c.quadraticCurveTo(0.5, long * 0.6, 0.8, 0);
  c.closePath();
  c.fillStyle = "#c9ecff";
  c.fill();
  c.lineWidth = 0.55;
  c.lineJoin = "round";
  c.strokeStyle = "#86b9da";
  c.stroke();
  c.beginPath();
  c.arc(-0.6, long - 0.3, 0.5, 0, 7);
  c.fillStyle = "#fff";
  c.fill();
  c.restore();
}
