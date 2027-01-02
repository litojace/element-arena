import type { CosmeticTier } from "../../packages/shared/src/cosmetic-tier";
import type { LadderId } from "./ladders";

/**
 * A rank's badge: a trophy on a stand. The thing says which ranking, its
 * material and its stand say how high the rank is: a wooden block, riveted
 * steel, violet enamel with gems, gold in laurel, winged crystal. Light from
 * the top left. 80 by 92 units.
 */
export type BadgeKind = LadderId | "pvp" | "champions";
interface Material {
  hi: string;
  light: string;
  mid: string;
  dark: string;
  deep: string;
}
const INK = "#0d0d0f";
const MATERIAL: Record<CosmeticTier, Material> = {
  common: {
    hi: "#ffe3b8",
    light: "#e7b577",
    mid: "#c38647",
    dark: "#8a5729",
    deep: "#5b3617",
  },
  rare: {
    hi: "#ffffff",
    light: "#a9dbff",
    mid: "#4d9fe8",
    dark: "#2464a8",
    deep: "#123a68",
  },
  epic: {
    hi: "#fbeeff",
    light: "#d5a3ff",
    mid: "#9d4cea",
    dark: "#6023a8",
    deep: "#36106a",
  },
  legendary: {
    hi: "#fffbe2",
    light: "#ffe07c",
    mid: "#f7b32b",
    dark: "#b76f0b",
    deep: "#6f3d04",
  },
  mythic: {
    hi: "#ffffff",
    light: "#ffd0f3",
    mid: "#c4a8ff",
    dark: "#8a5fd0",
    deep: "#4d2686",
  },
};

interface Pen {
  m: Material;
  /** The lit face's gradient. */
  face: string;
}
/** A solid: an ink rim, the material, and what is drawn on it. */
const solid = (d: string, fill: string, on = "") =>
  `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="4.600" stroke-linejoin="round"/><path d="${d}" fill="${fill}"/>${on}`;
const at = (d: string, fill: string, o = 1) =>
  `<path d="${d}" fill="${fill}"${o < 1 ? ` fill-opacity="${o}"` : ""}/>`;
const line = (d: string, c: string, w: number) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** The sun's twelve rays, from the top clockwise. */
const RAYS = Array.from({ length: 24 }, (_, i) => {
  const a = (i * Math.PI) / 12 - Math.PI / 2,
    r = i % 2 ? 22 : 32;
  return `${(40 + r * Math.cos(a)).toFixed(1)} ${(38.5 + r * Math.sin(a)).toFixed(1)}`;
});

