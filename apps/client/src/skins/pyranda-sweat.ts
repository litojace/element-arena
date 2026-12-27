import { CHAMPION_SKIN_BY_ID } from "../../../../packages/shared/src/shop";
import type { Palette } from "./skin-art";

/**
 * Pyranda's nervous sweat drop, and what each skin turns it into (owner,
 * 8 Dec: "theo từng loại skin thì giọt mồ hôi sẽ biến thành thứ khác hợp lý
 * với skin, theo level của skin nữa"). One small glyph per skin, drawn
 * about the drop's own size around (0, 0), so the front view (its left
 * temple, below the ear) and the left side view put it in the same spot.
 *
 * The skin's rarity sets the finish, the same for every glyph: Common and
 * Rare draw the glyph alone, Epic adds a soft halo, Legendary a sparkle as
 * well, and the Mythical a halo, a sparkle and two embers. It is still art,
 * not an effect: nothing animates or adds glow work in battle.
 */
type Glyph = (p: Palette) => string;

const DARK = (p: Palette) => ` stroke="${p.dark}" stroke-width="1.4"`;
const shape = (d: string, fill: string, p: Palette, extra = "") =>
  `<path d="${d}" fill="${fill}"${DARK(p)}${extra}/>`;
const ink = (d: string, colour: string, width = 1.4, opacity = 1) =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${opacity < 1 ? ` opacity="${opacity}"` : ""}/>`;
const dot = (x: number, y: number, r: number, fill: string, extra = "") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${extra}/>`;
const SHINE = ink("M-1.8 -2.5Q-2.4 0.5 -1.2 2.6", "#ffffff", 1.6, 0.9);
/** The drop itself: Pyranda's own, and the shape a few skins recolour. */
const DROP = "M0 -11Q7.5 -1.5 4 5Q-1 8.5 -4.5 4Q-5.5 -2.5 0 -11Z";
const drop = (fill: string) => (p: Palette) => shape(DROP, fill, p) + SHINE;
const STAR4 = (r: number) => {
  const k = +(r * 0.16).toFixed(2);
  return `M0 ${-r}Q${k} ${-k} ${r} 0Q${k} ${k} 0 ${r}Q${-k} ${k} ${-r} 0Q${-k} ${-k} 0 ${-r}Z`;
};
const at = (x: number, y: number, svg: string) =>
  `<g transform="translate(${x} ${y})">${svg}</g>`;

