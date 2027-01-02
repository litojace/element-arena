import type { CosmeticTier } from "../../packages/shared/src/cosmetic-tier";
import { titleName } from "../../apps/client/src/cosmetic-names";
import { TITLE_DESIGNS, type TitleDesign } from "./title-designs";
import { ORNAMENTS } from "./title-ornaments";
import "./title-fonts.css";

/**
 * The titles by tier, drafted twice. Both take the markup of a title tag and
 * dress it; neither changes a Founder title (its hearts stay).
 *
 * Direction 1, "cast letters": no plate. The letters are the material
 * (painted wood, blue steel, violet enamel, cast gold, crystal), standing on
 * a cut edge, with a drawn ornament at each end from Epic up.
 * Direction 2, "worn badge": the title sits on a thing you could hold (a
 * cloth tape, a riveted steel plate, an enamel ribbon, a gold plaque in
 * laurel, a winged crystal plate).
 */
export type TitleDirection = 1 | 2;
const INK = "#0d0d0f";
const svg = (cls: string, box: string, body: string) =>
  `<svg class="${cls}" viewBox="${box}" aria-hidden="true">${body}</svg>`;
const flip = (w: number, body: string) =>
  `<g transform="matrix(-1 0 0 1 ${w} 0)">${body}</g>`;
/** The same piece at the left end and, mirrored, at the right. */
const pair = (w: number, h: number, body: string, cls = "") =>
  [
    svg(`tt-end is-left ${cls}`, `0 0 ${w} ${h}`, body),
    svg(`tt-end is-right ${cls}`, `0 0 ${w} ${h}`, flip(w, body)),
  ] as const;

/* ------------------------------------------------------------ ornaments */
/** A cut violet gem in a silver claw. */
const GEM = `<path d="M10 1.500 18.500 10 10 18.500 1.500 10Z" fill="#d9cfee" stroke="${INK}" stroke-width="1.800" stroke-linejoin="round"/><path d="M10 4.500 15.500 10 10 15.500 4.500 10Z" fill="#8b34dd"/><path d="M10 4.500V10H4.500Z" fill="#e7c6ff"/><path d="M10 4.500V10h5.500Z" fill="#b56bff"/><path d="M10 15.500V10h5.500Z" fill="#54189b"/>`;
const leaf = (x: number, y: number, turn: number, k = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})"><path d="M0 0C-3.800-2.400-3.800-7 0-10.500 3.800-7 3.800-2.400 0 0Z" fill="#e09a14" stroke="${INK}" stroke-width="1.500"/><path d="M0-1.500C-2.300-3.500-2.300-6.500 0-8.800Z" fill="#ffeba3"/></g>`;
/** A laurel branch: five leaves on a stem that curves up from the foot. */
const LAUREL = `<path d="M23 23C14 22 8 16 7.500 7" fill="none" stroke="${INK}" stroke-width="3.400"/><path d="M23 23C14 22 8 16 7.500 7" fill="none" stroke="#c88511" stroke-width="1.600"/>${leaf(7.5, 9.5, -8)}${leaf(8.5, 14, -62, 0.86)}${leaf(9.5, 14.5, 32, 0.86)}${leaf(13, 19, -84, 0.86)}${leaf(14.5, 19.5, 18, 0.86)}`;
/** A crystal wing: three feathers, lit along the top. */
const WING = `<path d="M25 23C17 23.500 11 22 8.500 18.500c1.600.1 2.800-.2 3.800-.8C8 16.500 4.800 13.500 3.800 9.800c1.800.8 3.300 1 4.700.9C5 8 3.200 4.800 3.300 1.500 11 2.500 20 6.500 25 14Z" fill="#fff" stroke="${INK}" stroke-width="1.800" stroke-linejoin="round"/><path d="M6 4c7 2 13 5.500 17 10.500M7 12c5 1 10 3 14 6.500M12 19.500c4 .2 7 .8 10 2" fill="none" stroke="#f08fd3" stroke-width="1.700"/>`;
const CROWN = `<path d="M3.500 15 1.500 5l6 4L12 1.500 16.500 9l6-4-2 10Z" fill="#ffc93f" stroke="${INK}" stroke-width="1.800" stroke-linejoin="round"/><path d="M4.800 13.500 3.400 7.600 8 10.700 12 4.500v9Z" fill="#fff0b5"/><circle cx="12" cy="11.500" r="1.800" fill="#ff6fd0" stroke="#7b1f63" stroke-width=".7"/>`;
const SUN = `<path d="${Array.from({ length: 24 }, (_, i) => {
  const r = i % 2 ? 7.2 : 10.4,
    a = (i * Math.PI) / 12;
  return `${i ? "L" : "M"}${(12 + r * Math.cos(a)).toFixed(1)} ${(12 + r * Math.sin(a)).toFixed(1)}`;
}).join(
  "",
)}Z" fill="#f0ab22" stroke="${INK}" stroke-width="1.700" stroke-linejoin="round"/><circle cx="12" cy="12" r="5.200" fill="#ffe48a" stroke="#8a4d05" stroke-width="1"/><path d="m12 8.300 1.100 2.400 2.600.3-1.900 1.800.5 2.600-2.300-1.300-2.300 1.300.5-2.600-1.900-1.800 2.600-.3Z" fill="#8a4d05"/>`;

