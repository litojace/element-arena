import { dot, flat, line } from "../../../../champion-redesign/kit";

/**
 * An old round coin with a square hole, round (0, 0), and no writing on it:
 * the four bars stand where the characters were.
 */
export const coin = (r: number, { gold, lit, deep }: CoinTones) => {
  const h = r * 0.3,
    n = (v: number) => +v.toFixed(2);
  return (
    dot(0.4, 0.6, r + 0.5, r + 0.5, deep, 0.6) +
    dot(0, 0, r, r, gold) +
    `<circle r="${n(r * 0.84)}" fill="none" stroke="${lit}" stroke-width="${n(r * 0.14)}"/>` +
    flat(`M${n(-h)} ${n(-h)}H${n(h)}V${n(h)}H${n(-h)}Z`, deep) +
    line(
      `M0 ${n(-r * 0.62)}V${n(-r * 0.44)}M0 ${n(r * 0.44)}V${n(r * 0.62)}M${n(-r * 0.62)} 0H${n(-r * 0.44)}M${n(r * 0.44)} 0H${n(r * 0.62)}`,
      deep,
      n(r * 0.16),
      0.8,
    )
  );
};
export interface CoinTones {
  gold: string;
  lit: string;
  deep: string;
}