const GLYPHS: Record<string, Glyph> = {
  // ---- Common: the drop in the skin's own spirit.
  // Snowy: a snowflake, white on a dark edge.
  "pyranda-snowy": (p) =>
    ink("M0 -8V6M-6.06 -4.5L6.06 2.5M-6.06 2.5L6.06 -4.5", p.dark, 3.6) +
    ink("M0 -8V6M-6.06 -4.5L6.06 2.5M-6.06 2.5L6.06 -4.5", "#ffffff", 2),
  // Cinnamon: a drop of caramel.
  "pyranda-cinnamon": drop("#e0a04a"),
  // Plum: a drop of plum juice.
  "pyranda-plum": drop("#ff9fc8"),
  // Aquamarine: a faceted gem drop.
  "pyranda-birthstone": (p) =>
    shape("M0 -11L6 -1L3.5 6H-3.5L-6 -1Z", "#8fe6ee", p) +
    ink("M-6 -1H6M0 -11L-2 -1L0 6L2 -1Z", "#ffffff", 1, 0.7),
  // ---- Rare: a thing from its theme.
  // Maple Rambler: a maple leaf.
  "pyranda-wayfarer": (p) =>
    shape(
      "M0 -10L2 -5L6 -7L4.5 -2L8 -1L3 3L3.5 6L0 4.5L-3.5 6L-3 3L-8 -1L-4.5 -2L-6 -7L-2 -5Z",
      "#e8642c",
      p,
    ) + ink("M0 4.5V9", p.dark, 1.6),
  // Cinnamon Tea: a blossom petal from its hairpin.
  "pyranda-moonlit-tea": (p) =>
    shape(
      "M0 7Q-7 1 -5.5 -5Q-4 -10 -1.2 -8L0 -6L1.2 -8Q4 -10 5.5 -5Q7 1 0 7Z",
      "#ffc4d8",
      p,
    ) + ink("M0 4V-3", "#ff86ae", 1.4),
  // Ember Constellation: a star from its embroidery.
  "pyranda-astral-court": (p) =>
    shape(STAR4(9), "#ffe27a", p) + dot(0, 0, 1.4, "#ffffff", ' stroke="none"'),
  // Rubber Ducky: raindrops.
  "pyranda-rainy-day": (p) =>
    shape(DROP, "#6fc3ff", p, ' transform="translate(-1 -1) scale(.85)"') +
    shape(DROP, "#6fc3ff", p, ' transform="translate(5.5 5.5) scale(.42)"') +
    at(-1, -1, ink("M-1.6 -2.2Q-2.1 0.4 -1 2.2", "#ffffff", 1.4, 0.9)),
  // Chestnut Grove: a falling oak leaf.
  "pyranda-chestnut-grove": (p) =>
    shape("M0 -10Q6 -6 5 0Q4 5 0 8Q-4 5 -5 0Q-6 -6 0 -10Z", "#9bc25a", p) +
    ink("M0 -7V9M0 -2L3 -4.5M0 2L-3 -0.5", "#5e7f2e", 1.2),
  // Street Vendor: a little chili, for its spice.
  "pyranda-street-vendor": (p) =>
    shape(
      "M-4 -7Q-1 -6 1 -2Q4 4 2 8Q0 9 -1 6Q-4 1 -5 -4Q-5.5 -6.5 -4 -7Z",
      "#e8473f",
      p,
    ) +
    ink("M-4 -7Q-5 -10 -2 -11", "#4f8a2e", 2) +
    ink("M-3 -4Q-1.5 -1 -1 2", "#ffffff", 1.2, 0.7),
  // ---- Epic.
  // Coral Rescuer: air bubbles.
  "pyranda-abyssal-expedition": (p) =>
    dot(0, -2, 5.5, "#bff4ff", `${DARK(p)} fill-opacity=".6"`) +
    dot(5, 6, 2.4, "#bff4ff", `${DARK(p)} fill-opacity=".6"`) +
    dot(-4, 7, 1.6, "#bff4ff", `${DARK(p)} fill-opacity=".6"`) +
    ink("M-3 -4Q-2 -6 0 -6.2", "#ffffff", 1.4, 0.9),
  // Chestnut Comet: a comet falling.
  "pyranda-hero-squad": (p) =>
    ink("M-1 3L6 -10", "#ffb84d", 4.5, 0.75) +
    ink("M-4 1L0 -9", "#ffd27a", 2.6, 0.6) +
    ink("M2 4L8 -4", "#ffd27a", 2.2, 0.5) +
    at(-1, 3, shape(STAR4(6), "#fff3b0", p)),
  // Bake Club Chef: a drop of icing with sprinkles.
  "pyranda-neon-campus": (p) =>
    shape(DROP, "#ff9fc8", p) +
    ink("M-2 -3l1 1.4", "#ffe066", 1.5) +
    ink("M1.5 -0.5l1.4 -0.6", "#7fd3ff", 1.5) +
    ink("M-1.5 3l1.2 -1", "#ffffff", 1.5) +
    ink("M1.6 3.8l0.4 -1.5", "#8fe08a", 1.5),
  // Chestnut MC: a rhinestone sparkle.
  "pyranda-starlight-idol": (p) =>
    shape(STAR4(9), "#ffc2ec", p) +
    at(5.5, 6.5, shape(STAR4(3.5), "#fff3b0", p)) +
    dot(0, 0, 1.6, "#ffffff", ' stroke="none"'),
  // Pit Crew Chief: a drop of engine oil.
  "pyranda-grand-prix": (p) =>
    shape(DROP, "#26262f", p) +
    SHINE +
    ink("M2.2 -1.5Q3.6 1 2.6 3.5", "#7fb8ff", 1.2, 0.8),
  // Fireside Knit: a flickering ember.
  "pyranda-fireside-knit": (p) =>
    shape(
      "M0 -11Q6 -4 5 2Q4 7 0 8Q-4 7 -5 2Q-5.5 -3 -2 -5Q-1 -2 0 -1Q1.5 -5 0 -11Z",
      "#ff9a3c",
      p,
    ) +
    `<path d="M0 -1Q3 2 2 5Q0 7 -2 5Q-3 2 0 -1Z" fill="#ffe066" stroke="none"/>`,
  // Afterburner: a drop of glowing coolant.
  "pyranda-afterburner": (p) =>
    shape(DROP, "#5ff6ff", p) + SHINE + ink("M1 -3V1.5L3 3", "#1a8fa0", 1.2),
  // ---- Legendary.
  // Cinder Medic: a warm drop with the crew medics' heart.
  "pyranda-nova-vanguard": (p) =>
    shape(DROP, "#ff5a4a", p) +
    `<path d="M0 5Q-3.8 2.2 -3.2 -.4Q-1.8 -2.4 0 -.2Q1.8 -2.4 3.2 -.4Q3.8 2.2 0 5Z" fill="#fff3d6" stroke="none"/>`,
  // Spice Raider: a gold doubloon.
  "pyranda-sky-pirates": (p) =>
    dot(0, -1, 6.5, "#ffcc3a", DARK(p)) +
    dot(0, -1, 4.3, "none", ' stroke="#c98a16" stroke-width="1.1"') +
    at(
      0,
      -1,
      `<path d="${STAR4(2.6)}" fill="#fff3b0" stroke="${p.dark}" stroke-width="0.8"/>`,
    ),
  // Hạt Dẻ Phố Cổ: a lotus petal.
  "pyranda-hon-viet": (p) =>
    shape("M0 -11Q6 -4 5 3Q3 8 0 8Q-3 8 -5 3Q-6 -4 0 -11Z", "#ffb6cf", p) +
    ink("M0 -7Q-1 0 0 6", "#ff86ae", 1.3),
  // Ace Pitcher: a baseball.
  "pyranda-stars-stripes": (p) =>
    dot(0, -1, 6.5, "#ffffff", DARK(p)) +
    ink("M-3.5 -5.5Q-1.5 -1 -3.5 3.5M3.5 -5.5Q1.5 -1 3.5 3.5", "#e8473f", 1.3),
  // Spice Healer: a lapis drop set in gold.
  "pyranda-sun-dynasty": (p) =>
    `<path d="${DROP}" fill="#2f56c8" stroke="#e9b949" stroke-width="1.8"/>` +
    dot(1.5, 0, 0.8, "#ffe27a", ' stroke="none"') +
    dot(-1, 3, 0.6, "#ffe27a", ' stroke="none"') +
    SHINE,
  // Taiyaki: a little taiyaki.
  "pyranda-wa-no-kokoro": (p) =>
    shape("M-7 0Q-3 -6 3 -3L7 -6L6 0L7 6L3 3Q-3 6 -7 0Z", "#d9963c", p) +
    dot(-4, -0.8, 0.9, p.dark, ' stroke="none"') +
    ink("M-1 -2Q1 0 -1 2M2 -2Q4 0 2 2", "#a8662a", 1.1),
  // Gunbam: a roasted chestnut, cracked open (not the held chestnut's
  // #8a4a22, which some skins repaint).
  "pyranda-arirang": (p) =>
    shape("M0 -9Q6 -6 6 1Q6 7 0 8Q-6 7 -6 1Q-6 -6 0 -9Z", "#7f4421", p) +
    ink("M-5.5 3Q0 6 5.5 3", "#e8c38a", 2.4) +
    ink("M-2 -5L2 -1M2 -5L-2 -1", "#ffd27a", 1.5),
  // Tanghulu: a glossy candied haw on its stick.
  "pyranda-hua-yun": (p) =>
    ink("M0 -5V-11", "#c9a26b", 1.8) +
    dot(0, 0, 5.8, "#e8323a", DARK(p)) +
    `<ellipse cx="-2" cy="-2.2" rx="1.8" ry="1.1" fill="#ffffff" opacity=".85" stroke="none"/>`,
  // Elotero: a corn kernel.
  "pyranda-alma-mexicana": (p) =>
    shape(
      "M-4.5 -6Q0 -10 4.5 -6Q5.5 1 3 6Q0 8 -3 6Q-5.5 1 -4.5 -6Z",
      "#ffd23f",
      p,
    ) + ink("M-2 -4Q-2.6 0 -1.6 3", "#ffffff", 1.4, 0.8),
  // ---- Mythical.
  // Ashen Warlord: a wisp of black flame around an ember.
  "pyranda-harvest-moon": (p) =>
    shape(
      "M0 -11Q6 -4 5 2Q4 7 0 8Q-4 7 -5 2Q-5.5 -3 -2 -5Q-1 -2 0 -1Q1.5 -5 0 -11Z",
      "#2a2230",
      p,
    ) +
    `<path d="M0 0Q2.6 2.4 1.8 5Q0 6.6 -1.8 5Q-2.6 2.4 0 0Z" fill="#ff7a2a" stroke="none"/>`,
  // Emberkiln: a porcelain drop mended with a gold seam, an ember inside.
  "pyranda-goldmend": (p) =>
    shape(DROP, "#fbfaf6", p) +
    ink("M-1 -8L1.5 -3L-1.5 1L1 5", "#f0d68a", 1.4) +
    dot(0.8, 1.2, 1.6, "#ff7a45", ' stroke="none"') +
    SHINE,
};