/** Each ranking's thing, standing on y = 70. */
const THING: Record<BadgeKind, (p: Pen) => string> = {
  // A week's page off the wall calendar, its star stamped on.
  week: ({ m, face }) =>
    solid("M17 18h46v41l-9 10H17Z", "#f4ead5") +
    at("M54 69V59h9Z", "#b9a987") +
    at("M17 59h37v10H17Z", "#d9ccb0", 0.7) +
    at("M17 18h46v13H17Z", face) +
    at("M17 28h46v3H17Z", m.dark, 0.7) +
    at("M17 18h46v3H17Z", m.hi, 0.55) +
    line("M17 31h46", INK, 1.8) +
    [27, 53]
      .map(
        (x) =>
          `<rect x="${x - 3.5}" y="11" width="7" height="14" rx="3.500" fill="${INK}"/><rect x="${x - 1.7}" y="12.800" width="3.400" height="10.400" rx="1.700" fill="#dfe5ec"/><rect x="${x - 1.7}" y="12.800" width="1.400" height="10.400" rx=".7" fill="#fff"/>`,
      )
      .join("") +
    solid(
      "M40 34.500 44.300 43l9.400 1.300-6.800 6.600 1.600 9.300L40 55.800l-8.500 4.400 1.600-9.300-6.800-6.600 9.400-1.300Z",
      face,
      at(
        "M40 34.500V55.800l-8.500 4.400 1.600-9.300-6.800-6.600 9.400-1.300Z",
        m.hi,
        0.4,
      ),
    ),
  // A two-handled cup.
  collector: ({ m, face }) =>
    line("M25 22H13c-1 13 5 20 15 21", INK, 9) +
    line("M55 22h12c1 13-5 20-15 21", INK, 9) +
    line("M25 22H13c-1 13 5 20 15 21", m.light, 4.2) +
    line("M55 22h12c1 13-5 20-15 21", m.dark, 4.2) +
    solid(
      "M35 48h10v13l7 9H28l7-9Z",
      m.mid,
      at("M41 48h4v13l7 9H42Z", m.dark),
    ) +
    solid(
      "M22 15h36c1 19-4 32-18 36C26 47 21 34 22 15Z",
      face,
      at("M49 15h9c1 19-4 32-18 36 7-7 9-19 9-36Z", m.dark, 0.6) +
        at("M27 20c0 11 2 18 7 24-7-4-10-13-10-24Z", m.hi, 0.85),
    ) +
    solid("M19 10h42v7H19Z", m.light, at("M19 14h42v3H19Z", m.dark, 0.75)) +
    at(
      "M40 23l2.700 5.500 6 .9-4.400 4.200 1.100 6L40 36.800l-5.400 2.800 1.100-6-4.400-4.200 6-.9Z",
      m.deep,
    ),
  // The tier's own shield, as the rank road has it, in metal.
  pvp: ({ m, face }) =>
    solid(
      "M40 9 66 20v19c0 15-11 26-26 31C25 65 14 54 14 39V20Z",
      m.mid,
      at("M40 9 66 20v19c0 15-11 26-26 31Z", m.dark, 0.75) +
        at("M40 9 14 20v19l4 1V23l22-9Z", m.hi, 0.85),
    ) +
    at(
      "M40 15.500 60 24v15c0 11-8 19.500-20 24-12-4.500-20-13-20-24V24Z",
      face,
    ) +
    at("M40 15.500 60 24v15c0 11-8 19.500-20 24Z", m.dark, 0.3) +
    `<g stroke="${INK}" stroke-width="1.200">${[42, -42]
      .map(
        (r) =>
          `<g transform="translate(40 38) rotate(${r})"><path d="M-2.800 7V-15L0-19.500 2.800-15V7Z" fill="#eef3f8"/><path d="M0-19.500 2.800-15V7H0Z" fill="#9fb0c2" stroke="none"/><path d="M-7 7H7v3.400H-7Z" fill="${m.light}"/><path d="M-1.800 10.400h3.600V17h-3.600Z" fill="${m.deep}"/></g>`,
      )
      .join("")}</g>`,
  // A ring for the champion's own portrait, put on top by the screen.
  champions: ({ m, face }) =>
    `<circle cx="40" cy="39" r="32" fill="${INK}"/><circle cx="40" cy="39" r="29.700" fill="${face}"/><path d="M40 9.300a29.700 29.700 0 0 0-29 23l4.500 1A25 25 0 0 1 40 14Z" fill="${m.hi}" fill-opacity=".8"/><path d="M69.700 39A29.700 29.700 0 0 1 40 68.700V64a25 25 0 0 0 25-25Z" fill="${m.deep}" fill-opacity=".55"/><circle cx="40" cy="39" r="24.600" fill="${INK}"/>`,
  // A boss's horned mask with a plaster on its brow: beaten, still cute.
  raids: ({ m, face }) =>
    solid(
      "M22 30C9 28 5 16 9 6c5 8 13 9 21 13Z",
      "#f4ead5",
      at("M22 30C12 27 7 18 9 6c-5 10-1 22 13 24Z", "#b9a987"),
    ) +
    solid(
      "M58 30c13-2 17-14 13-24-5 8-13 9-21 13Z",
      "#e2d5b9",
      at("M58 30c10-3 15-12 13-24 5 10 1 22-13 24Z", "#a08f6c"),
    ) +
    solid(
      "M40 16c17 0 28 8 28 23 0 6-3 10-7 13-1 11-9 18-21 18S20 63 19 52c-4-3-7-7-7-13 0-15 11-23 28-23Z",
      face,
      at(
        "M54 19c9 4 14 11 14 20 0 6-3 10-7 13-1 11-9 18-21 18 9-7 15-17 16-28 1-9 0-16-2-23Z",
        m.dark,
        0.6,
      ) + at("M17 37c0-9 6-15 15-17-6 5-10 10-11 18Z", m.hi, 0.85),
    ) +
    `<ellipse cx="40" cy="57" rx="14" ry="10" fill="${m.light}" stroke="${INK}" stroke-width="1.800"/>` +
    at("M34 51.500h12c0 3.500-3 5.500-6 5.500s-6-2-6-5.500Z", INK) +
    line("M34 62c4-2.500 8-2.500 12 0", INK, 2.3) +
    at(
      "M17 33c7-4 14-3 18 3l-1.500 3.500C29 35.500 23 35 17.500 37.500Zm46 0c-7-4-14-3-18 3l1.500 3.500C51 35.500 57 35 62.500 37.500Z",
      m.deep,
    ) +
    line("M21 43c3 3.200 8 3.200 11 0M48 43c3 3.200 8 3.200 11 0", INK, 2.6) +
    `<g transform="rotate(-24 45 26)"><rect x="35" y="22.500" width="20" height="7" rx="3.500" fill="#ffd9bd" stroke="${INK}" stroke-width="1.500"/><rect x="41.500" y="22.500" width="7" height="7" fill="#f2b28f"/></g>`,
  // The Spire: three storeys, lit windows, a flag (the
  // summit's wears the crown there).
  spire: ({ m, face }) =>
    (m === MATERIAL.mythic
      ? ""
      : line("M40 19V5", INK, 3.6) +
        solid(
          "M41 5 58 9.500 41 15Z",
          m.light,
          at("M41 10l17-.5L41 15Z", m.dark, 0.7),
        )) +
    solid("M40 15 53 30H27Z", m.dark, at("M40 15 27 30h12Z", m.mid)) +
    solid("M29 30h22v14H29Z", face, at("M44 30h7v14h-7Z", m.dark, 0.7)) +
    solid("M24 43h32v6H24Z", m.light, at("M24 46.500h32V49H24Z", m.dark, 0.8)) +
    solid(
      "M25 49h30l3 21H22Z",
      face,
      at("M47 49h8l3 21h-9Z", m.dark, 0.7) +
        at("M25 49h5l-2 21h-6Z", m.hi, 0.5),
    ) +
    at("M36.500 41v-5a3.500 3.500 0 0 1 7 0v5Z", INK) +
    at("M38 41v-4.800a2 2 0 0 1 4 0V41Z", "#ffe38a") +
    at("M33.500 70V60a6.500 6.500 0 0 1 13 0v10Z", INK) +
    at("M35.500 70V60.200a4.500 4.500 0 0 1 9 0V70Z", "#ffb84d") +
    at("M40 55.700a4.500 4.500 0 0 1 4.500 4.500V70H40Z", "#ffe38a"),
  // A catch leaping off its stand.
  fishing: ({ m, face }) =>
    line("M40 70V52", INK, 7) +
    line("M40 70V52", m.dark, 3) +
    solid(
      "M58 33 74 18c-1 9 0 18 2 27Z",
      m.mid,
      at("M58 33l17 4c0 3 0 5 1 8Z", m.dark, 0.8),
    ) +
    solid(
      "M29 23c6-9 16-10 22-6l-3 11Z",
      m.dark,
      at("M34 22c4-4 9-5 14-4l-1 4Z", m.mid),
    ) +
    solid("M25 47c0 6 3 9 8 11l4-9Z", m.dark) +
    solid(
      "M6 37c9-16 36-22 56-4-20 20-47 17-56 4Z",
      face,
      at("M9 41c16 8 36 5 53-8-20 20-44 18-53 8Z", m.dark, 0.7) +
        at("M14 31c8-7 20-9 30-6-10 0-21 2-30 6Z", m.hi, 0.85),
    ) +
    line("M26 25c4 7 4 15 0 22", m.deep, 2.2) +
    line(
      "M35 28c3 3 3 8 0 11M43 27c3 4 3 8 0 12M51 29c2 2 2 5 0 7",
      m.deep,
      1.5,
    ) +
    `<circle cx="17.500" cy="34" r="4" fill="${INK}"/><circle cx="16.300" cy="32.700" r="1.400" fill="#fff"/>`,
  // Two hearts leaning on each other.
  friends: ({ m, face }) =>
    `<g transform="rotate(12 52 42)">${solid("M52 62C39 53 34 46 34 38a9.500 9.500 0 0 1 18-4 9.500 9.500 0 0 1 18 4c0 8-5 15-18 24Z", m.dark, at("M52 62c9-9 13-16 13-24 0-4-1-7-3-9 5 1 8 5 8 9 0 8-5 15-18 24Z", m.deep, 0.5) + at("M39 37c0-4 3-6 6-6-2 2-3 5-3 9Z", m.mid))}</g>` +
    `<g transform="rotate(-10 30 42)">${solid("M30 68C14 57 8 48 8 38a11.500 11.500 0 0 1 22-5 11.500 11.500 0 0 1 22 5c0 10-6 19-22 30Z", face, at("M30 68c11-11 16-20 16-30 0-5-1-8-3-10 6 1 9 5 9 10 0 10-6 19-22 30Z", m.dark, 0.7) + at("M13 38c0-6 4-9 9-8-3 3-4 7-4 12-3-1-5-2-5-4Z", m.hi, 0.9))}</g>`,
  // A sun with a smile.
  kindness: ({ m, face }) =>
    solid(
      `M${RAYS.join("L")}Z`,
      m.mid,
      at(`M${RAYS.slice(0, 13).join("L")}Z`, m.dark, 0.55),
    ) +
    `<circle cx="40" cy="38.500" r="20.500" fill="${INK}"/><circle cx="40" cy="38.500" r="18.600" fill="${face}"/>` +
    at("M24 34a17 17 0 0 1 17-12c-7 2-12 6-14 13Z", m.hi, 0.9) +
    line(
      "M30 37c1.500-2.600 4.500-2.600 6 0M44 37c1.500-2.600 4.500-2.600 6 0",
      INK,
      2.4,
    ) +
    line("M32 44c4 6 12 6 16 0", INK, 2.6) +
    at(
      "M26.500 42a3 2 0 1 0 6 0 3 2 0 1 0-6 0Zm21 0a3 2 0 1 0 6 0 3 2 0 1 0-6 0Z",
      "#ff7f8e",
      0.55,
    ),
};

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

