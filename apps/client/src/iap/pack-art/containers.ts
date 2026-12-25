/**
 * Direction A, "What coins are kept in": a cloth pouch, a clasp purse, a
 * glass jar, an oak chest and a royal treasure chest. Each is a different
 * thing in a different material, not one thing in five sizes.
 */
import {
  BRASS,
  coinFace,
  coinFlat,
  coinStack,
  fill,
  glint,
  GOLD,
  heap,
  INK,
  IRON,
  light,
  line,
  shade,
  shadow,
  solid,
} from "./kit";

/** Homespun cloth, tied with rope, patched at the hip. */
const pouch = () => {
  const cloth = "#d9b98c",
    dark = "#a87f52",
    pale = "#f3dcb4";
  const body =
    "M45 40C28 50 24 66 26 78C27 88 38 90 60 90C82 90 93 88 94 78C96 66 92 50 75 40Z";
  const ruff =
    "M45 40C42 34 36 30 34 22C39 24 42 22 45 18C49 22 53 21 57 16C61 21 66 21 70 17C74 22 79 23 86 21C84 30 78 34 75 40Z";
  return (
    shadow(60, 42) +
    solid(
      "pack-pouch-ruff",
      ruff,
      cloth,
      shade("M62 14L90 14V44H66Z", 0.2) +
        light("M34 20L48 18L50 40L44 40Z", 0.28) +
        line("M46 22L51 40M57 19L59 40M70 20L67 40M80 25L72 40", 1.4, dark),
    ) +
    solid(
      "pack-pouch-body",
      body,
      cloth,
      fill("M20 92V76Q60 92 98 70V94Z", dark, ' fill-opacity=".55"') +
        shade("M78 38C92 54 92 74 84 92H100V38Z", 0.24) +
        fill("M40 46C31 54 29 64 30 72C35 62 40 54 48 46Z", pale) +
        line(
          "M50 42Q46 50 47 58M60 42V54M70 42Q75 50 74 57M38 84Q44 80 46 74M84 82Q78 80 76 74",
          1.4,
          dark,
        ) +
        // The patch, stitched on by hand.
        `<g transform="rotate(-9 62 71)">${fill("M50 60H74V81H50Z", "#4f9a94", ` stroke="${INK}" stroke-width="1.4"`)}${shade("M66 60H74V81H50V76H66Z", 0.2)}${light("M51 61H72V63H53V78H51Z", 0.25)}<path d="M52.5 62.5H71.5V78.5H52.5Z" fill="none" stroke="#f6ead0" stroke-width="1.5" stroke-dasharray="3 2.4"/></g>` +
        `<g transform="rotate(-9 62 71)">${coinFace(62, 70.5, 6.4)}</g>`,
    ) +
    // The rope: a band, a bow and two frayed ends.
    line("M44 40Q60 46 76 40", 7.4) +
    line("M44 40Q60 46 76 40", 4.2, "#c9793a") +
    line(
      "M47 40.4l2 2.4M53 41.8l2 2.4M66 42.2l2-2.2M72 41l1.6-2",
      1,
      INK,
      0.6,
    ) +
    line("M58 44Q46 50 44 58M61 44Q70 50 70 59", 5) +
    line("M58 44Q46 50 44 58M61 44Q70 50 70 59", 2.6, "#c9793a") +
    `<circle cx="59.6" cy="43.4" r="4.2" fill="#e39a55" stroke="${INK}" stroke-width="1.8"/>` +
    coinFlat(24, 86, 9, -6) +
    coinFlat(98, 86, 8.4, 5) +
    coinFace(35, 81, 8.6, -14) +
    glint(41, 74, 4)
  );
};

