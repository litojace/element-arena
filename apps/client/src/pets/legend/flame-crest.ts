/**
 * Inferno Mane's own piece (a Legendary), over its own flame mane: three
 * flame tongues rising from its crown, its tallest in the middle. They
 * ride the ornament's bone on its head (`accTop`, the rig's "flicker"):
 * they flicker. From behind, its head is behind its quills and the flames'
 * feet with it: only their tips show over them.
 */
import type { PetView } from "../pet-art";
import { f, turned, type FormPaint, type FormPieces } from "../mythic/kit";
import type { HeadAnchor } from "./winged-helm";

export function flameCrest(
  p: FormPaint,
  view: PetView,
  h: HeadAnchor,
): FormPieces {
  const { line, id } = p;
  const x = h.x,
    y = h.y + 2;
  const fill = `url(#${id("crest")})`;
  /**
   * A flame tongue from (x + dx, y): `tall` high, its tip leaning `lean`,
   * S-curved up each side; a paler core inside it.
   */
  const tongue = (dx: number, tall: number, lean: number, w = 5) => {
    const x0 = x + dx,
      T = tall,
      L = lean;
    const d = (k: number) =>
      `M${f(x0 - w * k)} ${y} ` +
      `C ${f(x0 - w * 1.4 * k)} ${f(y - 0.45 * T * k)} ${f(x0 + L * 0.2 - 2.5 * k)} ${f(y - 0.6 * T * k)} ${f(x0 + L * 0.5 * k - 1 * k)} ${f(y - 0.8 * T * k)} ` +
      `C ${f(x0 + L * 0.7 * k - 0.5 * k)} ${f(y - 0.9 * T * k)} ${f(x0 + L * k)} ${f(y - 0.95 * T * k)} ${f(x0 + L * 1.1 * k)} ${f(y - T * k)} ` +
      `C ${f(x0 + L * 0.9 * k + 2.2 * k)} ${f(y - 0.82 * T * k)} ${f(x0 + 3.2 * k)} ${f(y - 0.7 * T * k)} ${f(x0 + w * 0.92 * k)} ${f(y - 0.42 * T * k)} ` +
      `C ${f(x0 + w * 1.1 * k)} ${f(y - 0.2 * T * k)} ${f(x0 + w * k)} ${f(y - 0.05 * T * k)} ${f(x0 + w * k)} ${y} Z`;
    return (
      `<path d="${d(1)}" fill="${fill}" stroke="${line}" stroke-width="1.2" stroke-linejoin="round"/>` +
      // Its white-hot core, up towards its tip.
      `<path d="${d(0.5)}" fill="#fffbe6" opacity=".8" transform="translate(${f(L * 0.3)} ${f(-0.32 * T)})"/>`
    );
  };
  const art =
    `<defs><linearGradient id="${id("crest")}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff4d1f"/><stop offset=".45" stop-color="#ffb703"/><stop offset=".8" stop-color="#fff1a8"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs>` +
    // Uneven, leaning: the tallest a little off the middle.
    tongue(-7.5, 11, -3, 4) +
    tongue(7, 13, 3.5, 4.4) +
    tongue(-2.5, 16, -1.5, 4.6) +
    tongue(2.5, 21, 2, 5) +
    // The gold circlet they rise from: what makes them a crest, not more mane.
    `<path d="M${f(x - 10)} ${f(y + 1)} Q ${x} ${f(y - 3)} ${f(x + 10)} ${f(y + 1)} L ${f(x + 10)} ${f(y + 3.6)} Q ${x} ${f(y - 0.4)} ${f(x - 10)} ${f(y + 3.6)} Z" fill="#ffd166" stroke="${line}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<circle cx="${x}" cy="${f(y + 0.2)}" r="1.6" fill="#ff4d2e" stroke="${line}" stroke-width=".7"/>`;
  const k = view === "front" || view === "back" ? 1 : 0.85;
  // A third larger than drawn: fire, not quills, at fight size.
  const grown = `<g transform="translate(${x} ${y}) scale(1.3) translate(${-x} ${-y})">${art}</g>`;
  const crest = turned(grown, x, k);
  if (view === "back" || view === "back3q") return { accTop: { under: crest } };
  return { accTop: { over: crest } };
}
