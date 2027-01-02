import type { CosmeticTier } from "../../packages/shared/src/cosmetic-tier";
import type { AchievementSection } from "../../packages/shared/src/achievements/types";

/**
 * One medal a tier, each its own shape and material: a wooden disc on twine,
 * an enamelled steel hexagon, a violet eight-point star, a gold sunburst in
 * laurel, a winged crystal. Light from the top left. 64 by 76 units.
 */
const ICON: Record<AchievementSection, string> = {
  "first-steps":
    '<ellipse cx="0" cy="3.6" rx="5.4" ry="4.4"/><ellipse cx="-6.6" cy="-1.6" rx="2" ry="2.7"/><ellipse cx="-2.5" cy="-5.4" rx="2.1" ry="2.9"/><ellipse cx="2.5" cy="-5.4" rx="2.1" ry="2.9"/><ellipse cx="6.6" cy="-1.6" rx="2" ry="2.7"/>',
  battle:
    '<g transform="rotate(42)"><path d="M-1.5 4V-8.400L0-11l1.500 2.600V4ZM-3.800 4.300h7.600v1.800h-7.600ZM-1 6.100h2v4h-2Z"/></g><g transform="rotate(-42)"><path d="M-1.5 4V-8.400L0-11l1.500 2.600V4ZM-3.800 4.300h7.600v1.800h-7.600ZM-1 6.100h2v4h-2Z"/></g>',
  courts:
    '<path d="M0-10c-4 0-7 3-7 6.800C-7 1.500 0 9.500 0 9.500S7 1.500 7-3.200C7-7 4-10 0-10Zm0 4.200a2.700 2.700 0 1 1 0 5.400 2.700 2.700 0 0 1 0-5.400Z" fill-rule="evenodd"/>',
  champions:
    '<path d="m0-9.500 2.800 5.900 6.400.9-4.700 4.500 1.200 6.500L0 5.200l-5.700 3.100 1.200-6.500-4.700-4.500 6.400-.9Z"/>',
  raids:
    '<path d="M-8.500-9c.3 3.700 1.400 5.200 3 6.100C-7 1.600-5.700 8 0 8.800 5.700 8 7 1.600 5.500-2.900c1.600-.9 2.700-2.400 3-6.100-2.300.3-4.300 1.400-5.300 3.100a9 9 0 0 0-6.400 0c-1-1.700-3-2.800-5.300-3.100Zm4.400 8.800 3 1.300c-.2 1.500-1 2.100-1.800 2-1-.1-1.500-1.400-1.200-3.300Zm8.200 0c.3 1.900-.2 3.200-1.200 3.300-.8.1-1.600-.5-1.800-2Z" fill-rule="evenodd"/>',
  spire:
    '<path d="M-1-10v4.200h1.600V-10l5 1.900-3.800 1.700L4.300-.6h-8.600L-2.700-5.800H-1ZM-4.700 1h9.400l2 6.500H-6.700ZM-8 8.500H8v1.700H-8Z"/>',
  story:
    '<path d="M-.9-5.500C-3-7.200-5.800-7.700-9.300-7.400V6c3.300-.3 6 .1 8.400 1.800ZM.9-5.500C3-7.200 5.800-7.700 9.300-7.400V6C6 5.700 3.300 6.100.9 7.800Z"/>',
  plaza:
    '<path d="M-9.500 0C-6-5.600 1-6.600 5 -1.600L9.600-5.400C8.900-1.700 8.900 1.700 9.600 5.400L5 1.600C1 6.600-6 5.600-9.500 0Zm3.700-1a1.300 1.300 0 1 0 2.600 0 1.300 1.300 0 1 0-2.600 0Z" fill-rule="evenodd"/>',
  friends:
    '<path d="M0 8.800C-6.600 3.900-9.300.5-9.300-3.100A4.700 4.700 0 0 1 0-4.900 4.700 4.700 0 0 1 9.300-3.100C9.300.5 6.600 3.900 0 8.800Z"/>',
};

/** The section's sign pressed into the medal: a lit lower lip, a dark well. */
const pressed = (
  s: AchievementSection,
  y: number,
  size: number,
  ink: string,
  lip: string,
) =>
  `<g transform="translate(32 ${y}) scale(${size})"><g fill="${lip}" transform="translate(.5 1.100)">${ICON[s]}</g><g fill="${ink}">${ICON[s]}</g></g>`;