/** The finish its rarity gives it: [halo, sparkle, embers]. */
const FINISH: Record<string, [boolean, boolean, boolean]> = {
  common: [false, false, false],
  rare: [false, false, false],
  epic: [true, false, false],
  legendary: [true, true, false],
  mythical: [true, true, true],
};
/** The halo's colour: the glyph's own light. */
const HALO: Record<string, string> = {
  "pyranda-harvest-moon": "#ff7a2a",
  "pyranda-goldmend": "#ff7a45",
  "pyranda-afterburner": "#5ff6ff",
  "pyranda-abyssal-expedition": "#bff4ff",
  "pyranda-grand-prix": "#7fb8ff",
};

/** Without a halo: its costume has its one light elsewhere (its tail's flame). */
const NO_HALO = new Set(["pyranda-fireside-knit"]);

/** Where a skin's own ornament sits on the temple, its glyph moves clear of it. */
const NUDGE: Record<string, [number, number]> = {
  // Gunbam's round hair ornament covers the temple.
  "pyranda-arirang": [1, 9],
};

/** Skins with a glyph of their own (a test keeps every Pyranda skin here). */
export const PYRANDA_SWEAT_SKINS = Object.keys(GLYPHS);

/**
 * The sweat drop (or the skin's glyph) centred on (x, y): the front view
 * puts it at (142, 82), the left side view at (110, 84).
 */
export function pyrandaSweat(
  x: number,
  y: number,
  p: Palette,
  skin?: string | null,
) {
  const glyph = skin ? GLYPHS[skin] : undefined;
  if (!glyph) return at(x, y, drop("#bfeaff")(p));
  const [halo, sparkle, embers] =
    FINISH[CHAMPION_SKIN_BY_ID[skin!]?.rarity ?? "common"] ?? FINISH.common;
  const light = HALO[skin!] ?? p.glow;
  const [dx, dy] = NUDGE[skin!] ?? [0, 0];
  return at(
    x + dx,
    y + dy,
    (halo && !NO_HALO.has(skin!)
      ? dot(0, -1, 10.5, light, ' opacity=".28" stroke="none"') +
        dot(0, -1, 7.5, light, ' opacity=".3" stroke="none"')
      : "") +
      glyph(p) +
      (sparkle
        ? at(7.5, -9, `<path d="${STAR4(3.4)}" fill="#ffffff" stroke="none"/>`)
        : "") +
      (embers
        ? dot(-7, 6, 1.4, "#ff9a3c", ' stroke="none"') +
          dot(8, 4, 1, "#ffcf4d", ' stroke="none"')
        : ""),
  );
}
