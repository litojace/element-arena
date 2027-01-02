import {
  INK,
  tinted,
  type Material,
} from "../../apps/client/src/art/rarity-materials";
import { RANK_TIERS } from "../../packages/shared/src/accounts";

/**
 * Drafts of the seven PvP rank badges (owner, 2 Jan), two directions:
 * A, the thing its tier is named for; B, the same sign struck on a crest.
 * 48 by 48; a large one has its step's numeral on a plate under it.
 */
type Draw = (m: Material, small: boolean) => string;
const at = (d: string, fill: string, o = 1) =>
  `<path d="${d}" fill="${fill}"${o < 1 ? ` fill-opacity="${o}"` : ""}/>`;
const line = (d: string, c: string, w: number) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const mirrored = (s: string) =>
  `${s}<g transform="translate(48 0) scale(-1 1)">${s}</g>`;

const star = (long: number, short: number, dip: number, c = 24) =>
  Array.from({ length: 16 }, (_, i) => {
    const r = i % 2 ? dip : i % 4 ? short : long,
      a = (i * Math.PI) / 8 - Math.PI / 2;
    return `${(c + r * Math.cos(a)).toFixed(1)} ${(c + r * Math.sin(a)).toFixed(1)}`;
  });
const starPath = (p: string[]) => `M${p.join("L")}Z`;

/** Each tier's outline: what reads at 16 px. */
const SHAPE = [
  "M24 27C12 29 4 21 3 8c12-1 20 6 21 19ZM24 22C24 10 32 3 45 3c1 13-7 21-21 19ZM21.500 24h5v11h-5ZM9 44c0-7 6-11 15-11s15 4 15 11Z",
  "M30 2 8 27h12l-5 19 25-28H27Z",
  "M26 2c1 9 15 14 15 28 0 10-7 16-17 16S7 40 7 30c0-7 4-10 6-16 1 4 3 6 5 7 0-8 2-14 8-19Z",
  "M3 9c0-4 9-6 21-6s21 2 21 6c0 3-2 5-5 6 3 3 1 6-4 8 2 3 0 6-4 7 1 3-1 6-4 7 0 4-3 7-8 9 2-3 2-6 0-9-4-1-6-4-5-7-4-1-6-4-4-7-5-2-6-5-4-8-3-1-4-3-4-6Z",
  "M13 4h22l11 14-22 28L2 18Z",
  starPath(star(23.5, 19, 12)),
  "M14 42 10.500 20l7.500 6 6-15 6 15 7.500-6L34 42Z",
] as const;
/** Each tier's shaded side: deeper in its own hue, never gone gray. */
const SHADE = [
  "#3a8f45",
  "#dd8a14",
  "#d4482a",
  "#1b8fb0",
  "#7a3fd0",
  "#c2264f",
  "#d99a25",
];
const WING = "M14 39C5 38 0 30 1 13c3 3 5 4 7 5 0-3 0-5-.5-8 4 4 7 9 9 16Z";