/** Quilted teal leather under a brass kiss-lock, open on its coins. */
const purse = () => {
  const hide = "#2f8f8a",
    dark = "#1c5d62",
    pale = "#7fd0c4";
  const body =
    "M27 46C16 58 14 78 26 87C36 92 84 92 94 87C106 78 104 58 93 46Z";
  const quilt =
    "M8 60L44 96M22 46L72 96M46 46L96 96M70 46L112 88M112 60L76 96M98 46L48 96M74 46L24 96M50 46L8 88";
  return (
    shadow(60, 46) +
    // Its far lip, then the coins, then the near half.
    fill("M28 46Q60 16 92 46Z", dark, ` stroke="${INK}" stroke-width="2.6"`) +
    heap({ cx: 60, y: 48, half: 27, tall: 19, r: 8.4 }) +
    coinFace(49, 34, 8.6, -16) +
    coinFace(71, 33, 8.2, 14) +
    line("M27 45Q28 14 60 13Q92 14 93 45", 6.6) +
    line("M27 45Q28 14 60 13Q92 14 93 45", 3.4, BRASS.mid) +
    line("M28.4 38Q32 15 58 13", 1.3, BRASS.hi) +
    solid(
      "pack-purse-body",
      body,
      hide,
      line(quilt, 1.5, dark, 0.8) +
        line(quilt.replace(/M/g, "M"), 0.6, pale, 0.25) +
        fill("M10 92V80Q60 98 110 76V96H10Z", dark, ' fill-opacity=".6"') +
        shade("M84 44C100 62 98 80 88 94H112V44Z", 0.26) +
        light("M31 52C23 60 21 70 24 78C28 68 32 60 42 53Z", 0.38),
    ) +
    // The near half of the frame, with its two kissing beads.
    solid(
      "pack-purse-frame",
      "M22 42Q60 52 98 42L99 50Q60 61 21 50Z",
      BRASS.mid,
      light("M22 41Q60 51 98 41V45Q60 55 22 45Z", 0.5) +
        fill("M20 49Q60 59 100 48V54Q60 64 20 54Z", BRASS.lo) +
        line("M34 47v5M46 49v5M74 49v5M86 47v5", 1, INK, 0.45),
      2.2,
    ) +
    `<circle cx="54.5" cy="47.4" r="5.6" fill="${BRASS.mid}" stroke="${INK}" stroke-width="2"/><circle cx="66" cy="48.4" r="5.6" fill="${BRASS.mid}" stroke="${INK}" stroke-width="2"/><circle cx="52.8" cy="45.6" r="1.8" fill="${BRASS.hi}"/><circle cx="64.3" cy="46.6" r="1.8" fill="${BRASS.hi}"/>` +
    // A tassel off the side.
    line("M97 51Q107 56 105 65", 2.6) +
    solid(
      "pack-purse-tassel",
      "M101 65H109L111 82H99Z",
      "#f2a65a",
      line("M103 68L102 82M105 68V82M107 68L108.6 82", 1, "#a85f22"),
      1.8,
    ) +
    glint(33, 60, 4.4)
  );
};

/** A corked jar, a label tied round it, full to the shoulder. */
const jar = () => {
  const glass =
    "M42 26V32C30 36 26 42 26 52V80C26 87 31 90 38 90H82C89 90 94 87 94 80V52C94 42 90 36 78 32V26Z";
  return (
    shadow(60, 42) +
    `<clipPath id="pack-jar-in"><path d="${glass}"/></clipPath>` +
    fill(glass, "#bfe4ee") +
    `<g clip-path="url(#pack-jar-in)">${fill("M26 30H94V90H26Z", "#2b4a63", ' fill-opacity=".3"')}<g>${heap({ cx: 60, y: 98, half: 46, tall: 50, r: 9.6 })}${coinFace(44, 60, 9, -18)}${coinFace(74, 62, 9.4, 16)}${coinFace(33, 76, 9.6, 8)}${coinFace(87, 79, 9.4, -12)}</g>${fill("M84 30H96V92H78Q87 70 84 30Z", "#17314a", ' fill-opacity=".32"')}</g>` +
    // Glass in front of it all: its shine, its rim light.
    fill(
      "M32 50C32 44 35 41 39 39L41 40C37 44 36 48 36 53V76Q36 81 33 81Q31.6 80 31.6 76Z",
      "#fff",
      ' fill-opacity=".72"',
    ) +
    fill("M40.4 46Q43 42 46 42V50Q43 50 41 54Z", "#fff", ' fill-opacity=".5"') +
    line("M89 54V78Q89 84 84 86", 1.8, "#e9fbff", 0.7) +
    line(glass) +
    line(glass, 2.6) +
    solid(
      "pack-jar-rim",
      "M38 22H82Q85 22 85 25.5T82 29H38Q35 29 35 25.5T38 22Z",
      "#d6f0f5",
      fill("M66 20H90V32H62Z", "#6fa3b8") + light("M38 23H64V25H38Z", 0.8),
      2.2,
    ) +
    solid(
      "pack-jar-cork",
      "M43 9H77L74.6 22H45.4Z",
      "#cf9a63",
      fill("M64 6H82V24H62Z", "#9a6638") +
        light("M44 9H64V11.6H44Z", 0.45) +
        `<g fill="#7d4f2a"><circle cx="51" cy="15" r="1.3"/><circle cx="58" cy="18" r="1"/><circle cx="66" cy="14" r="1.2"/><circle cx="71" cy="18" r="1"/></g>`,
      2.2,
    ) +
    // Twine and a paper tag with the coin on it.
    line("M41 32.4Q60 37 79 32.4", 4.2) +
    line("M41 32.4Q60 37 79 32.4", 2, "#e7c28a") +
    line("M75 34Q82 42 79 47", 1.6) +
    `<g transform="rotate(12 78 57)">${solid("pack-jar-tag", "M69 51L78 45L87 51V71H69Z", "#fdf3dc", shade("M82 44H90V74H70V68H82Z", 0.14), 2)}<circle cx="78" cy="50.4" r="1.6" fill="${INK}"/>${coinFace(78, 60.6, 6)}</g>` +
    coinFlat(18, 86, 8.6, -5) +
    glint(35, 46, 4)
  );
};

