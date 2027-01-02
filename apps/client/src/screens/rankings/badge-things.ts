import { INK, MATERIAL } from "../../art/rarity-materials";
import { at, line, solid, type Pen } from "./badge-pen";
import { raidMask } from "./badge-raid";

/** The rankings that have a badge (a champion's is its own face). */
export type BadgeKind =
  | "week"
  | "pvp"
  | "medals"
  | "raids"
  | "spire"
  | "fishing"
  | "together"
  | "kindness";

/** The sun's twelve rays, from the top clockwise. */
const RAYS = Array.from({ length: 24 }, (_, i) => {
  const a = (i * Math.PI) / 12 - Math.PI / 2,
    r = i % 2 ? 22 : 32;
  return `${(40 + r * Math.cos(a)).toFixed(1)} ${(38.5 + r * Math.sin(a)).toFixed(1)}`;
});

/** Each ranking's thing, standing on y = 70. */
export const THING: Record<BadgeKind, (p: Pen) => string> = {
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
  // A two-handled cup.
  medals: ({ m, face }) =>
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
  raids: raidMask,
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
  together: ({ m, face }) =>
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