/* ---------------------------------------- ends of direction 2's plates */
const ENDS: Record<CosmeticTier, string> = {
  // A cloth tape, its end cut with pinking shears.
  common: `<path d="M28 3H6L9 6.500 4 10l5 3.500-5 3.500 5 3.500L6 25h22Z" fill="#8d99ad" stroke="${INK}" stroke-width="1.700" stroke-linejoin="round"/><path d="M28 4H8.500L11 6.500H28Z" fill="#c2ccda"/><path d="M12 7v14" stroke="#eef2f8" stroke-width="1.300" stroke-dasharray="2.400 2"/><path d="M9 24h19v-2.400H9.500Z" fill="#5f6a7c"/>`,
  // A steel plate with a rivet.
  rare: `<path d="M28 3H8L2.500 8.500v11L8 25h20Z" fill="#9fb3c9" stroke="${INK}" stroke-width="1.800" stroke-linejoin="round"/><path d="M28 4.500H8.700L4 9.200v4.800L7 11l2.800-3H28Z" fill="#f4faff"/><path d="M4 18.800 8.700 23.500H28V20H9.800L7 17Z" fill="#4c6078"/><path d="M28 7H10.300L6.500 10.800v6.400L10.300 21H28Z" fill="#1d5fae"/><path d="M28 7H10.300L6.500 10.800V12l5-2H28Z" fill="#2f7fd4"/><circle cx="12.500" cy="14" r="2.600" fill="#dfeaf5" stroke="#12345c" stroke-width="1.100"/><path d="M11 13a2 2 0 0 1 2.600-.9" stroke="#fff" stroke-width="1" fill="none"/>`,
  // An enamel ribbon: a folded tail behind, a silver hem.
  epic: `<path d="M17 8H2l5 8-5 8h15Z" fill="#54189b" stroke="${INK}" stroke-width="1.700" stroke-linejoin="round"/><path d="M4.500 9.500H16v2H5.800Z" fill="#8b46cf"/><path d="M17 24l-6-4h6Z" fill="#2c0a57" stroke="${INK}" stroke-width="1.200"/><path d="M30 3H11v18h19Z" fill="#6a22b8" stroke="${INK}" stroke-width="1.700"/><path d="M30 4H12v2.600h18ZM30 17.600H12V20h18Z" fill="#e6dbf7"/><path d="M30 6.600H12v3.600h18Z" fill="#8438d2"/>`,
  // A gold plaque's end, laurel growing round it.
  legendary: `<path d="M36 4H20l-4 4v12l4 4h16Z" fill="#e9a11c" stroke="${INK}" stroke-width="1.800" stroke-linejoin="round"/><path d="M36 5H20.500L17 8.500V14l3.500-5H36Z" fill="#fff1b8"/><path d="M17 19.500 20.500 23H36v-3H20.500Z" fill="#8a4d05"/><path d="M36 8H21.500L19 10.500v7l2.500 2.500H36Z" fill="#5b2f06"/><g transform="translate(-1 1)">${LAUREL}</g>`,
  // A crystal plate's point, a wing behind it.
  mythic: `<g transform="translate(0 1)">${WING}</g><path d="M40 4H24l-7 10 7 10h16Z" fill="#f4bd3c" stroke="${INK}" stroke-width="1.800" stroke-linejoin="round"/><path d="M40 5H24.500L18.500 13.500l3 .5 4.500-6.500h14Z" fill="#fff0b5"/><path d="M40 7.200H26L21 14l5 6.800h14Z" fill="#9c3fc4"/><path d="M40 7.200H26L21 14h19Z" fill="#b04fce"/><path d="M26 7.200 21 14l7 0Z" fill="#ffc9f1"/><path d="M26 20.800 21 14h7Z" fill="#5d1f8e"/>`,
};
/** The middle of each plate, stretched between its ends: the same bands. */
const band = (y: number, h: number, fill: string) =>
  `<path d="M0 ${y}h10v${h}H0Z" fill="${fill}"/>`;
const MID: Record<CosmeticTier, string> = {
  common:
    band(2.15, 23.7, INK) +
    band(3.85, 20.3, "#8d99ad") +
    band(4, 2.5, "#c2ccda") +
    band(21.6, 2.4, "#5f6a7c"),
  rare:
    band(2.1, 23.8, INK) +
    band(3.9, 20.2, "#9fb3c9") +
    band(4.5, 3.5, "#f4faff") +
    band(20, 3.5, "#4c6078") +
    band(7, 14, "#1d5fae") +
    band(7, 3, "#2f7fd4"),
  epic:
    band(2.15, 19.7, INK) +
    band(3.85, 16.3, "#6a22b8") +
    band(4, 2.6, "#e6dbf7") +
    band(17.6, 2.4, "#e6dbf7") +
    band(6.6, 3.6, "#8438d2"),
  legendary:
    band(3.1, 21.8, INK) +
    band(4.9, 18.2, "#e9a11c") +
    band(5, 3, "#fff1b8") +
    band(20, 3, "#8a4d05") +
    band(8, 12, "#5b2f06"),
  mythic:
    band(3.1, 21.8, INK) +
    band(4.9, 18.2, "#f4bd3c") +
    band(5, 2.2, "#fff0b5") +
    band(7.2, 13.6, "#9c3fc4") +
    band(7.2, 6.8, "#b04fce"),
};
const BOX: Record<CosmeticTier, [number, number]> = {
  common: [24, 28],
  rare: [24, 28],
  epic: [26, 28],
  legendary: [32, 28],
  mythic: [36, 28],
};

