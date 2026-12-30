/**
 * The brushes of the raid pages' boss attack icons (boss-attack-art.ts): a
 * dark element-lit backdrop, a lit subject with glow, sparks, on 128 × 128.
 * (The champions' own skills are painted tiles: skill-tiles.ts.)
 *
 * Cheap to draw: no SVG filters. Glow is layered translucent strokes and
 * radial gradients, defined once per page in a hidden <svg>
 * (ensureSkillArtDefs), so icons repeat without duplicate ids.
 */
export type Element =
  | "electric"
  | "fire"
  | "water"
  | "aura"
  | "light"
  | "psychic"
  | "earth"
  | "shadow"
  | "nature";
interface Theme {
  /** Backdrop: centre, middle, edge. */
  bg: [string, string, string];
  /** Accent: deep, main, bright. */
  accent: [string, string, string];
  /** The near-white highlight. */
  hot: string;
}
export const THEMES: Record<Element, Theme> = {
  electric: {
    bg: ["#4b3d98", "#1b1848", "#06071a"],
    accent: ["#e08a12", "#ffd84a", "#fff3a6"],
    hot: "#fffbe6",
  },
  fire: {
    bg: ["#7c2610", "#371008", "#110404"],
    accent: ["#e2410f", "#ff9a2a", "#ffe08a"],
    hot: "#fffbea",
  },
  water: {
    bg: ["#155a7c", "#082a42", "#020c16"],
    accent: ["#0c7fae", "#3fd0ee", "#bff6ff"],
    hot: "#ffffff",
  },
  aura: {
    bg: ["#3a3f9a", "#161a4c", "#05071a"],
    accent: ["#4b5fe0", "#8fa8ff", "#dfe6ff"],
    hot: "#ffffff",
  },
  light: {
    bg: ["#1d6b5a", "#0b2e2a", "#041311"],
    accent: ["#1fbf8e", "#86f0c0", "#e9fff4"],
    hot: "#fffdf0",
  },
  psychic: {
    bg: ["#7a2a74", "#33113a", "#100515"],
    accent: ["#c4359c", "#ff79d2", "#ffd3f1"],
    hot: "#fff3fb",
  },
  earth: {
    bg: ["#6b4a24", "#2e1f10", "#0f0905"],
    accent: ["#8a5a24", "#d9a85e", "#ffe2a8"],
    hot: "#fff6e0",
  },
  shadow: {
    bg: ["#3e2470", "#180d33", "#060312"],
    accent: ["#6a3fd0", "#a77bff", "#e6d8ff"],
    hot: "#f6f0ff",
  },
  nature: {
    bg: ["#2f6b2a", "#12301a", "#050f07"],
    accent: ["#3f9a3a", "#8fe06a", "#e4ffc8"],
    hot: "#fbfff0",
  },
};
const ELEMENTS = Object.keys(THEMES) as Element[];

/** Shared gradients, once per page. */
export function skillArtDefs() {
  let d = "";
  for (const el of ELEMENTS) {
    const t = THEMES[el];
    d +=
      `<radialGradient id="sa-bg-${el}" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="${t.bg[0]}"/><stop offset=".55" stop-color="${t.bg[1]}"/><stop offset="1" stop-color="${t.bg[2]}"/></radialGradient>` +
      `<radialGradient id="sa-glow-${el}"><stop offset="0" stop-color="${t.accent[1]}" stop-opacity=".75"/><stop offset=".55" stop-color="${t.accent[1]}" stop-opacity=".22"/><stop offset="1" stop-color="${t.accent[1]}" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="sa-core-${el}"><stop offset="0" stop-color="${t.hot}"/><stop offset=".3" stop-color="${t.accent[2]}"/><stop offset=".65" stop-color="${t.accent[1]}" stop-opacity=".7"/><stop offset="1" stop-color="${t.accent[0]}" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="sa-orb-${el}" cx=".4" cy=".36" r=".62"><stop offset="0" stop-color="${t.hot}"/><stop offset=".3" stop-color="${t.accent[2]}"/><stop offset=".7" stop-color="${t.accent[1]}"/><stop offset="1" stop-color="${t.accent[0]}"/></radialGradient>` +
      `<linearGradient id="sa-up-${el}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${t.accent[0]}"/><stop offset=".6" stop-color="${t.accent[1]}"/><stop offset="1" stop-color="${t.accent[2]}"/></linearGradient>` +
      `<linearGradient id="sa-diag-${el}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${t.accent[0]}" stop-opacity="0"/><stop offset=".55" stop-color="${t.accent[1]}"/><stop offset="1" stop-color="${t.hot}"/></linearGradient>`;
  }
  d +=
    `<radialGradient id="sa-vig" cx=".5" cy=".46" r=".72"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>` +
    `<linearGradient id="sa-sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  return `<svg class="skill-art-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden"><defs>${d}</defs></svg>`;
}
/** Put the shared gradients on the page (once). */
export function ensureSkillArtDefs() {
  if (
    typeof document === "undefined" ||
    document.querySelector(".skill-art-defs")
  )
    return;
  const host = document.createElement("div");
  host.innerHTML = skillArtDefs();
  document.body.prepend(host.firstElementChild!);
}

// ── Drawing helpers ──────────────────────────────────────────────────────
export const n = (v: number) => Math.round(v * 10) / 10;
/** A stroke with a soft halo (wide translucent copies underneath). */
export function glow(
  d: string,
  color: string,
  width: number,
  halo = color,
  fill = "none",
) {
  return (
    `<path d="${d}" fill="none" stroke="${halo}" stroke-width="${n(width * 4)}" stroke-opacity=".12" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${halo}" stroke-width="${n(width * 2.2)}" stroke-opacity=".28" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
  );
}
/** A jagged lightning path through the given points (deterministic jitter). */
export function bolt(points: [number, number][], jag = 5, seed = 1) {
  let s = seed;
  const rand = () => (s = (s * 9301 + 49297) % 233280) / 233280 - 0.5;
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1],
      [x1, y1] = points[i];
    const steps = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9));
    for (let k = 1; k <= steps; k++) {
      const u = k / steps,
        last = k === steps;
      const nx = -(y1 - y0),
        ny = x1 - x0,
        len = Math.hypot(nx, ny) || 1,
        j = last ? 0 : rand() * jag * 2;
      d += ` L${n(x0 + (x1 - x0) * u + (nx / len) * j)} ${n(y0 + (y1 - y0) * u + (ny / len) * j)}`;
    }
  }
  return d;
}
export const sparks = (pts: [number, number, number][], color: string) =>
  pts
    .map(
      ([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`,
    )
    .join("");
/** Four-point star glint. */
export const glint = (x: number, y: number, r: number, color: string) =>
  `<path d="M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z" fill="${color}"/>`;
export const halo = (el: Element, x: number, y: number, r: number, o = 1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#sa-glow-${el})" opacity="${o}"/>`;
export const floorGlow = (
  el: Element,
  x: number,
  y: number,
  rx: number,
  ry: number,
  o = 1,
) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#sa-glow-${el})" opacity="${o}"/>`;
export const backdrop = (el: Element) =>
  `<rect width="128" height="128" fill="url(#sa-bg-${el})"/>`;