const pt = (r: number, a: number, cx = 32, cy = 47) =>
  `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
const ngon = (n: number, r: number, turn = -Math.PI / 2, r2 = r) =>
  Array.from({ length: n }, (_, i) =>
    pt(i % 2 ? r2 : r, turn + (i * 2 * Math.PI) / n),
  );
/** Its edge facets, lit by how much each faces the light. */
const facets = (
  outer: string[],
  inner: string[],
  light: string,
  dark: string,
) =>
  outer
    .map((a, i) => {
      const j = (i + 1) % outer.length,
        [ax, ay] = a.split(" ").map(Number),
        [bx, by] = outer[j].split(" ").map(Number),
        mx = (ax + bx) / 2 - 32,
        my = (ay + by) / 2 - 47,
        k = -(mx * 0.5 + my * 0.85) / Math.hypot(mx, my);
      return `<path d="M${a}L${outer[j]}L${inner[j]}L${inner[i]}Z" fill="${k > 0 ? light : dark}" fill-opacity="${Math.min(0.85, Math.abs(k) * 0.85).toFixed(2)}"/>`;
    })
    .join("");
const ribbon = (a: string, b: string, stripe: string) =>
  `<path d="M17 2h13l8 22-10 5Z" fill="${b}"/><path d="M47 2H34l-8 22 10 5Z" fill="${a}"/><path d="M42.500 2h-3.400l-8.700 24.300 3 1.400Z" fill="${stripe}"/><path d="M47 2H34l-8 22 10 5ZM17 2h13l1.800 5" fill="none" stroke="#0d0d0f" stroke-width="1.700" stroke-linejoin="round"/><path d="M17 2l10 25" stroke="#0d0d0f" stroke-width="1.700"/>`;
const ring = (c: string, d: string) =>
  `<circle cx="32" cy="27" r="4" fill="#0d0d0f" stroke="#0d0d0f" stroke-width="5"/><circle cx="32" cy="27" r="4" fill="none" stroke="${d}" stroke-width="2.600"/><path d="M28.500 25.500a4 4 0 0 1 6-1.500" stroke="${c}" stroke-width="1.800" fill="none"/>`;

let uid = 0;
type Draw = (s: AchievementSection, id: string) => string;
const DRAW: Record<CosmeticTier, Draw> = {
  common: (
    s,
    id,
  ) => `<defs><radialGradient id="${id}" cx=".36" cy=".28" r=".85"><stop stop-color="#f0c48c"/><stop offset=".6" stop-color="#cf9558"/><stop offset="1" stop-color="#9a6434"/></radialGradient></defs>
<path d="M19 3c2 9 6 15 13 23C39 18 43 12 45 3" fill="none" stroke="#0d0d0f" stroke-width="5.200" stroke-linecap="round"/><path d="M19 3c2 9 6 15 13 23C39 18 43 12 45 3" fill="none" stroke="#d8c39a" stroke-width="2.800" stroke-linecap="round"/><path d="M19 3c2 9 6 15 13 23C39 18 43 12 45 3" fill="none" stroke="#8d7447" stroke-width="2.800" stroke-dasharray="1 2.600"/>
<circle cx="32" cy="48" r="24" fill="#0d0d0f"/><circle cx="32" cy="48" r="22.300" fill="#6e4523"/><path d="M10.500 45a21.700 21.700 0 0 1 43 0" fill="none" stroke="#a87444" stroke-width="1.800"/><circle cx="32" cy="48" r="18.600" fill="url(#${id})"/>
<g fill="none" stroke="#8c5729" stroke-opacity=".55" stroke-width="1"><path d="M17 42c6-6 23-8 30-1M15.500 50c7 8 26 9 33 0M20 58c6 4.500 18 4.500 24 0M22 36c5-3 15-3 20 0"/></g><circle cx="32" cy="28.500" r="2.600" fill="#0d0d0f"/>${pressed(s, 48, 1.12, "#5a3415", "#ffe0b0")}`,
  rare: (s, id) => {
    const o = ngon(6, 24.3),
      i = ngon(6, 18.5),
      poly = (p: string[]) => `M${p.join("L")}Z`;
    return `<defs><linearGradient id="${id}" x1=".2" y1="0" x2=".7" y2="1"><stop stop-color="#7cc4ff"/><stop offset=".55" stop-color="#2f86e0"/><stop offset="1" stop-color="#1a559e"/></linearGradient></defs>${ribbon("#3d8fe0", "#1f5da6", "#cfe7ff")}
