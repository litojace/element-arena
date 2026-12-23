/**
 * Sky Paladin's own piece (a Legendary), over its own helm (pet-art.ts
 * "paladin-helm"): feathered wings at the helm's sides and a tall sky-white
 * plume over it, which no Rare or Epic knight has. They ride the ornament's
 * bone (`accTop`, the rig's "flutter"): they flutter, faster on the move.
 */
import type { PetColors } from "../../../../../packages/shared/src/pets";
import type { PetView } from "../pet-art";
import { light } from "../pet-colour";
import { f, turned, type FormPaint, type FormPieces } from "../mythic/kit";

/** The head it sits on (pet-art.ts SHAPES). */
export interface HeadAnchor {
  x: number;
  y: number;
  w: number;
}

function wing(x: number, y: number, dir: 1 | -1, c: PetColors, line: string) {
  // Three feathers fanning up and out from the helm's side.
  const feather = (deg: number, len: number, fill: string) =>
    `<path d="M0 0 C ${f(dir * 2.4)} ${f(-len * 0.35)} ${f(dir * 3.2)} ${f(-len * 0.8)} 0 ${-len} C ${f(-dir * 1.2)} ${f(-len * 0.7)} ${f(-dir * 1.6)} ${f(-len * 0.3)} 0 0 Z" fill="${fill}" stroke="${line}" stroke-width="1.1" stroke-linejoin="round" transform="rotate(${dir * deg})"/>`;
  return (
    `<g transform="translate(${f(x)} ${f(y)})">` +
    feather(74, 14, light(c.trim, 0.55)) +
    feather(50, 18, light(c.trim, 0.75)) +
    feather(26, 21, "#ffffff") +
    `</g>`
  );
}

export function wingedHelm(
  p: FormPaint,
  view: PetView,
  h: HeadAnchor,
): FormPieces {
  const { c, line } = p;
  const side = view === "side";
  const plume =
    `<defs><linearGradient id="${p.id("plume")}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#9fd3ff"/></linearGradient></defs>` +
    // A tall plume rising from its crest and curling back.
    `<path d="M${h.x} ${h.y - 4} C ${h.x - 4} ${h.y - 16} ${h.x + 4} ${h.y - 26} ${h.x + 14} ${h.y - 24} C ${h.x + 8} ${h.y - 21} ${h.x + 6} ${h.y - 13} ${h.x + 3} ${h.y - 4} Z" fill="url(#${p.id("plume")})" stroke="${line}" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<path d="M${h.x + 1} ${h.y - 7} C ${h.x} ${h.y - 15} ${h.x + 5} ${h.y - 21} ${h.x + 11} ${h.y - 22}" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".7"/>`;
  const crest = turned(
    plume,
    h.x,
    view === "front" || view === "back" ? 1 : 0.85,
  );
  if (side) {
    // Its near wing, at the helm's side.
    const at = `translate(${h.x + 10} ${h.y + 3}) scale(1.25) translate(${-(h.x + 10)} ${-(h.y + 3)})`;
    return {
      accTop: {
        over:
          crest +
          `<g transform="${at}">${wing(h.x + 10, h.y + 3, 1, c, line)}</g>`,
      },
    };
  }
  // (Image left and right: turned three-quarters to face left, its right
  // side, on the image's right, is the far one.)
  const left = wing(h.x - h.w * 0.48, h.y + 4, -1, c, line);
  const right = wing(h.x + h.w * 0.48, h.y + 4, 1, c, line);
  // From behind, its head is behind its quills (its back): the helm's
  // wings and plume are behind them too, only their tips showing past.
  if (view === "back" || view === "back3q")
    return { accTop: { under: crest + left + right } };
  // Three-quarters on, its far wing is behind its head.
  if (view === "front3q")
    return { accTop: { under: right, over: crest + left } };
  return { accTop: { over: crest + left + right } };
}