/** The seams and nails of a chest's boards. */
const nails = (at: [number, number][], paint: string) =>
  at
    .map(
      ([x, y]) =>
        `<circle cx="${x}" cy="${y}" r="1.7" fill="${paint}" stroke="${INK}" stroke-width=".9"/>`,
    )
    .join("");

/** A stout oak chest in iron straps, its lid thrown back. */
const oakChest = () => {
  const oak = "#9a5a34",
    dark = "#643420",
    pale = "#c98550";
  return (
    shadow(60, 50) +
    solid(
      "pack-oak-lid",
      "M20 44V30Q22 12 60 12Q98 12 100 30V44Z",
      oak,
      fill("M26 44V32Q28 19 60 19Q92 19 94 32V46H26Z", "#3a1d17") +
        light("M24 20Q40 13 62 13V15.4Q42 16 26 24Z", 0.4) +
        shade("M84 10H104V46H94V30Q92 22 84 20Z", 0.26) +
        line("M34 45V26M60 45V19M86 45V26", 1.2, "#6b3d2a"),
    ) +
    [28, 83]
      .map((x, i) =>
        solid(
          `pack-oak-hinge-${i}`,
          `M${x} ${i ? 13.6 : 15.2}L${x + 9} ${i ? 15.2 : 13.6}L${x + 9} 25H${x}Z`,
          IRON.mid,
          fill(`M${x} 10h3v18h-3Z`, IRON.hi) +
            fill(`M${x + 6.6} 10h4v18h-4Z`, IRON.lo),
          1.8,
        ),
      )
      .join("") +
    heap({ cx: 60, y: 55, half: 32, tall: 25, r: 9 }) +
    coinFace(44, 38, 9, -14) +
    coinFace(74, 36, 9.2, 12) +
    coinFace(60, 29, 8.8, -4) +
    solid(
      "pack-oak-body",
      "M16 50H104L100 90H20Z",
      oak,
      fill("M12 50H108V54.6H12Z", pale) +
        fill("M12 76H108V92H12Z", dark, ' fill-opacity=".62"') +
        line("M14 63.6H106M14 77H106", 1.5, dark) +
        line(
          "M44 58q5 2 11 0M66 69q6-2 11 .4M46 83q7 2 12 0M78 58h7M36 71h7",
          1.1,
          dark,
          0.8,
        ) +
        shade("M88 48H110V94H84Z", 0.26),
    ) +
    [28, 83]
      .map((x, i) =>
        solid(
          `pack-oak-strap-${i}`,
          `M${x} 49H${x + 9}V90.6H${x}Z`,
          IRON.mid,
          fill(`M${x} 48h3v44h-3Z`, IRON.hi) +
            fill(`M${x + 6.6} 48h4v44h-4Z`, IRON.lo),
          1.8,
        ),
      )
      .join("") +
    nails(
      [
        [32.5, 57],
        [32.5, 70],
        [32.5, 83.6],
        [87.5, 57],
        [87.5, 70],
        [87.5, 83.6],
      ],
      IRON.hi,
    ) +
    solid(
      "pack-oak-lock",
      "M51 50H69V64Q69 71 60 74Q51 71 51 64Z",
      IRON.mid,
      fill("M51 49H69V52.6H51Z", IRON.hi) + shade("M63 48H72V76H60Z", 0.28),
      2,
    ) +
    fill("M60 57a3 3 0 0 1 1.6 5.5l1 5h-5.2l1-5A3 3 0 0 1 60 57Z", INK) +
    coinFlat(14, 87, 8.4, -5) +
    coinFlat(106, 86, 8, 6) +
    glint(36, 33, 4.6)
  );
};

