import { RANK_TIERS } from "../../../../packages/shared/src/accounts";
import { INK, tinted, type Material } from "./rarity-materials";

/**
 * The seven PvP ranks' signs (owner, 2 Jan: direction A), one a tier in the
 * order of RANK_TIERS: the thing the tier is named for, in the tier's color.
 * Drawn on 48 by 48, light from the top left. `small` is beside a name
 * (under 24 px): the same thing without its fine lines. Shown through
 * rank-badge.ts, never on its own.
 */
export interface RankSign {
  /** What the dark edge goes round: only what `draw` paints at that size. */
  outline: (small: boolean) => readonly string[];
  draw: (small: boolean) => string;
}
/** Each tier's shaded side: deeper in its own hue, never gone gray. */
const SHADE = [
  "#3a8f45",
  "#dd8a14",
  "#d4482a",
  "#1b8fb0",
  "#7a3fd0",
  "#c2264f",
  "#e08a1e",
];
const material = (tier: number): Material => ({
  ...tinted(RANK_TIERS[tier].color),
  dark: SHADE[tier],
});
const at = (d: string, fill: string, o = 1) =>
  `<path d="${d}" fill="${fill}"${o < 1 ? ` fill-opacity="${o}"` : ""}/>`;
const line = (d: string, c: string, w: number) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** A part in front of another: its own thin dark rim parts the two. */
const rimmed = (d: string, fill: string, w: number) =>
  `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" paint-order="stroke"/>`;

/** An eight-pointed star, its long points up, down and to the sides. */
const star = (long: number, short: number, dip: number) =>
  Array.from({ length: 16 }, (_, i) => {
    const r = i % 2 ? dip : i % 4 ? short : long,
      a = (i * Math.PI) / 8 - Math.PI / 2;
    return `${(24 + r * Math.cos(a)).toFixed(1)} ${(24 + r * Math.sin(a)).toFixed(1)}`;
  });
const closed = (points: string[]) => `M${points.join("L")}Z`;

