import type { CosmeticTier } from "../../../../../packages/shared/src/cosmetic-tier";
import {
  INK,
  MATERIAL,
  faceStops,
  tinted,
  type Material,
} from "../../art/rarity-materials";
import { at, line, solid, type Pen } from "./badge-pen";
import { THING, type BadgeKind } from "./badge-things";

/**
 * A rank's badge: a trophy on a stand (docs/rankings-2-0.md). The thing says
 * which ranking; its material and its stand say how high the rank is: a
 * wooden block, riveted steel, violet enamel with gems, gold in laurel,
 * winged crystal. 80 by 92 units.
 */
const laurel = (m: Material) => {
  const leaf = (k: number) => {
    const a = Math.PI * (0.66 + k * 0.125),
      x = 40 + 35 * Math.cos(a),
      y = 46 + 33 * Math.sin(a);
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((a * 180) / Math.PI + 64).toFixed(0)})"><path d="M0 7.500C-5 2.500-4.300-3.500 0-7.800 4.300-3.500 5 2.500 0 7.500Z" fill="${m.mid}" stroke="${INK}" stroke-width="1.800"/><path d="M0 5.500C-3 2-2.700-2.500 0-5.800Z" fill="${m.hi}"/></g>`;
  };
  const stem = "M33 82C14 76 5 62 5.500 38",
    side = `${line(stem, INK, 5)}${line(stem, m.dark, 2.2)}${[0, 1, 2, 3, 4].map(leaf).join("")}`;
  return `${side}<g transform="matrix(-1 0 0 1 80 0)">${side}</g>`;
};
const wings = () => {
  const wing = `<path d="M21 58C8 53 1 40 2 24c3 5 6 7 10 9-2-4-2-8-1-12 3 7 7 11 13 15Z" fill="#fff6fd" stroke="${INK}" stroke-width="2.300" stroke-linejoin="round"/><path d="M5 34c4 6 9 10 16 12M6 43c4 5 9 8 15 9" fill="none" stroke="#dd8fc9" stroke-width="1.600" stroke-linecap="round"/>`;
  return `${wing}<g transform="matrix(-1 0 0 1 80 0)">${wing}</g>`;
};
const STAND: Record<CosmeticTier, (p: Pen) => string> = {
  common: ({ m, face }) =>
    solid(
      "M20 70h40v14H20Z",
      face,
      at("M52 70h8v14h-8Z", m.dark, 0.75) + at("M20 70h40v3H20Z", m.hi, 0.5),
    ) + line("M24 77c7-2 13 1 20-1M26 81c6 1 11-1 17 0", m.dark, 1.3),
  rare: ({ m, face }) =>
    solid(
      "M22 70h36l5 7-5 8H22l-5-8Z",
      face,
      at("M50 70h8l5 7-5 8h-8Z", m.dark, 0.75) +
        at("M22 70h36l2 3H20Z", m.hi, 0.7),
    ) +
    [24, 40, 56]
      .map(
        (x) =>
          `<circle cx="${x}" cy="79" r="2" fill="${m.deep}"/><circle cx="${x - 0.5}" cy="78.500" r="1" fill="${m.hi}"/>`,
      )
      .join(""),
  epic: ({ m, face }) =>
    solid("M15 78h50v8H15Z", m.dark, at("M15 78h50v2.500H15Z", m.light, 0.7)) +
    solid("M22 70h36v8H22Z", face, at("M50 70h8v8h-8Z", m.dark, 0.8)) +
    [19, 40, 61]
      .map(
        (x) =>
          `<path d="M${x} 74.500l5 5.500-5 6-5-6Z" fill="#ff8fe6" stroke="${INK}" stroke-width="1.700" stroke-linejoin="round"/><path d="M${x} 75.500l-3.600 4.500H${x}Z" fill="#fff"/>`,
      )
      .join(""),
  legendary: ({ m, face }) =>
    solid("M17 79h46v7H17Z", m.dark, at("M17 79h46v2.300H17Z", m.light, 0.8)) +
    solid(
      "M24 70h32l3 9H21Z",
      face,
      at("M49 70h7l3 9h-8Z", m.dark, 0.8) +
        at("M24 70h32l.6 2H23.400Z", m.hi, 0.8),
    ) +
    at("M34 73h12v3.500H34Z", m.deep),
  mythic: ({ m, face }) =>
    solid(
      "M24 70h32l10 8-9 8H23l-9-8Z",
      face,
      at("M24 70h16v8H14Z", m.hi, 0.75) +
        at("M40 78h26l-9 8H40Z", m.dark, 0.8) +
        at("M14 78h26v8H23Z", m.light, 0.5) +
        at("M56 70l10 8H46Z", m.mid, 0.8),
    ) + line("M14 78h52M40 70v16", "#fff", 1),
};
/** A small crown over a Mythical badge's thing, clear of it. */
const crown = `<path d="M30 7 28-4l7 5 5-8 5 8 7-5-2 11Z" fill="#ffc93f" stroke="${INK}" stroke-width="2.200" stroke-linejoin="round"/><path d="M31 1l1 5h8v-10l-4.500 7Z" fill="#fff0b5"/>`;

export interface BadgeOptions {
  /** Its own name on the page: no two badges shown at once share one. */
  id: string;
  /** "open": a rank not reached yet, in gray steel. */
  state?: "done" | "open";
  /** The ranking's own color instead of its rarity's (a PvP rank's). */
  color?: string;
}
export function badge(kind: BadgeKind, tier: CosmeticTier, o: BadgeOptions) {
  const m = o.color ? tinted(o.color) : MATERIAL[tier],
    face = `rank-badge-${o.id}`,
    pen: Pen = { m, face: `url(#${face})` },
    // The summit's tower wears the crown on its roof, without its flag.
    top =
      tier === "mythic"
        ? `<g transform="translate(0 ${kind === "spire" ? 8 : 0})">${crown}</g>`
        : "",
    behind =
      tier === "legendary" ? laurel(m) : tier === "mythic" ? wings() : "";
  return `<svg class="rank-badge" data-state="${o.state ?? "done"}" viewBox="-3 -11 86 101" aria-hidden="true"><defs><linearGradient id="${face}" x1=".1" y1="0" x2=".8" y2="1">${faceStops(m)}</linearGradient></defs>${behind}${STAND[tier](pen)}${THING[kind](pen)}${top}</svg>`;
}
