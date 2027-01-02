import type { CosmeticTier } from "../../packages/shared/src/cosmetic-tier";
import { titleTier } from "../../packages/shared/src/title-tier";
import { TITLE_DESIGNS } from "./title-designs";
import { ORNAMENTS, type OrnamentId } from "./title-ornaments";

/**
 * The badge a worn title shows before the player's name in the Lobby, where
 * its words don't fit: 40 x 40 units, read at 18 to 22 px. The body says the
 * tier by its shape and its material; a title with a design of its own puts
 * its main sign on it. Two directions: 1 a thing of its own for each tier,
 * 2 one shield that grows.
 */
export type BadgeDirection = 1 | 2;
const INK = "#0d0d0f";
/** The game's five rarity materials (the rankings session's; they become
 *  apps/client/src/rarity-materials.ts). */
const MATERIAL = {
  common: ["#ffe3b8", "#e7b577", "#c38647", "#8a5729", "#5b3617"],
  rare: ["#ffffff", "#a9dbff", "#4d9fe8", "#2464a8", "#123a68"],
  epic: ["#fbeeff", "#d5a3ff", "#9d4cea", "#6023a8", "#36106a"],
  legendary: ["#fffbe2", "#ffe07c", "#f7b32b", "#b76f0b", "#6f3d04"],
  mythic: ["#ffffff", "#ffd0f3", "#c4a8ff", "#8a5fd0", "#4d2686"],
} as const satisfies Record<CosmeticTier, readonly string[]>;

