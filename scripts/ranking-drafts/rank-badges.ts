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
  "M24 27C12 29 4 21 3 8c12-1 20 6 21 19ZM24 22C24 10 32 3 45 3c1 13-7 21-21 19ZM21.5 24h5v11h-5ZM9 44c0-7 6-11 15-11s15 4 15 11Z",
  "M30 2 8 27h12l-5 19 25-28H27Z",
  "M26 2c1 9 15 14 15 28 0 10-7 16-17 16S7 40 7 30c0-7 4-10 6-16 1 4 3 6 5 7 0-8 2-14 8-19Z",
  "M3 9c0-4 9-6 21-6s21 2 21 6c0 3-2 5-5 6 3 3 1 6-4 8 2 3 0 6-4 7 1 3-1 6-4 7 0 4-3 7-8 9 2-3 2-6 0-9-4-1-6-4-5-7-4-1-6-4-4-7-5-2-6-5-4-8-3-1-4-3-4-6Z",
  "M22 4 42 41H2Z",
  starPath(star(23.5, 19, 12)),
  "M17 1c3 0 4.5 1 5.5 2.5C22.5 2 23 .5 25-1c.5 2 .8 4 .6 6C28.5 5.5 30 8 30 11l3 2-3.5 1.5C30 19 32 22 32 27c0 5-3 8-4 11l4 7-5-2-3 4-3-4-5 2 4-7c-1-3-4-6-4-11 0-5 2-8 2.5-13C18.5 8.5 19 7 20 6 19 4 18.5 3 17 1Z",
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
/** The phoenix's left wing, raised, three long feathers. */
const WING =
  "M20 31C10 33 3 28 0 17c3 2 5 2.5 7 2.5C3 15 2 10 3 3c5 7 14 10 18 18Z";