const A: Draw[] = [
  (m, small) =>
    at(SHAPE[0], m.mid) +
    at("M24 27C12 29 4 21 3 8c8 4 15 10 21 19Z", m.dark, 0.75) +
    at("M24 22C24 10 32 3 45 3 37 8 30 14 24 22Z", m.light) +
    at("M9 44c0-7 6-11 15-11s15 4 15 11Z", m.dark) +
    (small ? "" : at("M12 41c1-4 5-6 11-6-4 1-7 3-8 6Z", m.light, 0.6)),
  (m, small) =>
    at(SHAPE[1], m.mid) +
    at("M30 2 8 27h5L27 6Z", m.hi, 0.9) +
    at("M40 18 15 46l4-16 12-12Z", m.dark, 0.7) +
    (small ? "" : at("M27 18h13l-3.500 4H25Z", m.light, 0.8)),
  (m, small) =>
    at(SHAPE[2], m.mid) +
    at(
      "M26 2c1 9 15 14 15 28 0 10-7 16-17 16 7-4 10-9 9-16C32 19 25 14 26 2Z",
      m.dark,
      0.6,
    ) +
    at(
      "M24 46c-6 0-10-4-10-9 0-6 5-8 7-14 2 5 12 7 12 14 0 5-4 9-9 9Z",
      "#ffe07a",
    ) +
    (small
      ? ""
      : at(
          "M23.500 46c-3 0-5-2-5-5 0-3 3-5 4-8 2 3 6 4 6 8 0 3-2 5-5 5Z",
          "#fffbe2",
        ) + line("M12 26c-2 5-1 10 2 14", m.light, 1.8)),
  (m, small) =>
    at(SHAPE[3], m.mid) +
    at(
      "M45 9c0 3-2 5-5 6 3 3 1 6-4 8 2 3 0 6-4 7 1 3-1 6-4 7 0 4-3 7-8 9 3-6 4-10 5-14 3-8 8-14 15-26Z",
      m.dark,
      0.7,
    ) +
    `<ellipse cx="24" cy="8.500" rx="17.500" ry="3.600" fill="${m.deep}"/>` +
    line("M7 15c8 4 22 4 30 1", m.hi, small ? 3 : 2) +
    line("M12 23c6 3 15 3 21 1", m.hi, small ? 3 : 2) +
    (small
      ? ""
      : line("M17 30.500c4 2 9 2 12 .5M20 37.500c2 1 5 1 7 0", m.hi, 1.8) +
        at("M19 7.500c4-1.500 10-1.500 14 .5-4 1-10 1-14-.5Z", m.mid)),
  (m, small) =>
    at(SHAPE[4], m.mid) +
    at("M13 4 2 18h12Z", m.hi) +
    at("M13 4h22l-1 0L24 18h-10Z", m.light) +
    at("M35 4 24 18h10Z", "#ff9fe0") +
    at("M35 4l11 14H34Z", m.mid) +
    at("M2 18h12l10 28Z", "#8fd8ff") +
    at("M14 18h20L24 46Z", m.mid) +
    at("M34 18h12L24 46Z", m.dark) +
    (small
      ? ""
      : at("M14 18h10v28Z", m.light, 0.55) +
        line(
          "M13 4 14 18 24 4 34 18 35 4M2 18h44M14 18l10 28 10-28",
          m.deep,
          0.9,
        ) +
        at("M8 15l4-6 .5 6Z", "#fff")),
  (m, small) => {
    const p = star(23.5, 19, 12);
    const half = `M24 24 ${p.slice(0, 9).join("L")}Z`;
    return (
      at(SHAPE[5], m.mid) +
      at(half, m.dark, 0.65) +
      at(starPath(star(16, 13, 8.5)), "#ffc27a") +
      `<circle cx="24" cy="24" r="6.500" fill="#fffbe2"/>` +
      (small
        ? ""
        : line("M5 31c-5 6 12 4 24-3S47 12 42 13", INK, 5) +
          line("M5 31c-5 6 12 4 24-3S47 12 42 13", "#ffd9df", 2.2) +
          `<circle cx="42" cy="13" r="3.600" fill="${m.light}" stroke="${INK}" stroke-width="1.400"/>`)
    );
  },
  (m, small) =>
    mirrored(
      at(WING, "#fff6dd") +
        at("M14 39C5 38 0 30 1 13c2 9 6 17 13 21Z", "#d9c48f") +
        (small
          ? ""
          : line("M4 20c2 5 5 9 9 12M8.500 17c1 5 3 9 6 12", "#a88c4e", 1.2)),
    ) +
    `<path d="${SHAPE[6]}" fill="${INK}" stroke="${INK}" stroke-width="${small ? 4 : 3}" stroke-linejoin="round"/>` +
    at(SHAPE[6], m.mid) +
    at("M24 11l6 15 7.500-6L34 42H24Z", "#d99a25", 0.75) +
    at("M10.500 20l7.500 6 6-15-4 25-7-3Z", m.hi, 0.85) +
    at("M13 36h22l-1 6H14Z", "#b76f0b") +
    `<path d="M24 23l4.500 5.500L24 34l-4.500-5.500Z" fill="#ff5470" stroke="${INK}" stroke-width="1.200"/>` +
    (small
      ? ""
      : at("M24 24.500v8l-3-4Z", "#ffc2cd") +
        `<g fill="#fffbe2" stroke="${INK}" stroke-width="1.200"><circle cx="24" cy="9" r="2.600"/><circle cx="10" cy="19" r="2.200"/><circle cx="38" cy="19" r="2.200"/></g>`),
];