const ink = (w = 2.6) =>
  `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shape = (d: string, fill: string, more = "") =>
  `<path d="${d}" fill="${fill}" ${more}/>`;
const stroke = (d: string, c: string, w: number) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const mirrored = (s: string) =>
  `${s}<g transform="matrix(-1 0 0 1 40 0)">${s}</g>`;
const star = (x: number, y: number, r: number, inner = 0.5) =>
  `M${Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2,
      k = i % 2 ? r * inner : r;
    return `${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`;
  }).join("L")}Z`;

/** A laurel branch up the left side, three big leaves. */
const laurel = (m: readonly string[]) =>
  mirrored(
    `<g ${ink(2.2)}>${shape("M12 35C5 35 2 31 1.500 27 7 26.500 11 29 12 35Z", m[2])}${shape("M6.500 27.500C1.500 24.500.5 20 1.500 16 6.500 17.500 8.500 22 6.500 27.500Z", m[1])}${shape("M5.500 17.500C2 13.500 2.500 9 5 6c3.500 3 4 7.500.5 11.500Z", m[1])}</g>`,
  );
/** A small wing at the left side. */
const wing = (m: readonly string[]) =>
  mirrored(
    `${shape("M12 27C6 28 2 25 .8 20.500 2.500 21 3.500 20.800 4.300 20.300 1.800 18 1.200 14.500 2 11c3 4.500 7 5.500 11 7Z", m[0], ink(2.2))}${stroke("M5.500 20.500c2 1.500 4 2 6.500 1.700", m[2], 1.6)}`,
  );

interface Body {
  /** Behind the body: leaves, wings, a ribbon. */
  behind: string;
  /** The body, and where a sign stands on it. */
  body: string;
  /** What the plain badge carries. */
  plain: string;
  sign: { y: number; k: number };
}
const SHIELD =
  "M20 4.500c4.500 2.500 8.500 3 12.500 2.800.8 12-2.500 20.500-12.500 27.200C10 27.800 6.700 19.300 7.500 7.300 11.500 7.500 15.500 7 20 4.500Z";
const SHIELD_LIT =
  "M20 7.800c-3.500 1.700-6.500 2.300-9.800 2.300 0 9.500 2.500 15.700 9.800 21Z";
const SHIELD_IN =
  "M20 9.500c3 1.500 5.300 2.100 8 2.300 0 8-2 13-8 17.300-6-4.300-8-9.300-8-17.300 2.700-.2 5-.8 8-2.300Z";
const shield = (m: readonly string[]) =>
  `${shape(SHIELD, m[2], ink())}${shape(SHIELD_LIT, m[1])}${shape("M20 31.100c7.300-5.300 9.800-11.500 9.800-21l-2.300-.1c0 8.500-1.800 14-7.500 18.300Z", m[3])}`;

const BODY: Record<BadgeDirection, Record<CosmeticTier, Body>> = {
  1: {
    // A wooden button off an old coat.
    common: (([hi, light, mid, dark, deep]) => ({
      behind: "",
      body: `<circle cx="20" cy="20" r="14" fill="${mid}" ${ink()}/><circle cx="20" cy="20" r="11.300" fill="none" stroke="${light}" stroke-width="2.600"/><path d="M8 24a12.700 12.700 0 0 0 24 0" fill="none" stroke="${dark}" stroke-width="2.600"/>${stroke("M9.500 13.500A12.500 12.500 0 0 1 20 7.700", hi, 2)}`,
      plain: `<g fill="${deep}"><circle cx="15.800" cy="20" r="2.600"/><circle cx="24.200" cy="20" r="2.600"/></g>`,
      sign: { y: 20, k: 0.8 },
    }))(MATERIAL.common),
    // A riveted steel nut.
    rare: (([hi, light, mid, dark, deep]) => ({
      behind: "",
      body: `${shape("M11.500 5h17L37 20l-8.500 15h-17L3 20Z", mid, ink())}${shape("M12.700 7.200h14.600l-3.200 5.600h-8.200L11.700 20H5.500Z", light)}${shape("M34.500 20 27.300 32.800H12.700l3.200-5.600h8.200l4.200-7.200Z", dark)}${stroke("M12.700 7.600h14", hi, 1.8)}`,
      plain: `<circle cx="20" cy="20" r="6.600" fill="${deep}"/><circle cx="20" cy="20" r="4.500" fill="${light}"/><path d="M17 19a3.300 3.300 0 0 1 4-2.400" stroke="${hi}" stroke-width="1.700" fill="none" stroke-linecap="round"/>`,
      sign: { y: 20, k: 0.8 },
    }))(MATERIAL.rare),
    // A cut gem, point down.
    epic: (([hi, light, mid, dark]) => ({
      behind: "",
      body: `${shape("M11 6h18l8 10L20 36.500 3 16Z", mid, ink())}${shape("M11.800 7.800h8.200L13 16H5.800Z", light)}${shape("M20 7.800h8.200L34.200 16H27Z", light)}${shape("M20 7.800 27 16H13Z", hi)}${shape("M5.800 17.800h7.600L19 32.800Z", light)}${shape("M26.600 17.800h7.600L21 32.800Z", dark)}`,
      plain: "",
      sign: { y: 18.5, k: 0.8 },
    }))(MATERIAL.epic),
    // A gold medal in laurel.
    legendary: ((m) => ({
      behind: laurel(m),
      body: `<circle cx="20" cy="19" r="13" fill="${m[2]}" ${ink()}/><path d="M8.600 23a11.800 11.800 0 0 0 22.800 0" fill="none" stroke="${m[3]}" stroke-width="2.400"/><path d="M8.700 15A12 12 0 0 1 31.300 15" fill="none" stroke="${m[0]}" stroke-width="2.200"/><circle cx="20" cy="19" r="8.800" fill="${m[4]}"/>`,
      plain: `${shape(star(20, 19, 8), m[1])}${shape("M20 11v8l-7.600-2.500h5.300Z", m[0])}`,
      sign: { y: 18.5, k: 0.92 },
    }))(MATERIAL.legendary),
    // A winged crystal star.
    mythic: ((m) => ({
      behind: wing(m),
      body: `${shape(star(20, 20, 17, 0.56), m[2], ink())}${shape("M20 5.500V20L15 13.500Z M5.500 15.500 20 20l-8.500 3Z M11.500 31.500 20 20v7.500Z M34.500 15.500 20 20l5-6.500Z M28.500 31.500 20 20l8.500 3Z", m[1])}${shape("M20 5.500V20l5-6.500Z M5.500 15.500 20 20l-5-6.500Z", m[0])}${shape("M11.500 31.500 20 20l-8.500 3Z M28.500 31.500 20 20v7.500Z", m[3])}`,
      plain: `<circle cx="20" cy="20" r="4.600" fill="#ff8bdc" ${ink(1.8)}/><circle cx="18.600" cy="18.600" r="1.500" fill="#fff"/>`,
      sign: { y: 20, k: 0.86 },
    }))(MATERIAL.mythic),
  },
  2: {
    common: ((m) => ({
      behind: "",
      body: `${shield(m)}${stroke("M15 9.500v17M25 9.500v17", m[3], 1.7)}`,
      plain: `<g fill="${m[4]}"><circle cx="20" cy="13" r="2.100"/><circle cx="20" cy="24" r="2.100"/></g>`,
      sign: { y: 18.5, k: 0.8 },
    }))(MATERIAL.common),
    rare: ((m) => ({
      behind: "",
      body: shield(m),
      plain: `${stroke("m13.500 16.500 6.500 5.500 6.500-5.500", INK, 6.5)}${stroke("m13.500 16.500 6.500 5.500 6.500-5.500", m[0], 3.2)}`,
      sign: { y: 18.5, k: 0.8 },
    }))(MATERIAL.rare),
    epic: ((m) => ({
      behind: "",
      body: shield(m),
      plain: `${shape("M20 11.500 26.500 18.500 20 26.500 13.500 18.500Z", m[0], ink(2))}${shape("M20 18.500h6.500L20 26.500Z", m[1])}`,
      sign: { y: 18.5, k: 0.8 },
    }))(MATERIAL.epic),
    legendary: ((m) => ({
      behind: laurel(m),
      body: `<g transform="translate(3 1.500) scale(.85)">${shield(m)}</g>`,
      plain: shape(star(20, 17.5, 7), m[0], ink(2)),
      sign: { y: 17.5, k: 0.86 },
    }))(MATERIAL.legendary),
    mythic: ((m) => ({
      behind: wing(m),
      body: `<g transform="translate(3 3) scale(.85)">${shield(m)}</g>`,
      plain: `${shape("M20 10.500c1 5.500 2.500 7 8 8-5.500 1-7 2.500-8 8-1-5.500-2.500-7-8-8 5.500-1 7-2.500 8-8Z", "#fff", ink(2))}`,
      sign: { y: 18.5, k: 0.86 },
    }))(MATERIAL.mythic),
  },
};
/** Limited: had for a time, not for skill. A wax seal with the event's sign. */
const SEAL = `M${Array.from({ length: 48 }, (_, i) => {
  const a = (i * Math.PI) / 24,
    r = 15.6 + 1.9 * Math.cos(a * 8);
  return `${(20 + r * Math.cos(a)).toFixed(1)} ${(20 + r * Math.sin(a)).toFixed(1)}`;
}).join("L")}Z`;
const LIMITED: Readonly<Record<string, string>> = {
  Founder: `${shape(SEAL, "#5b74f0", ink())}${stroke("M8.500 14.500C10.500 10 14 7.500 19 7.200", "#cdd8ff", 2.4)}<circle cx="20" cy="20" r="10.600" fill="#3b4fc0"/><path d="M20 27.500C14.500 23.500 12 21 12 17.700c0-4.500 6-5.500 8-1.700 2-3.800 8-2.800 8 1.700 0 3.300-2.500 5.800-8 9.800Z" fill="#fff" ${ink(1.8)}/>`,
};

/** The enamel a title's own sign stands on, by direction and tier. */
const SIGN_FIELD: Record<
  BadgeDirection,
  Partial<Record<CosmeticTier, (c: string) => string>>
> = {
  1: {
    epic: (c) => shape("M12.500 9h15l6.300 7.200L20 33 6.200 16.200Z", c),
    legendary: (c) =>
      `<circle cx="20" cy="19" r="10.400" fill="${c}"/><path d="M10.500 17a9.700 9.700 0 0 1 19 0" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.800"/>`,
    mythic: (c) => shape(star(20, 20, 12, 0.56), c),
  },
  2: {
    epic: (c) => shape(SHIELD_IN, c),
    legendary: (c) =>
      `<g transform="translate(3 1.500) scale(.85)">${shape(SHIELD_IN, c)}</g>`,
    mythic: (c) =>
      `<g transform="translate(3 3) scale(.85)">${shape(SHIELD_IN, c)}</g>`,
  },
};