/** The big one: royal enamel framed in gold, velvet, gems, a flood of coins. */
const treasure = () => {
  const enamel = "#5a3fb0",
    velvet = "#8a2f63";
  const gem = (x: number, y: number, r: number, paint: string) =>
    fill(
      `M${x} ${y - r}L${x + r} ${y - r * 0.2}L${x} ${y + r}L${x - r} ${y - r * 0.2}Z`,
      paint,
      ` stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"`,
    ) +
    light(
      `M${x} ${y - r * 0.8}L${x} ${y - r * 0.1}L${x - r * 0.8} ${y - r * 0.2}Z`,
      0.6,
    );
  return (
    shadow(60, 57) +
    // The lid: a gold arch lined in buttoned velvet, a crown on its crest.
    solid(
      "pack-royal-lid",
      "M14 46V28Q16 9 60 9Q104 9 106 28V46Z",
      GOLD.mid,
      light("M15 24Q24 10 62 10V12.8Q30 13 18 28Z", 0.6) +
        fill("M92 8H110V48H100V28Q99 18 92 15Z", GOLD.lo) +
        `<path d="M22 48V30Q24 16.4 60 16.4Q96 16.4 98 30V48Z" fill="${velvet}" stroke="${INK}" stroke-width="1.6"/>` +
        shade(
          "M22 48V30Q24 16.4 60 16.4Q96 16.4 98 30V48H92V32Q90 23 60 23Q30 23 28 34V48Z",
          0.35,
        ) +
        line("M40 20L48 44M60 18V44M80 20L72 44", 1.2, "#5b1840"),
    ) +
    solid(
      "pack-royal-crown",
      "M48 13L46 3L53.4 7L60 1.6L66.6 7L74 3L72 13Z",
      GOLD.mid,
      fill("M62 -2H76V14H64Z", GOLD.lo) +
        light("M47.4 4L50 12H53L49.4 5.4Z", 0.6),
      2,
    ) +
    gem(60, 9, 2.8, "#53d3e8") +
    heap({ cx: 60, y: 59, half: 39, tall: 33, r: 9.2 }) +
    coinFace(38, 41, 9.6, -16) +
    coinFace(82, 40, 9.6, 14) +
    coinFace(60, 28, 10, 5) +
    coinFace(59, 47, 9.2, -8) +
    gem(48, 34, 5.4, "#ff7fb0") +
    gem(73, 31, 4.8, "#57d7c0") +
    gem(26, 48, 4.6, "#6fc3ff") +
    solid(
      "pack-royal-body",
      "M8 54H112L105 86H15Z",
      enamel,
      fill("M4 53H116V61H4Z", GOLD.mid) +
        fill("M4 53H116V55.6H4Z", GOLD.hi) +
        line("M4 61H116", 1.4) +
        fill("M4 78H116V90H4Z", GOLD.mid) +
        fill("M4 84H116V90H4Z", GOLD.lo) +
        line("M4 78H116", 1.4) +
        light("M14 62H46L42 66H16Z", 0.22) +
        shade("M94 50H118V92H90Z", 0.28),
    ) +
    // Corners and studs.
    ["M8 54H20L22 86H15Z", "M112 54H100L98 86H105Z"]
      .map((d, i) =>
        solid(
          `pack-royal-corner-${i}`,
          d,
          i ? GOLD.lo : GOLD.mid,
          i ? "" : fill("M8 54h5l5 32h-5Z", GOLD.hi),
          1.6,
        ),
      )
      .join("") +
    [32, 42].map((x) => gem(x, 69.6, 4.4, "#ff7fb0")).join("") +
    [78, 88].map((x) => gem(x, 69.6, 4.4, "#57d7c0")).join("") +
    solid(
      "pack-royal-lock",
      "M49 52H71V70Q71 78 60 82Q49 78 49 70Z",
      GOLD.mid,
      fill("M49 51H71V54.6H49Z", GOLD.hi) + fill("M64 51H74V84H60Z", GOLD.lo),
      2.2,
    ) +
    fill(
      "M60 58.6L66 63V69L60 73.4L54 69V63Z",
      "#53d3e8",
      ` stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`,
    ) +
    light("M60 59.8L55.2 63.4L57.6 65.4L60 64Z", 0.75) +
    solid(
      "pack-royal-feet",
      "M17 85H31L28 91H20ZM89 85H103L100 91H92Z",
      GOLD.lo,
      "",
      1.8,
    ) +
    coinStack(9, 86, 7.6, 3) +
    coinStack(111, 86, 7.6, 2) +
    glint(30, 30, 5) +
    glint(92, 24, 4)
  );
};
export const CONTAINERS = [pouch, purse, jar, oakChest, treasure];
