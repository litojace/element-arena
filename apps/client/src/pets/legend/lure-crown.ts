/**
 * Abyssal Emperor's own piece (a Legendary): a dark crown on its head with
 * three anglerfish lures arching up out of it, a glowing bulb on each
 * tip. In profile they arch forward over its brow, above its eyes. The
 * crown rides the ornament's bone on its head (`accTop`, the rig's
 * "lure"): the lures bob. From behind, its head is under its shell and the
 * crown with it. It drops Reef Royal's coral crown (an Epic).
 */
import type { PetView } from "../pet-art";
import { dark, light } from "../pet-colour";
import { f, type FormPaint, type FormPieces } from "../mythic/kit";
import type { HeadAnchor } from "./winged-helm";

/** The crown's band under its head's top (art units): where it sits and turns. */
export const LURE_BAND = 4;

export function lureCrown(
  p: FormPaint,
  view: PetView,
  h: HeadAnchor,
): FormPieces {
  if (view === "back" || view === "back3q") return {};
  const { c, line, id } = p;
  const side = view === "side";
  const y = h.y + LURE_BAND;
  const half = side ? h.w * 0.32 : h.w * 0.42;
  const glow = `url(#${id("lure")})`;
  // Its glow in its trim (its accent is the deep's near-black).
  const lit = c.trim;
  const band = `<path d="M${f(h.x - half)} ${f(y + 1.5)} Q ${h.x} ${f(y - 2.5)} ${f(h.x + half)} ${f(y + 1.5)} L ${f(h.x + half - 1)} ${f(y - 2)} L ${f(h.x + half * 0.5)} ${f(y - 1.2)} L ${h.x} ${f(y - 4.4)} L ${f(h.x - half * 0.5)} ${f(y - 1.2)} L ${f(h.x - half + 1)} ${f(y - 2)} Z" fill="${dark(c.body, 0.15)}" stroke="${line}" stroke-width="1.3" stroke-linejoin="round"/>`;
  /** A lure from (x0, y0): its stalk arching to (x1, y1), its bulb there. */
  const lure = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    bow: number,
    r: number,
  ) =>
    `<path d="M${f(x0)} ${f(y0)} Q ${f(x0 + bow)} ${f(Math.min(y0, y1) - 5)} ${f(x1)} ${f(y1)}" fill="none" stroke="${line}" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M${f(x0)} ${f(y0)} Q ${f(x0 + bow)} ${f(Math.min(y0, y1) - 5)} ${f(x1)} ${f(y1)}" fill="none" stroke="${dark(lit, 0.35)}" stroke-width="1.5" stroke-linecap="round"/>` +
    `<circle cx="${f(x1)}" cy="${f(y1)}" r="${f(r * 2.4)}" fill="${glow}"/>` +
    `<circle cx="${f(x1)}" cy="${f(y1)}" r="${r}" fill="${light(lit, 0.45)}" stroke="${line}" stroke-width="1"/>` +
    `<circle cx="${f(x1 - r * 0.3)}" cy="${f(y1 - r * 0.3)}" r="${f(r * 0.35)}" fill="#fff"/>`;
  const lures = side
    ? // Forward (its face is on the left), over its brow.
      lure(h.x - 1, y - 3.5, h.x - 10, y - 13, -7, 3.2) +
      lure(h.x + 3, y - 2.5, h.x + 1, y - 17, 2, 2.6) +
      lure(h.x + 6, y - 1.5, h.x + 10, y - 10, 6, 2.2)
    : lure(h.x, y - 4, h.x + 4, y - 18, 5, 3.4) +
      lure(h.x - half * 0.5, y - 1.6, h.x - half - 4, y - 11, -5, 2.6) +
      lure(h.x + half * 0.5, y - 1.6, h.x + half + 4, y - 11, 5, 2.6);
  return {
    accTop: {
      over:
        `<defs><radialGradient id="${id("lure")}"><stop offset="0" stop-color="${light(lit, 0.3)}" stop-opacity=".8"/><stop offset="1" stop-color="${lit}" stop-opacity="0"/></radialGradient></defs>` +
        lures +
        band,
    },
  };
}