const svg = (body: string) =>
  `<svg class="title-badge" viewBox="0 0 40 40" aria-hidden="true">${body}</svg>`;
const spark = (x: number, y: number, r: number, cls: string) =>
  shape(
    `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`,
    "#fff",
    `class="${cls}"`,
  );
/**
 * What moves, from Epic up (title-badges.css): a glint, a slow shine over the
 * gold, sparks and a turning color. Opacity and transform only, each faded in
 * and out; the badge is whole without it, as Low and Reduce motion show it.
 */
const MOVES: Partial<Record<CosmeticTier, string>> = {
  epic: spark(12.5, 11, 7, "tb-glint"),
  legendary: `<clipPath id="tb-disc"><circle cx="20" cy="19" r="12"/></clipPath><g clip-path="url(#tb-disc)"><path class="tb-shine" d="M-4 38 10 0h7L3 38Z" fill="#fff"/></g>`,
  mythic: `${shape(star(20, 20, 15, 0.56), "#7fe3ff", 'class="tb-tint"')}${spark(8, 8, 5, "tb-spark")}${spark(33, 10, 4, "tb-spark is-2")}${spark(30, 33, 4.5, "tb-spark is-3")}`,
};
const sign = (id: OrnamentId, { y, k }: Body["sign"]) =>
  `<g transform="translate(20 ${y}) scale(${k}) translate(-14 -13)">${ORNAMENTS[id]}</g>`;

/** A tier's plain badge. */
export function tierBadge(
  tier: CosmeticTier,
  direction: BadgeDirection,
  moving = false,
) {
  const b = BODY[direction][tier];
  return svg(b.behind + b.body + b.plain + (moving ? (MOVES[tier] ?? "") : ""));
}
/** A title's badge: its own sign on its tier's body, or the tier's alone. */
export function titleBadge(
  name: string,
  direction: BadgeDirection,
  moving = false,
) {
  if (LIMITED[name]) return svg(LIMITED[name]);
  const tier = titleTier(name),
    own = TITLE_DESIGNS[name];
  if (!own) return tierBadge(tier, direction, moving);
  const b = BODY[direction][tier];
  // The turning color would cover the sign: only the sparks stay.
  return svg(
    b.behind +
      b.body +
      (SIGN_FIELD[direction][tier]?.(own.field) ?? "") +
      sign(own.left, b.sign) +
      (moving ? (MOVES[tier] ?? "").replace(/<path[^>]*tb-tint"\/>/, "") : ""),
  );
}
