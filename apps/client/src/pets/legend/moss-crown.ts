/**
 * Ancient Grove's own piece (a Legendary), beside its own vine cape: a
 * mossy mound at the foot of its sprout with two tiny red-capped mushrooms
 * and a fern curl. They ride the ornament's bone (`accTop`, the rig's
 * "wobble"): they wobble. Worn by no lower rarity (a Rare's mushroom cap
 * is a whole hat; these are two tiny mushrooms in moss).
 */
import type { PetView } from "../pet-art";
import { dark, light } from "../pet-colour";
import { f, turned, type FormPaint, type FormPieces } from "../mythic/kit";

/** The mound's middle by view (the sprout's foot; drawing units). */
export const MOSS: Record<PetView, [number, number]> = {
  front: [50, 34.5],
  front3q: [51, 34.5],
  side: [52, 34.5],
  back3q: [51, 34.5],
  back: [50, 34.5],
};
const TURN: Record<PetView, number> = {
  front: 1,
  front3q: 0.85,
  side: 0.7,
  back3q: 0.85,
  back: 1,
};

function mushroom(x: number, y: number, h: number, line: string) {
  const cap = h * 0.75;
  return (
    `<path d="M${f(x - 1)} ${y} L ${f(x - 0.8)} ${f(y - h)} L ${f(x + 0.8)} ${f(y - h)} L ${f(x + 1)} ${y} Z" fill="#fff4e0" stroke="${line}" stroke-width=".8"/>` +
    `<path d="M${f(x - cap)} ${f(y - h + 0.4)} Q ${x} ${f(y - h - cap * 1.5)} ${f(x + cap)} ${f(y - h + 0.4)} Z" fill="#e63946" stroke="${line}" stroke-width="1" stroke-linejoin="round"/>` +
    `<circle cx="${f(x - cap * 0.35)}" cy="${f(y - h - cap * 0.35)}" r=".7" fill="#fff"/>` +
    `<circle cx="${f(x + cap * 0.4)}" cy="${f(y - h - cap * 0.2)}" r=".55" fill="#fff"/>`
  );
}

export function mossCrown(p: FormPaint, view: PetView): FormPieces {
  const { c, line } = p;
  const [x, y] = MOSS[view];
  const moss = dark(c.accent, 0.05);
  const mound =
    `<path d="M${x - 12} ${y + 1.5} Q ${x - 11} ${y - 4} ${x - 5} ${y - 3.6} Q ${x} ${y - 6} ${x + 5} ${y - 3.6} Q ${x + 11} ${y - 4} ${x + 12} ${y + 1.5} Q ${x} ${y + 4} ${x - 12} ${y + 1.5} Z" fill="${moss}" stroke="${line}" stroke-width="1.2" stroke-linejoin="round"/>` +
    // Tufts of moss.
    [-8, -3, 3, 8]
      .map(
        (dx) =>
          `<path d="M${x + dx - 1.4} ${y - 1.4} q 1.4 -2.4 2.8 0" fill="none" stroke="${light(c.accent, 0.35)}" stroke-width=".8" stroke-linecap="round"/>`,
      )
      .join("");
  const fern = `<path d="M${x + 9} ${y - 2} C ${x + 10} ${y - 8} ${x + 14} ${y - 10} ${x + 13} ${y - 6.5} C ${x + 12.3} ${y - 5} ${x + 11} ${y - 6.4} ${x + 12} ${y - 7.2}" fill="none" stroke="${light(c.accent, 0.15)}" stroke-width="1.3" stroke-linecap="round"/>`;
  const art =
    fern +
    mound +
    mushroom(x - 6.5, y - 2.4, 5.4, line) +
    mushroom(x + 4, y - 3, 4.2, line);
  // A third larger than drawn: it reads at Plaza and fight size.
  const grown = `<g transform="translate(${x} ${y}) scale(1.35) translate(${-x} ${-y})">${art}</g>`;
  return { accTop: { over: turned(grown, x, TURN[view]) } };
}
