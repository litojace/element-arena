// A clot of lava landing on the wet floor (canvas): its pool, the crown it
// throws up, and the drops off the crown, round ahead and thin behind.
import type { See, Vec } from "../../poster";

type Spot = { x: number; y: number };
export interface Splash {
  /** Where it lands, on the floor. */
  at: Vec;
  /** How far its pool spreads. */
  wide: number;
}
/** Each tongue of its crown: which way round the pool, how high and how far out it gets. */
const CROWN = [
  { round: 195, up: 0.62, out: 1.05 },
  { round: 150, up: 1.05, out: 0.6 },
  { round: 80, up: 1.3, out: 0.15 },
  { round: 35, up: 0.95, out: 0.7 },
  { round: 350, up: 0.5, out: 1.1 },
] as const;
const RIM = "#c2300f",
  HOT = "#ff8a24",
  WHITE_HOT = "#fff2b0";
/** From a thin tail at one spot to a round head at the other, leaning over as it goes. */
function tongue(from: Spot, by: Spot, to: Spot, foot: number, head: number) {
  const shape = new Path2D(),
    steps = 90;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      u = 1 - t,
      wide = foot * u ** 1.6 + head * t ** 4 + head * 0.3;
    shape.moveTo(0, 0);
    shape.arc(
      u * u * from.x + 2 * u * t * by.x + t * t * to.x,
      u * u * from.y + 2 * u * t * by.y + t * t * to.y,
      wide,
      0,
      Math.PI * 2,
    );
  }
  return shape;
}
export function splash(
  c: CanvasRenderingContext2D,
  see: See,
  { at: [x, y, z], wide }: Splash,
) {
  const middle = see([x, y, z]),
    unit = middle.unit * wide,
    pool = (size: number) => {
      const ring = new Path2D();
      for (let deg = 0; deg <= 360; deg += 6) {
        const a = (deg * Math.PI) / 180,
          r =
            wide *
            1.5 *
            size *
            (1 + 0.1 * Math.sin(3 * a + 1) + 0.06 * Math.sin(5 * a)),
          { x: px, y: py } = see([x + r * Math.cos(a), y, z + r * Math.sin(a)]);
        ring.lineTo(px, py);
      }
      return ring;
    },
    crown = (thick: number, way: 1 | -1) =>
      CROWN.flatMap(({ round, up, out }, i) => {
        const a = (round * Math.PI) / 180,
          on = (far: number, high: number) =>
            see([
              x + wide * far * Math.cos(a),
              y + wide * high * way,
              z + wide * far * Math.sin(a),
            ]),
          tip = on(0.6 + out * 0.6, up),
          loose = on(0.6 + out * 1.05, up * 1.5),
          size = unit * (0.13 + 0.03 * (i % 3)),
          drop = new Path2D();
        drop.arc(loose.x, loose.y, size * 0.72 * thick, 0, Math.PI * 2);
        return [
          tongue(
            on(0.3, 0),
            on(0.4 + out * 0.2, up * 0.7),
            tip,
            unit * 0.36 * thick,
            size * thick,
          ),
          drop,
        ];
      });
  c.save();
  c.globalCompositeOperation = "screen";
  const glow = c.createRadialGradient(
    middle.x,
    middle.y,
    0,
    middle.x,
    middle.y,
    unit * 4,
  );
  glow.addColorStop(0, "rgb(255 130 40 / 0.6)");
  glow.addColorStop(1, "rgb(255 80 20 / 0)");
  c.fillStyle = glow;
  c.fillRect(middle.x - unit * 4, middle.y - unit * 4, unit * 8, unit * 8);
  c.restore();
  // Its mirror in the wet floor, then itself.
  for (const way of [-1, 1] as const) {
    c.save();
    c.globalAlpha = way < 0 ? 0.3 : 1;
    for (const [color, size, thick] of [
      [RIM, 1, 1],
      [HOT, 0.88, 0.76],
      [WHITE_HOT, 0.6, 0.4],
    ] as const) {
      c.fillStyle = color;
      if (way > 0) c.fill(pool(size));
      for (const shape of crown(thick, way)) c.fill(shape);
    }
    c.restore();
  }
}