/** B's crests: plainer low down, a star and wings at the top. */
const CREST = [
  "M24 3a21 21 0 1 1 0 42 21 21 0 1 1 0-42Z",
  "M24 1 47 24 24 47 1 24Z",
  "M24 2 43 9v16c0 11-8 18-19 21C13 43 5 36 5 25V9Z",
  "M24 1 44 12.500v23L24 47 4 35.500v-23Z",
  "M15 2h18l13 13v18L33 46H15L2 33V15Z",
  starPath(star(23.5, 22, 16)),
  "M24 8 38 13v13c0 10-6 16-14 20-8-4-14-10-14-20V13Z",
];
const B = (tier: number): Draw => {
  return (m, small) => {
    const body = CREST[tier],
      inner = `transform="translate(24 24) scale(.8) translate(-24 -24)"`;
    const wings =
      tier === 6
        ? mirrored(
            at(WING, "#fff6dd") +
              at("M14 39C5 38 0 30 1 13c2 9 6 17 13 21Z", "#d9c48f"),
          )
        : "";
    const sign = tier === 6 ? 0.5 : small ? 0.66 : 0.58;
    return (
      wings +
      (tier === 6
        ? `<path d="${body}" fill="${INK}" stroke="${INK}" stroke-width="3.400"/>`
        : "") +
      at(body, m.mid) +
      `<clipPath id="half${tier}${small ? "s" : ""}"><path d="M24 0h24v48H24Z"/></clipPath><g clip-path="url(#half${tier}${small ? "s" : ""})">${at(body, m.dark, 0.8)}</g>` +
      (small
        ? ""
        : `<g ${inner}>${at(body, m.light, 0.35)}<path d="${body}" fill="none" stroke="${m.deep}" stroke-width="2"/></g>`) +
      `<g transform="translate(24 ${tier === 6 ? 26 : 24}) scale(${sign}) translate(-24 -24)">${`<path d="${SHAPE[tier]}" fill="${m.deep}" stroke="${m.deep}" stroke-width="6" stroke-linejoin="round"/>`}${at(SHAPE[tier], "#fff8e6")}</g>`
    );
  };
};
const OUTLINE = (way: "A" | "B", tier: number) =>
  way === "A"
    ? tier === 6
      ? [WING, SHAPE[6]]
      : [SHAPE[tier]]
    : tier === 6
      ? [WING, CREST[6]]
      : [CREST[tier]];

/** `px`: the size it is shown at, for an edge of about 1 px when small. */
export function rankBadgeDraft(
  way: "A" | "B",
  tier: number,
  px: number,
  step: 0 | 1 | 2 | null = null,
) {
  const small = px < 30,
    m = { ...tinted(RANK_TIERS[tier].color), dark: SHADE[tier] },
    edge = small ? (48 / px) * 2 : 3.4;
  const rim = OUTLINE(way, tier)
    .map((d) => {
      const p = `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${edge}" stroke-linejoin="round"/>`;
      return d === WING ? mirrored(p) : p;
    })
    .join("");
  const plate =
    step === null
      ? ""
      : `<path d="M11 49h26l-3 9H14Z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>${Array.from({ length: 3 - step }, (_, i) => `<path d="M${24 + (i - (2 - step) / 2) * 5 - 1.2} 50.500h2.400v6h-2.400Z" fill="${m.light}"/>`).join("")}`;
  const h = step === null ? 54 : 64;
  return `<svg width="${px}" height="${(px * h) / 54}" viewBox="-3 -3 54 ${h}" overflow="visible">${rim}${(way === "A" ? A[tier] : B(tier))(m, small)}${plate}</svg>`;
}