/** The light a prism lets out, top to bottom. */
const LIGHT = ["#ff7f8e", "#ffd65b", "#6fe3a0", "#6cc8ff"];
const LIGHT_OUT = "M28 14 48 17v20L35 28Z";
/** The light in even bands; a small badge has three, so each still shows. */
const lightBands = (colors: string[]) =>
  colors
    .map((c, n) => {
      const a = n / colors.length,
        b = (n + 1) / colors.length;
      return at(
        `M${28 + 7 * a} ${14 + 14 * a} 48 ${17 + 20 * a}V${17 + 20 * b}L${28 + 7 * b} ${14 + 14 * b}Z`,
        c,
      );
    })
    .join("");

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
    (small ? "" : at("M27 18h13l-3.5 4H25Z", m.light, 0.8)),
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
          "M23.5 46c-3 0-5-2-5-5 0-3 3-5 4-8 2 3 6 4 6 8 0 3-2 5-5 5Z",
          "#fffbe2",
        ) + line("M12 26c-2 5-1 10 2 14", m.light, 1.8)),
  (m, small) =>
    at(SHAPE[3], m.mid) +
    at(
      "M45 9c0 3-2 5-5 6 3 3 1 6-4 8 2 3 0 6-4 7 1 3-1 6-4 7 0 4-3 7-8 9 3-6 4-10 5-14 3-8 8-14 15-26Z",
      m.dark,
      0.7,
    ) +
    `<ellipse cx="24" cy="8.5" rx="17.5" ry="3.6" fill="${m.deep}"/>` +
    line("M7 15c8 4 22 4 30 1", m.hi, small ? 3 : 2) +
    line("M12 23c6 3 15 3 21 1", m.hi, small ? 3 : 2) +
    (small
      ? ""
      : line("M17 30.5c4 2 9 2 12 .5M20 37.5c2 1 5 1 7 0", m.hi, 1.8) +
        at("M19 7.5c4-1.5 10-1.5 14 .5-4 1-10 1-14-.5Z", m.mid)),
  (m, small) =>
    lightBands(small ? [LIGHT[0], LIGHT[1], LIGHT[3]] : LIGHT) +
    `<path d="${SHAPE[4]}" fill="${INK}" stroke="${INK}" stroke-width="${small ? 4 : 2.6}" stroke-linejoin="round"/>` +
    at(SHAPE[4], m.mid) +
    at("M22 4 42 41 26 33Z", m.dark) +
    at("M2 41 26 33l16 8Z", m.deep) +
    at("M22 4 2 41 26 33Z", m.light, 0.55) +
    at("M22 4 2 41l5-2L22.5 11Z", m.hi, 0.95) +
    (small
      ? ""
      : line("M12 27 24 21", "#fff", 2.4) +
        line("M24 21 31 20M24 21l8.5 3.5", m.hi, 1.3) +
        line("M22 4 26 33 42 41M26 33 2 41", m.hi, 0.8)),
  (m, small) => {
    const p = star(23.5, 19, 12);
    const half = `M24 24 ${p.slice(0, 9).join("L")}Z`;
    return (
      at(SHAPE[5], m.mid) +
      at(half, m.dark, 0.65) +
      at(starPath(star(16, 13, 8.5)), "#ffc27a") +
      `<circle cx="24" cy="24" r="6.5" fill="#fffbe2"/>` +
      (small
        ? ""
        : line("M5 31c-5 6 12 4 24-3S47 12 42 13", INK, 5) +
          line("M5 31c-5 6 12 4 24-3S47 12 42 13", "#ffd9df", 2.2) +
          `<circle cx="42" cy="13" r="3.6" fill="${m.light}" stroke="${INK}" stroke-width="1.4"/>`)
    );
  },
  (m, small) =>
    mirrored(
      at(WING, m.mid) +
        at("M20 31C10 33 3 28 0 17c5 7 12 10 20 9Z", "#f0902a") +
        at("M3 3c5 7 14 10 18 18l-1 3C12 21 5 15 3 3Z", "#fff3c4") +
        (small
          ? ""
          : line("M7 19.5c4 3 8 4.5 13 5M6 11c3 5 8 8 14 10", "#b3540f", 1.1)),
    ) +
    `<path d="${SHAPE[6]}" fill="${INK}" stroke="${INK}" stroke-width="${small ? 3 : 2.4}" stroke-linejoin="round"/>` +
    at(SHAPE[6], "#ffc93d") +
    at(
      "M24 4 25-1c.5 2 .8 4 .6 6C28.5 5.5 30 8 30 11l3 2-3.5 1.5C30 19 32 22 32 27c0 5-3 8-4 11l4 7-5-2-3 4Z",
      "#f0902a",
    ) +
    at(
      "M24 18c3 3 4.5 6 4.5 9.5S26.5 34 24 36c-2.5-2-4.5-5-4.5-8.5S21 21 24 18Z",
      "#fff3c4",
    ) +
    at("M24 36l2.5 5.5L24 47l-2.5-5.5Z", "#ff5470") +
    (small
      ? ""
      : `<circle cx="25.6" cy="10.5" r="1.3" fill="${INK}"/>` +
        line(
          "M22 24c1.5 1 2.5 1 4 0M21.5 28.5c2 1.2 3 1.2 5 0",
          "#d9a13a",
          1.1,
        )),
];

/** B's crests: plainer low down, a star and wings at the top. */
const CREST = [
  "M24 3a21 21 0 1 1 0 42 21 21 0 1 1 0-42Z",
  "M24 1 47 24 24 47 1 24Z",
  "M24 2 43 9v16c0 11-8 18-19 21C13 43 5 36 5 25V9Z",
  "M24 1 44 12.5v23L24 47 4 35.5v-23Z",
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
        ? `<path d="${body}" fill="${INK}" stroke="${INK}" stroke-width="3.4"/>`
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
      : tier === 4
        ? [LIGHT_OUT, SHAPE[4]]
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
    edge = small ? (54 / px) * 2.8 : 3.4;
  const rim = OUTLINE(way, tier)
    .map((d) => {
      const p = `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${edge}" stroke-linejoin="round"/>`;
      return d === WING ? mirrored(p) : p;
    })
    .join("");
  const plate =
    step === null
      ? ""
      : `<path d="M11 49h26l-3 9H14Z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>${Array.from({ length: 3 - step }, (_, i) => `<path d="M${24 + (i - (2 - step) / 2) * 5 - 1.2} 50.5h2.4v6h-2.4Z" fill="${m.light}"/>`).join("")}`;
  const h = step === null ? 54 : 64;
  return `<svg width="${px}" height="${(px * h) / 54}" viewBox="-3 -3 54 ${h}" overflow="visible">${rim}${(way === "A" ? A[tier] : B(tier))(m, small)}${plate}</svg>`;
}
