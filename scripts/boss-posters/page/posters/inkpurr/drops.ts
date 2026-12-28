// The ink his thrown up paws fling off: drops like the ones round his tail, each
// with its thin end back toward the paw it left.
type Spot = { x: number; y: number; unit: number };
/** How far along its way, how far beside it, how large. */
const DROPS = [
  [0.75, -0.18, 0.2],
  [1.2, 0.3, 0.14],
  [1.55, -0.32, 0.12],
  [2.0, 0.06, 0.085],
] as const;
const PEN = 0.055;

function drop(c: CanvasRenderingContext2D, r: number) {
  c.beginPath();
  c.arc(0, 0, r, -Math.PI * 0.68, Math.PI * 0.68);
  c.quadraticCurveTo(-r * 1.1, r * 0.35, -r * 2.3, 0);
  c.quadraticCurveTo(
    -r * 1.1,
    -r * 0.35,
    r * Math.cos(Math.PI * 0.68),
    -r * Math.sin(Math.PI * 0.68),
  );
  c.closePath();
}
export function flung(
  c: CanvasRenderingContext2D,
  paw: Spot,
  [wx, wy]: readonly [number, number],
  many: number,
) {
  const long = Math.hypot(wx, wy),
    [x, y] = [wx / long, wy / long];
  for (const [far, beside, r] of DROPS.slice(0, many)) {
    const at = {
      x: paw.x + paw.unit * (x * far - y * beside),
      y: paw.y + paw.unit * (y * far + x * beside),
    };
    c.save();
    c.translate(at.x, at.y);
    c.scale(paw.unit, paw.unit);
    c.save();
    c.rotate(Math.atan2(y * far + x * beside, x * far - y * beside));
    drop(c, r);
    c.lineJoin = "round";
    c.lineWidth = PEN * 2;
    c.strokeStyle = "#0a0620";
    c.stroke();
    c.fillStyle = "#1d1050";
    c.fill();
    c.restore();
    // The lanterns are on his right, the moonlit mist behind him.
    const shine = c.createRadialGradient(r * 0.2, r * 0.3, 0, 0, 0, r);
    shine.addColorStop(0, "rgb(84 62 184 / 0.85)");
    shine.addColorStop(1, "rgb(84 62 184 / 0)");
    c.fillStyle = shine;
    c.fillRect(-r, -r, r * 2, r * 2);
    c.fillStyle = "#f6f0ff";
    c.beginPath();
    c.ellipse(-r * 0.32, -r * 0.36, r * 0.24, r * 0.15, -0.6, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
}
