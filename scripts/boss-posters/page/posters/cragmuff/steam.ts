// The steam he blows from his nose: a short jet to each side, thin where it
// leaves the nostril, swelling as it goes, then rolling up in round heads.
type Spot = { x: number; y: number; unit: number };
interface Puff {
  x: number;
  y: number;
  r: number;
}
const LIT = "255 252 244",
  SHADE = "196 176 164",
  STEPS = 80;
/** The heads it ends in, off its far end: how far on, how far down, how large. */
const HEADS = [
  [0.02, 0.02, 0.13],
  [0.13, -0.05, 0.12],
  [0.05, -0.13, 0.1],
  [-0.08, -0.07, 0.09],
] as const;

function puffsOf(
  { x, y, unit }: Spot,
  side: 1 | -1,
  long: number,
  sink: number,
): Puff[] {
  const at = (out: number, down: number, r: number): Puff => ({
      x: x + side * out * unit,
      y: y + down * unit,
      r: r * unit,
    }),
    drop = sink * long,
    stream = Array.from({ length: STEPS }, (_, i) => {
      const t = i / (STEPS - 1);
      return at(long * t, drop * t ** 0.8, 0.02 + 0.075 * t);
    }),
    heads = HEADS.map(([on, down, r]) => at(long + on, drop + down, r));
  return [...stream, ...heads];
}
/** `side`: -1 to the left, 1 to the right; `long`: how far it shoots;
 *  `sink`: how much of that it falls. */
export function jet(
  c: CanvasRenderingContext2D,
  nostril: Spot,
  side: 1 | -1,
  long: number,
  sink: number,
) {
  const puffs = puffsOf(nostril, side, long, sink),
    // Painted whole on its own sheet, so where puffs overlap it stays one cloud.
    sheet = new OffscreenCanvas(c.canvas.width, c.canvas.height),
    s = sheet.getContext("2d")!;
  s.setTransform(c.getTransform());
  for (const [color, grow, lift] of [
    [SHADE, 1.08, 0],
    [LIT, 0.9, 0.16],
  ] as const)
    for (const { x, y, r } of puffs) {
      const up = y - r * lift,
        soft = s.createRadialGradient(x, up, r * 0.6, x, up, r * grow);
      soft.addColorStop(0, `rgb(${color})`);
      soft.addColorStop(1, `rgb(${color} / 0)`);
      s.fillStyle = soft;
      s.beginPath();
      s.arc(x, up, r * grow, 0, Math.PI * 2);
      s.fill();
    }
  c.save();
  c.resetTransform();
  c.globalAlpha = 0.88;
  c.drawImage(sheet, 0, 0);
  c.restore();
}
