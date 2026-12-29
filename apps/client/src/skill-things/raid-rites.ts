/**
 * The raid rites as things (what each does is in its card's words). The six
 * every boss offers; a boss's own rites follow once the look is chosen.
 */
import type { RaidRite } from "../../../../packages/shared/src/raid";
import { INK, at, bolt, footShadow, ink, line, shape, type Thing } from "./kit";
import { tile, type TileLook } from "./tile";
import { ensureSkillArtDefs } from "../skill-art";

/** The raid's hall: a stone floor and the light of its high window. */
const hall = (floor: string, seam: string, beam: string) =>
  `<path d="M20 0H44L56 50H8Z" fill="${beam}" opacity=".16"/><path d="M0 48H64V64H0Z" fill="${floor}"/><path d="M0 48H64M0 56H64M16 48L10 56M48 48L54 56M32 48V56M22 56L18 64M42 56L46 64" stroke="${seam}" stroke-width="1.200" fill="none"/>`;
const pawPrint = (x: number, y: number, s: number, fill: string) =>
  at(
    x,
    y,
    0,
    s,
    `<g fill="${fill}"><path d="M0 -1C4 -1 7 3 6.500 6C6 9 3 8 0 8C-3 8 -6 9 -6.500 6C-7 3 -4 -1 0 -1Z"/><ellipse cx="-7" cy="-2" rx="2.200" ry="3" transform="rotate(-24 -7 -2)"/><ellipse cx="-2.500" cy="-6" rx="2.300" ry="3.200"/><ellipse cx="2.500" cy="-6" rx="2.300" ry="3.200"/><ellipse cx="7" cy="-2" rx="2.200" ry="3" transform="rotate(24 7 -2)"/></g>`,
  );