/** A seedling with two leaves on its mound. */
function sprout(): RankSign {
  const m = material(0),
    shape =
      "M24 27C12 29 4 21 3 8c12-1 20 6 21 19ZM24 22C24 10 32 3 45 3c1 13-7 21-21 19ZM21.5 24h5v11h-5ZM9 44c0-7 6-11 15-11s15 4 15 11Z";
  return {
    outline: () => [shape],
    draw(small) {
      return (
        at(shape, m.mid) +
        at("M24 27C12 29 4 21 3 8c8 4 15 10 21 19Z", m.dark, 0.75) +
        at("M24 22C24 10 32 3 45 3 37 8 30 14 24 22Z", m.light) +
        at("M9 44c0-7 6-11 15-11s15 4 15 11Z", m.dark) +
        (small ? "" : at("M12 41c1-4 5-6 11-6-4 1-7 3-8 6Z", m.light, 0.6))
      );
    },
  };
}
/** A bolt of lightning. */
function spark(): RankSign {
  const m = material(1),
    shape = "M30 2 8 27h12l-5 19 25-28H27Z";
  return {
    outline: () => [shape],
    draw(small) {
      return (
        at(shape, m.mid) +
        at("M30 2 8 27h5L27 6Z", m.hi, 0.9) +
        at("M40 18 15 46l4-16 12-12Z", m.dark, 0.7) +
        (small ? "" : at("M27 18h13l-3.5 4H25Z", m.light, 0.8))
      );
    },
  };
}
/** A flame, white at its heart. */
function flare(): RankSign {
  const m = material(2),
    shape =
      "M26 2c1 9 15 14 15 28 0 10-7 16-17 16S7 40 7 30c0-7 4-10 6-16 1 4 3 6 5 7 0-8 2-14 8-19Z";
  return {
    outline: () => [shape],
    draw(small) {
      return (
        at(shape, m.mid) +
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
            ) + line("M12 26c-2 5-1 10 2 14", m.light, 1.8))
      );
    },
  };
}
/** A whirlwind. */
function tempest(): RankSign {
  const m = material(3),
    shape =
      "M3 9c0-4 9-6 21-6s21 2 21 6c0 3-2 5-5 6 3 3 1 6-4 8 2 3 0 6-4 7 1 3-1 6-4 7 0 4-3 7-8 9 2-3 2-6 0-9-4-1-6-4-5-7-4-1-6-4-4-7-5-2-6-5-4-8-3-1-4-3-4-6Z";
  return {
    outline: () => [shape],
    draw(small) {
      const gust = small ? 3 : 2;
      return (
        at(shape, m.mid) +
        at(
          "M45 9c0 3-2 5-5 6 3 3 1 6-4 8 2 3 0 6-4 7 1 3-1 6-4 7 0 4-3 7-8 9 3-6 4-10 5-14 3-8 8-14 15-26Z",
          m.dark,
          0.7,
        ) +
        `<ellipse cx="24" cy="8.5" rx="17.5" ry="3.6" fill="${m.deep}"/>` +
        line("M7 15c8 4 22 4 30 1M12 23c6 3 15 3 21 1", m.hi, gust) +
        (small
          ? ""
          : line("M17 30.5c4 2 9 2 12 .5M20 37.5c2 1 5 1 7 0", m.hi, 1.8) +
            at("M19 7.5c4-1.5 10-1.5 14 .5-4 1-10 1-14-.5Z", m.mid))
      );
    },
  };
}
/** The light a prism lets out, top to bottom. */
const LIGHT = ["#ff7f8e", "#ffd65b", "#6fe3a0", "#6cc8ff"];
/** That light in even bands; a small badge has three, so each still shows. */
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
/** A glass prism that splits a ray of light. */
function prism(): RankSign {
  const m = material(4),
    glass = "M22 4 42 41H2Z";
  return {
    outline: () => ["M28 14 48 17v20L35 28Z", glass],
    draw: (small) =>
      lightBands(small ? [LIGHT[0], LIGHT[1], LIGHT[3]] : LIGHT) +
      rimmed(glass, m.mid, small ? 4 : 2.6) +
      at("M22 4 42 41 26 33Z", m.dark) +
      at("M2 41 26 33l16 8Z", m.deep) +
      at("M22 4 2 41 26 33Z", m.light, 0.55) +
      at("M22 4 2 41l5-2L22.5 11Z", m.hi, 0.95) +
      (small
        ? ""
        : line("M12 27 24 21", "#fff", 2.4) +
          line("M24 21 31 20M24 21l8.5 3.5", m.hi, 1.3) +
          line("M22 4 26 33 42 41M26 33 2 41", m.hi, 0.8)),
  };
}
/** An exploding star; larger, a comet swings round it. */
function nova(): RankSign {
  const m = material(5),
    points = star(23.5, 19, 12),
    shape = closed(points),
    comet = "M5 31c-5 6 12 4 24-3S47 12 42 13";
  return {
    outline: () => [shape],
    draw(small) {
      return (
        at(shape, m.mid) +
        at(`M24 24 ${points.slice(0, 9).join("L")}Z`, m.dark, 0.65) +
        at(closed(star(16, 13, 8.5)), "#ffc27a") +
        `<circle cx="24" cy="24" r="6.5" fill="#fffbe2"/>` +
        (small
          ? ""
          : line(comet, INK, 5) +
            line(comet, "#ffd9df", 2.2) +
            `<circle cx="42" cy="13" r="3.6" fill="${m.light}" stroke="${INK}" stroke-width="1.4"/>`)
      );
    },
  };
}

const mirrored = (s: string) =>
  `${s}<g transform="translate(48 0) scale(-1 1)">${s}</g>`;
/** The mirror image of a path of absolute M, C, L and Z. */
const mirrorPath = (d: string) => {
  let x = false;
  return d.replace(/-?\d+(\.\d+)?/g, (n) => {
    x = !x;
    return x ? String(+(48 - +n).toFixed(2)) : n;
  });
};
/** The phoenix's left wing, swept up and out: four flame feathers. */
const WING =
  "M21 20C15 18 7 11 2 -2C0 3 0 7 1 11C-1 10 -2 9 -3 7C-3 13 0 17 3 20C1 20 0 19 -2 18C0 23 4 26 8 27C7 28 5 28 4 27C8 32 15 33 21 29Z";
