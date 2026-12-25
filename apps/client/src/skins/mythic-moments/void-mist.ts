import { smoothstep } from "../../animation/fade-curves";
import { easeOut, lerpColor, mix, span } from "../fx-timing";
import { faded } from "../signature/pens";
import type { G, Stage } from "../signature/shapes";
import type { VoidTone } from "./void-tone";

/** The void's own dark, under its colour. */
const DEEP = 0x07050d;
/** A layer of the mist: how tall it is, how dark, how solid, and how far it
 *  runs out on the floor past the bank's own foot. */
interface Layer {
  tall: number;
  dark: number;
  alpha: number;
  low: number;
}
/** From the haze at its edge to its light heart: the foot of the bank thins
 *  out over the floor and never ends in a line. */
const LAYERS: Layer[] = [
  { tall: 1.09, dark: 0.8, alpha: 0.2, low: 7 },
  { tall: 1.06, dark: 0.82, alpha: 0.3, low: 4.6 },
  { tall: 1.03, dark: 0.84, alpha: 0.5, low: 2.4 },
  { tall: 1, dark: 0.88, alpha: 0.95, low: 0 },
  { tall: 0.74, dark: 0.78, alpha: 0.95, low: -2.5 },
  { tall: 0.48, dark: 0.66, alpha: 0.9, low: -4.5 },
];
const PLAIN_LAYERS: Layer[] = [
  { tall: 1.05, dark: 0.82, alpha: 0.35, low: 4.6 },
  { tall: 1, dark: 0.86, alpha: 0.95, low: 0 },
  { tall: 0.6, dark: 0.7, alpha: 0.9, low: -3.5 },
];

/** The mist that rolls out of the open gate to both sides, along the floor
 *  behind everybody: one low bank a side, thick by the gate and thin at its
 *  end. `from`: when it starts; `gone`: when the last of it has left. */
export function mist(
  g: G,
  s: Stage,
  t: number,
  { from, gone }: { from: number; gone: number },
  tone: VoidTone,
  plain: boolean,
) {
  const out = easeOut(span(t, from, from + 0.65)),
    left = 1 - smoothstep(gone - 0.55, gone, t);
  if (out <= 0 || left <= 0) return;
  const pen = faded(g, left * smoothstep(0, 0.3, out)),
    n = plain ? 24 : 40,
    reach = mix(56, 166, out),
    /** By the gate at its foot, further out behind the next one's ring. */
    foot = (x: number) => mix(-6, -31, smoothstep(66, 122, x));
  for (const way of [-1, 1])
    for (const { tall, dark, alpha, low } of plain ? PLAIN_LAYERS : LAYERS) {
      const line = Array.from({ length: n + 1 }, (_, i) => i / n),
        thin = (q: number) => Math.min(1, (1 - q) * 6 + 0.1),
        head = line.map((q) => {
          const puff =
              Math.abs(Math.sin(q * Math.PI * 5.5 + t * 1.5 + tall * 1.3)) **
              0.6,
            high = (9 + 25 * (1 - q) ** 0.9) * (0.55 + 0.45 * puff) * thin(q);
          return { x: way * q * reach, y: foot(q * reach) - high * tall };
        }),
        hem = line.map((q) => ({
          x: way * q * reach,
          y:
            foot(q * reach) +
            (low + 2.6 * Math.sin(q * Math.PI * 7 - t * 1.2 + tall * 5)) *
              thin(q),
        }));
      pen
        .fillStyle(lerpColor(tone.rune, DEEP, dark), alpha)
        .fillPoints([...head, ...hem.reverse()].map(s.at), true);
    }
}