export const RAID_RITE_THINGS: Partial<Record<RaidRite, Thing>> = {
  // An open umbrella, planted: whoever stands near is under it.
  shelter: {
    el: "light",
    draw: () =>
      footShadow(33, 58, 12, 3) +
      line("M32 28V52Q32 58 37.500 58Q42 58 42 53", "#0d0d0f", 8) +
      line("M32 28V52Q32 58 37.500 58Q42 58 42 53", "#b9793f", 4) +
      line("M30.900 30V51", "#e6b478", 1.4) +
      line("M32 4V8", "#0d0d0f", 6.4) +
      line("M32 4V8", "#ffd65b", 3) +
      shape(
        "M3 34Q5 8 32 7Q59 8 61 34Q56 29 51 34Q46.500 28 42 34Q37 28 32 34Q27 28 22 34Q17.500 28 13 34Q8 29 3 34Z",
        "#35b99a",
        INK,
      ) +
      shape(
        "M42 34Q42 14 32 7Q59 8 61 34Q56 29 51 34Q46.500 28 42 34Z",
        "#1f8574",
      ) +
      shape(
        "M13 34Q15 14 32 7Q22 17 22 34Q17.500 28 13 34ZM32 7Q48 12 51 34Q46.500 28 42 34Q42 16 32 7Z",
        "#f3fff9",
      ) +
      shape("M32 7Q48 12 51 34Q46.500 28 42 34Q42 16 32 7Z", "#a9dccd") +
      line(
        "M22 34Q22 17 32 7Q42 17 42 34M13 34Q15 14 32 7M51 34Q48 14 32 7",
        "#0d0d0f",
        1.5,
      ) +
      line("M7.500 26Q10 15.500 18 12", "#b8f5e2", 2.6),
    scene: () => hall("#24584b", "#123a31", "#c8ffe8"),
  },
  // One jar of spark, two straws: it is drunk together.
  sharing: {
    el: "electric",
    draw: () =>
      footShadow(32, 58, 18, 3.2) +
      line("M27 26L20 8L10 6", "#0d0d0f", 7.8) +
      line("M27 26L20 8L10 6", "#ff7a8f", 4) +
      line("M37 26L44 8L54 6", "#0d0d0f", 7.8) +
      line("M37 26L44 8L54 6", "#6fd3ff", 4) +
      line(
        "M25.500 21L24 17M21.800 11.800L20.300 8.500M16 7.200L13 6.600M38.500 21L40 17M42.200 11.800L43.700 8.500M48 7.200L51 6.600",
        "#fff8ee",
        2,
      ) +
      shape(
        "M14 24H50V29Q54 32 54 38V50Q54 58 46 58H18Q10 58 10 50V38Q10 32 14 29Z",
        "#cfeeff",
        INK,
      ) +
      shape(
        "M12 36Q20 32 30 35.500Q42 39 52 34.500V50Q52 56 46 56H18Q12 56 12 50Z",
        "#ffc52e",
      ) +
      shape(
        "M52 36V50Q52 56 46 56H30Q46 54 46 36.800Q49 36.300 52 34.500Z",
        "#ee8a1c",
      ) +
      `<path d="M12 21H52V28H12Z" fill="#b98a5a" ${INK}/><path d="M13 22H51V24H13Z" fill="#ebc393"/>` +
      bolt(31, 45, 8, 0.42) +
      `<circle cx="18.500" cy="41" r="1.700" fill="#fff8dc"/><circle cx="43" cy="51" r="1.700" fill="#fff8dc"/><circle cx="44" cy="41.500" r="1.200" fill="#fff8dc"/>` +
      line("M15 35Q14 41 14.500 49", "#fff", 2.4),
    scene: () => hall("#3a3470", "#1c1848", "#ffe99a"),
  },
  // A pick in the rock, its heart laid bare.
  core: {
    el: "fire",
    draw: () =>
      footShadow(31, 58, 25, 3.4) +
      shape(
        "M5 47L10 31L21 21L37 20L51 29L57 44L51 56L30 59L11 56Z",
        "#7d6d78",
        INK,
      ) +
      shape("M10 31L21 21L37 20L44 24.500L31 27L20 33L11 42L7 43Z", "#b9a7ae") +
      shape("M57 44L51 56L30 59L11 56L8.500 52L27 54L46 49L52 32Z", "#51434f") +
      shape("M17 45L20 34L31 28L42 33L45 43L38 51L25 52Z", "#3a1c1c", ink(2)) +
      shape(
        "M20 44L23 35.500L31 31L39.500 35L42 42.500L36.500 48.500L26 49.500Z",
        "#ff8a2b",
      ) +
      shape(
        "M24 42.500L26.500 37L31.500 34L37 37L38.500 42L34.500 46L28 46.500Z",
        "#ffd65b",
      ) +
      shape("M28 41L31.500 37L35 41L31.500 44.500Z", "#fffbe0") +
      line(
        "M20 34L14 29M45 43L51.500 45M25 52L22 57M42 33L47 28.500",
        "#ff8a2b",
        2,
      ) +
      line("M37 14L59 41", "#0d0d0f", 8.6) +
      line("M37 14L59 41", "#b9793f", 4.6) +
      line("M41 17L58.500 38.500", "#e6b478", 1.5) +
      shape(
        "M31 41Q21 15 38 7Q48 3 59 5Q46 10 41 17Q34 26 31 41Z",
        "#dfe8f2",
        INK,
      ) +
      shape(
        "M31 38Q28 24 37 14Q44 7.500 56 6Q46 10 41 17Q34 26 31 38Z",
        "#8f9fb4",
      ) +
      line("M34 10L41 18", "#0d0d0f", 6.4) +
      line("M34.500 10.500L40.500 17.500", "#5b6b80", 3),
    scene: () => hall("#5a2a1c", "#32120c", "#ffcf8a"),
  },
  // The first-aid satchel, a paw on its flap.
  rescue: {
    el: "water",
    draw: () =>
      footShadow(32, 58, 24, 3.4) +
      line("M18 20Q18 6 32 6Q46 6 46 20", "#0d0d0f", 8.4) +
      line("M18 20Q18 6 32 6Q46 6 46 20", "#b9793f", 4.4) +
      line("M18.500 15Q21 7.500 30 6", "#e6b478", 1.5) +
      `<rect x="38" y="13" width="13" height="13" rx="3" transform="rotate(14 44 19)" fill="#fff8ee" ${ink(2)}/><path d="M42 16L48.500 17.700M41.300 19.500L47.800 21.200" stroke="#cdbfae" stroke-width="1.500"/>` +
      shape(
        "M8 22Q8 19 11 19H53Q56 19 56 22L58 52Q58 58 52 58H12Q6 58 6 52Z",
        "#4f9fe0",
        INK,
      ) +
      shape(
        "M56 26L58 52Q58 56.700 52 56.700H12Q8 56.700 7.300 53Q46 55 50.500 26Z",
        "#2d6cab",
      ) +
      shape(
        "M8 21Q8 19 11 19H53Q56 19 56 21L56.500 32Q46 45 32 45Q18 45 7.500 32Z",
        "#f3f9ff",
        INK,
      ) +
      shape(
        "M56.500 32Q46 45 32 45Q18 45 7.500 32L7.600 29Q18 40 32 40Q46 40 56.400 29Z",
        "#b7cfe6",
      ) +
      pawPrint(32, 30, 0.9, "#ff6f86") +
      `<circle cx="32" cy="46.500" r="3.600" fill="#ffd65b" ${ink(2)}/>` +
      line("M11 25V28M12 49V52", "#fff", 2.2),
    scene: () => hall("#1f5472", "#0c3048", "#c9f3ff"),
  },
  // A candle burnt down to its stub, its flame the tallest it has been.
  courage: {
    el: "psychic",
    draw: () =>
      footShadow(32, 58, 23, 3.2) +
      shape(
        "M32 1Q44 14 45 25Q45.500 38 32 38.500Q18.500 38 19 26Q19.500 20 24 15Q24.500 20 27.500 21Q27 9 32 1Z",
        "#ff5f7f",
        INK,
      ) +
      shape(
        "M33 11Q41 20 41 28Q40.500 36 32 36.500Q23.500 36 23.500 29Q26 27.500 28 28Q31 21 33 11Z",
        "#ffab2e",
      ) +
      shape(
        "M33 21Q37 26 36.800 31Q36 35 32 35Q28 35 27.700 31.500Q31 29 33 21Z",
        "#fff5cf",
      ) +
      line("M32 34V41", "#3a1c1c", 2.6) +
      shape(
        "M20 42Q20 38.500 32 38.500Q44 38.500 44 42V52H20Z",
        "#fff4e0",
        INK,
      ) +
      shape("M37 40Q43 40.500 43 42V52H35Q38 47 37 40Z", "#e3c5b6") +
      line("M24 42V46M31 42V49M37 42V45", "#fff", 3.4) +
      `<ellipse cx="32" cy="53" rx="25" ry="5.600" fill="#e0a02c" ${INK}/><path d="M9 53Q12 57.400 32 57.400Q52 57.400 55.500 53Q48 55 32 55Q16 55 9 53Z" fill="#9a5f14"/><path d="M12 51.200Q15 49.500 20 49" stroke="#fff3c4" stroke-width="2" stroke-linecap="round" fill="none"/>` +
      `<circle cx="57" cy="47" r="4.600" fill="none" ${ink(6)}/><circle cx="57" cy="47" r="4.600" fill="none" stroke="#e0a02c" stroke-width="2.600"/>`,
    scene: () => hall("#6a2c52", "#3b1230", "#ffb0c8"),
  },
  // A cloth heart, its tear sewn shut, the needle still in it.
  mending: {
    el: "nature",
    draw: () =>
      footShadow(32, 59, 13, 2.6) +
      shape(
        "M32 57Q6 41 5 23Q5 8 18 7Q28 7 32 17Q36 7 46 7Q59 8 59 23Q58 41 32 57Z",
        "#f0627e",
        INK,
      ) +
      shape(
        "M59 23Q58 41 32 57Q22 51 16 44.500Q42 48 50 9Q58.500 12 59 23Z",
        "#b93a5e",
      ) +
      line("M9.500 23Q10 13 18 11.500", "#ffc2cf", 3.2) +
      shape("M35 24L51 20L54 36L38 40Z", "#8fd667", ink(2)) +
      shape("M38 40L54 36L53.300 32L37.300 36Z", "#549a3c") +
      line(
        "M38.500 26.500L41 26M45 25L47.500 24.300M50 27.500L50.500 30M39 31L39.500 33.500M43 36.500L45.500 36",
        "#f5ffe6",
        1.7,
      ) +
      line("M14 22L30 41", "#7a1f3d", 2.4) +
      line(
        "M13.500 28.500L20.500 23.500M18 33.500L25 28.500M22.500 39L29.500 34",
        "#0d0d0f",
        5,
      ) +
      line(
        "M13.500 28.500L20.500 23.500M18 33.500L25 28.500M22.500 39L29.500 34",
        "#c8ff9a",
        2.4,
      ) +
      line("M30 41Q36 52 45 46Q50 42 53 48", "#0d0d0f", 4.4) +
      line("M30 41Q36 52 45 46Q50 42 53 48", "#c8ff9a", 2) +
      line("M50 43L60 58", "#0d0d0f", 6.4) +
      line("M50 43L60 58", "#e6eef7", 3) +
      line("M52 46.200L53.500 48.400", "#4c5a6d", 1.3),
    scene: () => hall("#2f5a2c", "#173a18", "#e4ffc8"),
  },
};

/** A raid rite's thing, alone or on its tile. */
export function raidRiteTile(id: RaidRite, look: TileLook) {
  const thing = RAID_RITE_THINGS[id];
  if (!thing) return undefined;
  ensureSkillArtDefs();
  return tile(id, thing, look);
}