/** Its body: a proud neck, a small head turned right, a hooked beak. */
const BODY =
  "M24 35C18 31 16 26 18 21C19.5 17 22 14 21.5 10C21 5 23 1 27 1C30 1 32 2.5 32.5 5C35 5.5 36.5 7.5 35.5 10.5C34.5 8.8 32.5 8.5 30.5 9C28 11.5 28 13.5 29 16C32 21 31 30 24 35Z";
const CREST =
  "M26 2C23 1 20 -1 18 -4C18 -1 19 1 20 2C18 2 16 1.5 14 0C16 4 19 6.5 23 7Z";
/** Its tail: a long plume, and one on each side that curls away. */
const PLUME = "M24 30C20 37 20 44 24 52C28 44 28 37 24 30Z";
const SIDE_PLUME =
  "M22 30C20 37 15 43 6 44.5C4 45 2.5 44 1.5 42C1 47 5 51 11 50.5C20 49 25 41 25 32Z";
/** A golden phoenix rising. */
function legend(): RankSign {
  const gold = "#ffc93d",
    flame = material(6).dark,
    pale = "#fff3c4";
  return {
    outline: (small) => [
      WING,
      mirrorPath(WING),
      SIDE_PLUME,
      mirrorPath(SIDE_PLUME),
      PLUME,
      BODY,
      ...(small ? [] : [CREST]),
    ],
    draw: (small) =>
      mirrored(
        at(WING, flame) +
          at(
            "M21 20C15 18 7 11 2 -2C0 3 0 7 1 11C4 15 7 18 11 20C8 20 5 19 3 20C7 25 14 26 21 25Z",
            gold,
          ) +
          at("M21 20C15 18 7 11 2 -2C3 8 10 18 21 23Z", pale) +
          at(SIDE_PLUME, flame) +
          at("M22 30C20 37 15 43 6 44.5C11 47 20 44 24 32Z", gold) +
          (small
            ? ""
            : line(
                "M1.5 12C5 17 11 21 19 22.5M4 20.5C8 24 13 26 19 26.2M5 7C8 12 12 16 18 18.5",
                "#b3540f",
                0.9,
              ) + `<circle cx="7" cy="47.2" r="1.6" fill="#ff5470"/>`),
      ) +
      rimmed(PLUME, "#ff7a3c", small ? 2.4 : 1.8) +
      at("M24 34C22 39 22 44 24 49C26 44 26 39 24 34Z", "#ffe07a") +
      (small ? "" : at("M24 41.5l1.6 3.5L24 49l-1.6-4Z", "#ff5470")) +
      (small ? "" : rimmed(CREST, "#ff7a3c", 1.6)) +
      rimmed(BODY, gold, small ? 2.6 : 1.8) +
      at(
        "M24 35C29 30 30 24 27 17C25.5 13 26 10 28 7L30.5 9C28 11.5 28 13.5 29 16C32 21 31 30 24 35Z",
        flame,
      ) +
      (small
        ? ""
        : at(
            "M22 17C19 22 19 27 23 32C26 28 26 22 24.5 18C24 16 23.5 15 24 12C23.5 14 23 15.5 22 17Z",
            pale,
          ) +
          line(
            "M21 22.5c1.2 1 2.5 1 3.8 0M21 26.5c1.3 1 2.7 1 4 0",
            "#d9a13a",
            0.9,
          ) +
          at(
            "M32.5 5C35 5.5 36.5 7.5 35.5 10.5C34.5 8.8 32.5 8.5 31 8.7Z",
            "#8a4a12",
          ) +
          `<circle cx="29.3" cy="5.2" r=".95" fill="${INK}"/>`),
  };
}

/** One sign a tier, lowest first. */
export const RANK_SIGNS: readonly RankSign[] = [
  sprout(),
  spark(),
  flare(),
  tempest(),
  prism(),
  nova(),
  legend(),
];