let uid = 0;
/** A rank's badge; `state` "open" is one not reached yet: a gray cast. */
/** A material in a color the game already gives (a PvP rank's own). */
const tinted = (color: string): Material => ({
  hi: `color-mix(in srgb, ${color} 25%, #fff)`,
  light: `color-mix(in srgb, ${color} 65%, #fff)`,
  mid: color,
  dark: `color-mix(in srgb, ${color} 62%, #16161a)`,
  deep: `color-mix(in srgb, ${color} 38%, #16161a)`,
});
export function badge(
  kind: BadgeKind,
  tier: CosmeticTier,
  state: "done" | "open" = "done",
  color?: string,
) {
  const m = color ? tinted(color) : MATERIAL[tier],
    id = `rb${++uid}`,
    pen: Pen = { m, face: `url(#${id})` };
  const gradient =
    tier === "mythic"
      ? `<stop stop-color="#fff"/><stop offset=".35" stop-color="#ffb9ee"/><stop offset=".68" stop-color="#a8c9ff"/><stop offset="1" stop-color="#c77cf0"/>`
      : `<stop stop-color="${m.light}"/><stop offset=".55" stop-color="${m.mid}"/><stop offset="1" stop-color="${m.dark}"/>`;
  return `<svg class="rb" data-state="${state}" viewBox="-3 -11 86 101" aria-hidden="true"><defs><linearGradient id="${id}" x1=".1" y1="0" x2=".8" y2="1">${gradient}</linearGradient></defs>${tier === "legendary" ? laurel(m) : tier === "mythic" ? wings() : ""}${STAND[tier](pen)}${THING[kind](pen)}${tier === "mythic" ? `<g transform="translate(0 ${kind === "spire" ? 8 : 0})">${crown}</g>` : ""}</svg>`;
}