<path d="${poly(o)}" fill="#0d0d0f" stroke="#0d0d0f" stroke-width="3.400" stroke-linejoin="round"/><path d="${poly(o)}" fill="#a9b8c9"/>${facets(o, i, "#f5fbff", "#4c5d72")}<path d="${poly(i)}" fill="url(#${id})" stroke="#12345c" stroke-width="1"/><path d="M${i[5]}L${i[0]}L${i[1]}L46 44 22 38.500Z" fill="#fff" fill-opacity=".22"/>
${o
  .map((p) => {
    const [x, y] = p.split(" ").map(Number);
    return `<circle cx="${32 + (x - 32) * 0.88}" cy="${47 + (y - 47) * 0.88}" r="1.300" fill="#39485a"/>`;
  })
  .join(
    "",
  )}${ring("#fff", "#a9b8c9")}${pressed(s, 47.5, 1.08, "#f2f8ff", "#0f3a6b")}`;
  },
  epic: (s, id) => {
    const o = ngon(16, 26, -Math.PI / 2, 19.5),
      i = ngon(16, 19, -Math.PI / 2, 15.5);
    return `<defs><radialGradient id="${id}" cx=".36" cy=".28" r=".9"><stop stop-color="#d9a8ff"/><stop offset=".5" stop-color="#9443e6"/><stop offset="1" stop-color="#4f1a94"/></radialGradient></defs>${ribbon("#9a4fe8", "#5d259f", "#f0dcff")}
<path d="M${o.join("L")}Z" fill="#0d0d0f" stroke="#0d0d0f" stroke-width="3.400" stroke-linejoin="round"/><path d="M${o.join("L")}Z" fill="#c9bfe0"/>${facets(o, i, "#ffffff", "#54437a")}<circle cx="32" cy="47" r="16" fill="#38146b"/><circle cx="32" cy="47" r="14.800" fill="url(#${id})"/><path d="M19.500 42.500a13.300 13.300 0 0 1 22-5.500c-7-1-15 .8-22 5.500Z" fill="#fff" fill-opacity=".38"/>
${[0, 1, 2, 3]
  .map((k) => {
    const [x, y] = pt(22, (k * Math.PI) / 2)
      .split(" ")
      .map(Number);
    return `<path d="M${x} ${y - 2.8}l2.300 2.800-2.300 2.800-2.300-2.800Z" fill="#b56bff" stroke="#38146b" stroke-width=".8"/><path d="M${x} ${y - 2}l-1.400 2h1.400Z" fill="#f2e2ff"/>`;
  })
  .join("")}${pressed(s, 47.5, 1.02, "#fbf4ff", "#3b1173")}`;
  },
  legendary: (s, id) => {
    const o = ngon(32, 23.5, -Math.PI / 2, 18.5),
      i = ngon(32, 17, -Math.PI / 2, 16);
    const leaf = (k: number) => {
      const a = Math.PI * (0.62 + k * 0.135),
        [x, y] = pt(24.3, a).split(" ").map(Number),
        d = (a * 180) / Math.PI + 62;
      return `<g transform="translate(${x} ${y}) rotate(${d.toFixed(1)})"><path d="M0 6.200C-4.200 2-3.600-3 0-6.400 3.600-3 4.200 2 0 6.200Z" fill="#d6920f" stroke="#0d0d0f" stroke-width="1.300"/><path d="M0 4.500C-2.600 1.500-2.300-2 0-4.800Z" fill="#ffe48a"/></g>`;
    };
    const branch = [0, 1, 2, 3, 4, 5].map(leaf).join("");
    return `<defs><radialGradient id="${id}" cx=".36" cy=".26" r=".9"><stop stop-color="#fff6cf"/><stop offset=".45" stop-color="#ffcb45"/><stop offset="1" stop-color="#b96f08"/></radialGradient></defs>${ribbon("#f6ead0", "#c9b384", "#e9a51f")}
