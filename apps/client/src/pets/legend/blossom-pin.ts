/**
 * Spring Festival's own piece (a Legendary): a pin of three large blossoms
 * on its crown, out at the side of its head, with three strands of small
 * blossoms and gold beads hanging from it, beside its face in every view
 * (mirrored from behind). The whole pin rides the ornament's bone (`accTop`,
 * the rig's "sway"): it sways.
 */
import type { PetView } from "../pet-art";
import { dark, light } from "../pet-colour";
import { f, type FormPaint, type FormPieces } from "../mythic/kit";

function blossom(x: number, y: number, r: number, fill: string, line: string) {
  const petals = [0, 72, 144, 216, 288]
    .map(
      (d) =>
        `<ellipse cx="${x}" cy="${f(y - r * 0.62)}" rx="${f(r * 0.48)}" ry="${f(r * 0.62)}" fill="${fill}" transform="rotate(${d} ${x} ${y})"/>`,
    )
    .join("");
  return (
    `<g stroke="${line}" stroke-width=".7">${petals}</g>` +
    `<circle cx="${x}" cy="${y}" r="${f(r * 0.3)}" fill="#ffd84d" stroke="${line}" stroke-width=".5"/>`
  );
}

/**
 * Where the pin sits on its crown by view, and which way its strands fall:
 * beside its face, never over it (pet-rig.ts turns it about here: "sway").
 */
export const BLOSSOM_PIN: Record<
  PetView,
  { x: number; y: number; out: 1 | -1 }
> = {
  front: { x: 73, y: 42, out: 1 },
  front3q: { x: 74, y: 42, out: 1 },
  side: { x: 66, y: 40, out: 1 },
  back3q: { x: 30, y: 42, out: -1 },
  back: { x: 27, y: 42, out: -1 },
};
/** Drawn a third larger than its parts: it reads at Plaza and fight size. */
const SCALE = 1.35;

export function blossomPin(p: FormPaint, view: PetView): FormPieces {
  const { c, line } = p;
  const { x, y, out } = BLOSSOM_PIN[view];
  // Three strands of small blossoms, gold beads at their ends.
  const strand = (dx: number, len: number) => {
    const pts = Array.from({ length: 4 }, (_, i) => {
      const t = (i + 1) / 4;
      return [x + dx * t, y + 3 + len * t] as const;
    });
    return (
      `<path d="M${x} ${y + 2} Q ${f(x + dx * 0.6)} ${f(y + len * 0.5)} ${f(x + dx)} ${f(y + 3 + len)}" fill="none" stroke="${dark(c.trim, 0.3)}" stroke-width="1"/>` +
      pts
        .slice(0, 3)
        .map(([px, py], i) =>
          blossom(
            f(px),
            f(py),
            1.9,
            i % 2 ? light(c.trim, 0.4) : c.accent,
            line,
          ),
        )
        .join("") +
      `<circle cx="${f(pts[3]![0])}" cy="${f(pts[3]![1])}" r="1.5" fill="${c.trim}" stroke="${line}" stroke-width=".7"/>`
    );
  };
  const art =
    strand(out * 1, 15) +
    strand(out * 3.5, 19) +
    strand(out * 6, 13) +
    // The cluster: three large blossoms on a gold pin.
    `<path d="M${x - 8} ${y - 6} L ${x + 4} ${y + 1}" stroke="${line}" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M${x - 8} ${y - 6} L ${x + 4} ${y + 1}" stroke="${c.trim}" stroke-width="1.3" stroke-linecap="round"/>` +
    blossom(x - 4, y - 2, 4.4, c.accent, line) +
    blossom(x + 3, y - 4, 3.8, light(c.trim, 0.35), line) +
    blossom(x + 1, y + 2, 3.4, light(c.accent, 0.35), line);
  return {
    accTop: {
      over: `<g transform="translate(${x} ${y}) scale(${SCALE}) translate(${-x} ${-y})">${art}</g>`,
    },
  };
}
