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
  const { c, line, id } = p;
  const x = h.x,
    y = h.y + 2;
  const fill = `url(#${id("crest")})`;
  const tongue = (dx: number, tall: number, lean: number) =>
    `<path d="M${f(x + dx - 4)} ${y} C ${f(x + dx - 5)} ${f(y - tall * 0.5)} ${f(x + dx + lean - 1)} ${f(y - tall * 0.7)} ${f(x + dx + lean)} ${f(y - tall)} C ${f(x + dx + lean + 2.4)} ${f(y - tall * 0.6)} ${f(x + dx + 5)} ${f(y - tall * 0.4)} ${f(x + dx + 4)} ${y} Z" fill="${fill}" stroke="${line}" stroke-width="1.2" stroke-linejoin="round"/>`;
  const art =
    `<defs><linearGradient id="${id("crest")}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c.trim}"/><stop offset=".5" stop-color="#fff1a8"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs>` +
    tongue(-6.5, 14, -2.5) +
    tongue(6.5, 14, 2.5) +
    tongue(0, 21, 1) +
    // The gold circlet they rise from: what makes them a crest, not more mane.
    `<path d="M${f(x - 10)} ${f(y + 1)} Q ${x} ${f(y - 3)} ${f(x + 10)} ${f(y + 1)} L ${f(x + 10)} ${f(y + 3.6)} Q ${x} ${f(y - 0.4)} ${f(x - 10)} ${f(y + 3.6)} Z" fill="#ffd166" stroke="${line}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<circle cx="${x}" cy="${f(y + 0.2)}" r="1.6" fill="#ff4d2e" stroke="${line}" stroke-width=".7"/>` +
    `<path d="M${x} ${y - 2} C ${f(x - 1.6)} ${y - 6} ${f(x + 0.4)} ${y - 9} ${f(x + 0.8)} ${y - 12}" fill="none" stroke="#fff6c2" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>`;
  const k = view === "front" || view === "back" ? 1 : 0.85;
  const crest = turned(art, x, k);
  if (view === "back" || view === "back3q") return { accTop: { under: crest } };
  return { accTop: { over: crest } };
}