<path d="M12 62c8 12 32 12 40 0" fill="none" stroke="#0d0d0f" stroke-width="4.400"/><path d="M12 62c8 12 32 12 40 0" fill="none" stroke="#c88511" stroke-width="2"/>${branch}<g transform="matrix(-1 0 0 1 64 0)">${branch}</g>
<path d="M${o.join("L")}Z" fill="#0d0d0f" stroke="#0d0d0f" stroke-width="2.600" stroke-linejoin="round"/><path d="M${o.join("L")}Z" fill="#f0ab22"/>${facets(o, i, "#fff3c0", "#8a4d05")}<circle cx="32" cy="47" r="16.500" fill="#8a4d05"/><circle cx="32" cy="47" r="15.600" fill="none" stroke="#ffe79a" stroke-width="1.800" stroke-dasharray="1.700 1.370"/><circle cx="32" cy="47" r="13.800" fill="url(#${id})"/><path d="M21 42.500a11.800 11.800 0 0 1 19-4.700c-6-.8-13 .8-19 4.700Z" fill="#fff" fill-opacity=".55"/>${ring("#fff6cf", "#f0ab22")}${pressed(s, 47.5, 0.98, "#7c4303", "#fff3c0")}<path d="M29 71.500h6l2 3.500h-10Z" fill="#ffcb45" stroke="#0d0d0f" stroke-width="1.300"/>`;
  },
  mythic: (s, id) => {
    const wing = `<path d="M17 38C10 27 4 25 1.500 26c0 5 1 9 4 12-2 0-3 .4-3.700 1.200C3 44 6 47 9 48.500c-1.700.3-2.600 1-3 2C9 55 14 57 19 56Z" fill="#fff4fc" stroke="#0d0d0f" stroke-width="1.800" stroke-linejoin="round"/><path d="M5.500 38c4 1 8 3 11 6M9 48.500c3 .3 6 1.200 9 3M4 29c5 2 10 7 13 12" fill="none" stroke="#e08fc8" stroke-width="1.300"/>`;
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".3" stop-color="#ffb5ec"/><stop offset=".62" stop-color="#a9c8ff"/><stop offset="1" stop-color="#d268e8"/></linearGradient></defs>
${wing}<g transform="matrix(-1 0 0 1 64 0)">${wing}</g>
<path d="M32 21 50 34.500v21L32 73 14 55.500v-21Z" fill="#0d0d0f" stroke="#0d0d0f" stroke-width="4" stroke-linejoin="round"/><path d="M32 21 50 34.500v21L32 73 14 55.500v-21Z" fill="#f4bd3c"/><path d="M32 21 14 34.500v21l3-1.500V36l15-11.200Z" fill="#fff0b5"/><path d="M50 34.500v21L32 73v-3.700L47 54V36Z" fill="#a9690b"/>
<path d="M32 25 47 36v18L32 69.300 17 54V36Z" fill="url(#${id})"/><path d="M32 25 17 36l7 3.500 8-5.500Z" fill="#fff" fill-opacity=".8"/><path d="M32 25 47 36l-7 3.500-8-5.500Z" fill="#fff" fill-opacity=".35"/><path d="M17 36v18l7-3.500v-11Z" fill="#fff" fill-opacity=".3"/><path d="M47 36v18l-7-3.500v-11Z" fill="#7b3fb8" fill-opacity=".35"/><path d="M17 54l15 15.300V56.500l-8-6Z" fill="#8f4fd0" fill-opacity=".35"/><path d="M47 54 32 69.300V56.500l8-6Z" fill="#5a1f8e" fill-opacity=".5"/>
<g transform="translate(0 5.5)"><path d="M21 17.5 19 6l7 5 6-9 6 9 7-5-2 11.500Z" fill="#ffc93f" stroke="#0d0d0f" stroke-width="1.800" stroke-linejoin="round"/><path d="M21.500 9.500 23 16h9V5.500l-5.400 8Z" fill="#fff0b5"/><circle cx="32" cy="13.500" r="2" fill="#ff7bd6" stroke="#8a2b73" stroke-width=".8"/></g>${pressed(s, 45.5, 0.88, "#5d1f79", "#fff")}`;
  },
};

/** A medal. `state`: locked ones are a steel blank with the sign cut in it. */
export function medal(
  tier: CosmeticTier,
  section: AchievementSection,
  state: "done" | "open" = "done",
) {
  const id = `md${++uid}`;
  return `<svg class="md" data-state="${state}" viewBox="-1 -1 66 78" aria-hidden="true">${DRAW[tier](section, id)}</svg>`;
}
/** A section's sign on its own, in the words' color. */
export const sectionSign = (s: AchievementSection) =>
  `<svg class="md-sign" viewBox="-11 -11 22 22" aria-hidden="true" fill="currentColor">${ICON[s]}</svg>`;
