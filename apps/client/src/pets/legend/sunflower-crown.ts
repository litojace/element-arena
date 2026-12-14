/**
 * Sunflower Sovereign's own piece (a Legendary): a round sunflower at the
 * foot of its sprout, a ring of petals round a seeded disc, unlike Lotus
 * Dream's lotus (an Epic) or Aurora Bloom's bloom. It rides the ornament's
 * bone (`accTop`, the rig's "sunturn"): it slowly turns as if to the
 * light, its petals breathing. From behind, its green back.
 */
import type { PetView } from "../pet-art";
import { dark, light } from "../pet-colour";
import { f, turned, type FormPaint, type FormPieces } from "../mythic/kit";

/** Its middle by view (the sprout's foot; art units, before the stand drop). */
export const SUNFLOWER: Record<PetView, [number, number]> = {
  front: [50, 37],
  front3q: [51, 37],
  side: [52, 37],
  back3q: [51, 37],
  back: [50, 37],
};
/** Turned three-quarters or side on, the flower narrows: it faces you less. */
const TURN: Record<PetView, number> = {
  front: 1,
  front3q: 0.78,
  side: 0.5,
  back3q: 0.78,
  back: 1,
};
const PETALS = 14;
const GROW = 1.4;

export function sunflowerCrown(p: FormPaint, view: PetView): FormPieces {
  const { c, line } = p;
  const [x, y] = SUNFLOWER[view];
  const back = view === "back" || view === "back3q";
  const petal = (i: number, len: number, fill: string) => {
    const deg = (360 / PETALS) * i;
    return `<path d="M${x} ${f(y - 4)} Q ${f(x + 2.6)} ${f(y - 4 - len * 0.55)} ${x} ${f(y - 4 - len)} Q ${f(x - 2.6)} ${f(y - 4 - len * 0.55)} ${x} ${f(y - 4)} Z" fill="${fill}" stroke="${line}" stroke-width=".9" stroke-linejoin="round" transform="rotate(${f(deg)} ${x} ${y})"/>`;
  };
  const yellow = "#ffd23f",
    deep = "#f4a722";
  const ring = Array.from({ length: PETALS }, (_, i) =>
    petal(i, i % 2 ? 7.5 : 8.6, i % 2 ? deep : yellow),
  ).join("");
  const face = back
    ? // Its back: a green cup of sepals in the ring of petals.
      `<circle cx="${x}" cy="${y}" r="6.4" fill="${dark(c.accent, 0.1)}" stroke="${line}" stroke-width="1.2"/>` +
      Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2;
        return `<path d="M${x} ${y} L ${f(x + Math.cos(a) * 6)} ${f(y + Math.sin(a) * 6)}" stroke="${light(c.accent, 0.3)}" stroke-width=".8"/>`;
      }).join("")
    : // Its face: a brown disc of seeds.
      `<circle cx="${x}" cy="${y}" r="6.4" fill="#6b3f1d" stroke="${line}" stroke-width="1.2"/>` +
      `<circle cx="${x}" cy="${y}" r="4.4" fill="#8a5326"/>` +
      Array.from({ length: 9 }, (_, i) => {
        const a = i * 2.4,
          rr = 1.1 + (i % 3) * 1.2;
        return `<circle cx="${f(x + Math.cos(a) * rr)}" cy="${f(y + Math.sin(a) * rr)}" r=".55" fill="${dark("#6b3f1d", 0.4)}"/>`;
      }).join("") +
      `<path d="M${f(x - 3.4)} ${f(y - 2.6)} Q ${f(x - 1)} ${f(y - 4.6)} ${f(x + 2)} ${f(y - 3.8)}" fill="none" stroke="#fff" stroke-width=".8" opacity=".5" stroke-linecap="round"/>`;
  // Drawn 1.4 times its parts: a crown that reads at Plaza and fight size.
  const grown = `<g transform="translate(${x} ${y}) scale(${GROW}) translate(${-x} ${-y})">${ring + face}</g>`;
  return { accTop: { over: turned(grown, x, TURN[view]) } };
}