/** A design's letters as a CSS background. */
const paintOf = ({ paint: [light, middle, deep] }: TitleDesign) =>
  `linear-gradient(180deg, ${light} 20%, ${middle} 54%, ${deep} 88%)`;
/** The depth under the letters: their own hue, dark. The font and the icon
 *  say the tier. */
const depthOf = (deep: string) => `color-mix(in srgb, ${deep} 45%, ${INK})`;
/** The design of the title that reads `words` in the player's language. */
const designOf = (words: string) =>
  Object.entries(TITLE_DESIGNS).find(
    ([name]) => titleName(name) === words,
  )?.[1];
/** Dresses a title tag the game already drew. Returns whether it did. */
export function dressTitle(tag: HTMLElement, wanted: TitleDirection) {
  // A badge can't take two lines, and four cards share a phone's width.
  const direction = tag.closest(".tp-card") ? 1 : wanted;
  const tier = tag.dataset.tier as CosmeticTier;
  if (tag.dataset.look || tag.dataset.dressed) return false;
  const words = tag.querySelector(":scope > span")!.textContent ?? "";
  const el = document.createElement("span");
  el.textContent = words;
  const safe = el.innerHTML.replace(/"/g, "&quot;");
  const color = tag.style.getPropertyValue("--title");
  let plate = "",
    left = "",
    right = "",
    crest = "";
  const design = direction === 1 ? designOf(words) : undefined;
  if (design) {
    [left, right] = pair(28, 26, ORNAMENTS[design.left]);
    if (design.right)
      right = svg("tt-end is-right", "0 0 28 26", ORNAMENTS[design.right]);
    if (tier === "mythic") crest = svg("tt-crest", "0 0 24 17", CROWN);
    tag.dataset.design = "";
    tag.style.setProperty("--paint", paintOf(design));
    tag.style.setProperty("--lip", depthOf(design.paint[2]));
  } else if (direction === 1) {
    if (tier === "epic") [left, right] = pair(20, 20, GEM);
    if (tier === "legendary") [left, right] = pair(25, 27, LAUREL);
    if (tier === "mythic") {
      [left, right] = pair(28, 26, WING);
      crest = svg("tt-crest", "0 0 24 17", CROWN);
    }
  } else {
    [left, right] = pair(...BOX[tier], ENDS[tier], "is-plate");
    plate = `<svg class="tt-plate" viewBox="0 0 10 28" preserveAspectRatio="none" aria-hidden="true">${MID[tier]}</svg>`;
    if (tier === "legendary") crest = svg("tt-crest", "0 0 24 24", SUN);
    if (tier === "mythic") crest = svg("tt-crest", "0 0 24 17", CROWN);
  }
  tag.dataset.dressed = String(direction);
  tag.style.setProperty("--title", color);
  tag.innerHTML = `${left}<span class="tt-mid">${plate}${crest}<b class="tt-cast" aria-hidden="true">${safe}</b><span class="tt-words">${safe}</span></span>${right}`;
  return true;
}
/** What a nameplate gives a title, in CSS px (style.css, .player-nameplate). */
const PLATE_ROOM = 220;
/** The longest titles keep a nameplate's room: first tighter, with smaller
 *  ornaments, then with smaller letters too. Measured once, as it is drawn. */
export function fitTitle(tag: HTMLElement, room = PLATE_ROOM) {
  for (const step of ["1", "2"]) {
    if (tag.getBoundingClientRect().width <= room) return;
    tag.dataset.tight = step;
  }
}
/** Dresses every title on the page, and each one drawn later. */
export function dressAll(direction: TitleDirection) {
  const run = () =>
    document
      .querySelectorAll<HTMLElement>(".title-tag:not([data-dressed])")
      .forEach((t) => {
        if (dressTitle(t, direction) && t.closest(".battle-nameplate"))
          fitTitle(t);
      });
  run();
  new MutationObserver(run).observe(document.body, {
    childList: true,
    subtree: true,
  });
}
const FINE = [
  "Coiny",
  "Alfa Slab One",
  "Fraunces",
  "Bungee",
  "Calistoga",
  "Sansita Swashed",
];
/** The letters' fonts (title-fonts.css): one of two sets, or the game's own. */
export const pickFonts = (set: 1 | 2 | 0) => {
  document.documentElement.dataset.titleFonts = String(set);
  const faces: FontFace[] = [];
  document.fonts.forEach((face) => {
    if (FINE.includes(face.family.replace(/"/g, ""))) faces.push(face);
  });
  return Promise.all(faces.map((face) => face.load())).then(() => undefined);
};
