// The Instagram starter pack (docs/instagram.md): the profile picture and
// the posts, each at the three sizes Instagram shows, in the
// game's look, Poster (docs/ui-themes.md): the fighter's element colour with
// its halftone, ink slabs and a white stripe, white clippings with hard
// offset shadows, Anton capitals and Archivo text. Everything comes from the
// game itself: its rules (packages/shared), fonts, fighters' drawings,
// painted art and real captures.
//
//   npx playwright test --config scripts/instagram/playwright.config.ts   # battles, skins, music, the report menu
//   python3 scripts/instagram/make-reel.py
//   npx tsx scripts/instagram/make-posts.mjs            # -> instagram/
//
// The first command records, in Poster, the real battles as a phone shows
// them, whole screen and touch controls included (battles.spec.ts, the
// website's scenes), the Mythical skins, the game's music and its menu;
// make-reel.py cuts the skins' Reel and stills (post 8). A post whose capture is missing is skipped with
// a note. POSTS=1,4 renders only those. PW_CHROMIUM points at a Chromium
// already on the machine, as in tests/visual. Run with tsx: the champions'
// data is read from packages/shared.
//
// Sizes (1080 px wide, Instagram's upload width):
//   feed   1080 x 1350 (4:5, the tallest a feed post shows)
//   square 1080 x 1080 (1:1)
//   story  1080 x 1920 (9:16, Stories and Reels covers)
// The profile grid crops posts to 3:4, so every word keeps 84 px from the
// left and right edges of a feed post; a story keeps its words out of the
// top 260 px and bottom 330 px, where Instagram draws its own bars.
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CHARACTERS, MODE_SIZE, RULES } from "../../packages/shared/src/index";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { DENS } from "../../packages/shared/src/lobby-dens";
import { PETS, PET_POWERS } from "../../packages/shared/src/pets";
import { WEEKEND_CUP } from "../../packages/shared/src/weekend-cup";
import { PLAZA, ORB_SHOWER } from "../../packages/shared/src/plaza";
import {
  RAID_BOSSES,
  RAID_BOSS_ORDER,
} from "../../packages/shared/src/raid-roster";
import { assertNoFontFallback } from "../../tests/visual/font-fallback";
import { POSTER_FONTS } from "../shared/poster-fonts.mjs";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const OUT = path.join(ROOT, "instagram");
// A file page, so it may load the repo's files (setContent's blank page may not).
const TMP = mkdtempSync(path.join(tmpdir(), "instagram-"));
const at = (p) => path.join(ROOT, p);
const url = (p) => "file://" + at(p);
/** LAUNCH_2_0=1: the 2.0 launch versions (docs/instagram.md, "Champions 2.0"). */
const LAUNCH = process.env.LAUNCH_2_0 === "1";

const SIZES = {
  feed: [1080, 1350],
  square: [1080, 1080],
  story: [1080, 1920],
};

/** A champion as the posts need it; `el` is its colour, as the Lobby's --el. */
const champ = (id) => {
  const c = CHARACTERS[id];
  return { ...c, el: "#" + c.color.toString(16).padStart(6, "0") };
};
/** The game's element colours (apps/client/src/ui/tokens.css, --el-*). */
const EL = {
  electric: "#ffd84a",
  fire: "#ff7a45",
  water: "#4fb3ff",
  aura: "#7fe7ff",
  light: "#fff1a8",
  psychic: "#c47dff",
  earth: "#c8955a",
  shadow: "#8a6bff",
  nature: "#7fcf6a",
};

/**
 * A real battle as the player sees it: the whole phone screen, HUD,
 * joystick, skill buttons and scoreboard included, never cropped (owner,
 * 28 Nov), from battles.spec.ts at the owner's iPhone size held sideways
 * (2868 x 1320). Each frame is picked by eye from the scene's 37 (owner,
 * 27 Nov): a big move going off, with every fighter still in sight, never
 * one buried under a flash. Duels 8 (the charged beam into the lightning
 * field), teams 8 (Blaze charging in its rings, all four in sight; from 9
 * the pillar hides Blaze), free-for-all 11 (the chestnut storm, Sunny's
 * orb and Ink's tendrils), Spire 11 (the beam beside Echo Wombolder; from
 * 13 its flash covers it).
 */
const BATTLES = "instagram-clips/battles";
const screen = (file) => ({ file: `${BATTLES}/${file}` });
const PHONE_ASPECT = 2868 / 1320;
/**
 * A screen outside battle, whole, from screens.spec.ts (same phone, same
 * look): the Plaza in an Orb Shower with made-up players and their titles
 * over their names, every tier (#650; frame 5: every name and title in
 * sight, none behind a lamp post), Friends with made-up friends.
 * Coin counts are blurred where they stand (the owner's rule: no amounts of
 * the game's money outside the game).
 */
const ui = (file) => ({ file: `instagram-clips/screens/${file}` });

/** Painted art: the game's raid splash and loading art (1536 x 1024). */
const painting = (file, x = 50, y = 50) => ({ painting: file, x, y });

/**
 * The posts, numbered as planned. `kind` picks the layout:
 * - "art": a painting full bleed above an ink slab that carries the words,
 * - "shot": a real capture of the game as a white clipping on the element
 *   colour,
 * - "roster", "champion", "skins": the fighters themselves.
 * `el` is the post's colour (what the Lobby's --el would be); a champion's
 * post takes the champion's.
 */
const POSTS = [
  {
    id: 1,
    name: "welcome",
    kind: "art",
    el: EL.electric,
    art: painting(
      "apps/client/src/art/loading-art/startup-art-duel-skyline-lance.webp",
      52,
      50,
    ),
    eyebrow: "Free in your browser",
    title: "Pick an element. Outplay your friends.",
    line: "18 original creatures, 9 elements. The iPhone and Android apps come later.",
  },
  {
    id: 2,
    name: "duels",
    kind: "shot",
    el: EL.water,
    art: screen("duels/004.png"),
    eyebrow: "1v1 duels",
    title: "Dodge. Dash. Land the big one.",
    line: "Every fight is live: aim your skills, read your rival, time your ultimate.",
  },
  {
    id: 3,
    name: "roster",
    kind: "roster",
    el: EL.electric,
    eyebrow: "Meet the champions",
    title: "18 creatures.",
    accent: "9 elements.",
    line: "Who are you picking first?",
  },
  {
    id: 4,
    name: "raid-lumiwick",
    kind: "art",
    el: EL.fire,
    art: painting("apps/client/src/art/raid-splash/emberwing.webp", 50, 40),
    eyebrow: "Raid boss · Lumiwick",
    title: "Seven bosses, seven puzzles.",
    line: "Every boss has one trick to learn. Solve it solo or with up to three friends.",
  },
  {
    id: 5,
    name: "teams",
    kind: "shot",
    el: EL.nature,
    art: screen("teams/008.png"),
    eyebrow: "2v2 team battles",
    title: "Better with a friend.",
    line: "Team up, stack your skills and wipe the other side.",
  },
  {
    id: 6,
    name: "pyranda",
    kind: "champion",
    champion: "pyranda",
    eyebrow: "Champion spotlight",
    // The skills, said short; the full text is the game's (packages/shared).
    moves: [
      ["Chestnut Mortar", "Lobs a burning chestnut over walls."],
      ["Hot Coals", "A patch of coals that burns anyone in it."],
      ["Ember Curtain", "A wall of embers that burns up enemy shots."],
      ["Chestnut Storm", "Ultimate: five blasts march across the arena."],
    ],
  },
  // The 30 Nov update's champions (owner, 1 Dec: "the game has a few new
  // updates"): Terradon reworked (#787; Shell Ricochet in place of Bedrock
  // Pillar, #803), Sunbara heals teammates (#786).
  {
    id: 14,
    name: "terradon",
    kind: "champion",
    champion: "terradon",
    eyebrow: "Reworked · Champion spotlight",
    moves: [
      ["Shell Ricochet", "Shoot off in your shell and bounce off the walls."],
      ["Shell Up", "Tuck in, take less damage, then burst out and shove."],
      [
        "Aftershock",
        "The ground shakes: move and you slow, dash and you stun.",
      ],
      [
        "Mountain Wake",
        "Ultimate: a walking mountain that throws enemies aside.",
      ],
    ],
  },
  {
    id: 15,
    name: "sunbara",
    kind: "champion",
    champion: "sunbara",
    eyebrow: "New kit · Champion spotlight",
    moves: [
      ["Yuzu Toss", "A bursting yuzu that heals Sunbara as it hits."],
      ["Warm Spring", "A warm spring at the aim heals allies standing in it."],
      ["Daybreak", "A flash of morning light that stuns enemies nearby."],
      [
        "Sunlink",
        "Ultimate: a ray of sunlight that heals an ally on the move.",
      ],
    ],
  },
  {
    id: 7,
    name: "free-for-all",
    kind: "shot",
    el: EL.psychic,
    art: screen("ffa/011.png"),
    eyebrow: "Free-for-all",
    title: "Four fighters. One winner.",
    line: "Everyone against everyone in the Sweet Kitchen.",
  },
  {
    id: 8,
    name: "skins",
    kind: "skins",
    el: EL.light,
    // The stills make-reel.py cut from the fitting room at Stage III.
    skins: ["pyranda-harvest-moon", "tidefin-moontide", "cindrake-sunforged"],
    eyebrow: "The Shop · Mythical skins",
    title: "Walk in a legend.",
    line: "Their own entrance, victory and ultimate. All cosmetic, never stronger.",
  },
  {
    id: 9,
    name: "spire",
    kind: "shot",
    el: EL.aura,
    art: screen("spire/011.png"),
    eyebrow: "The Spire",
    title: "70 floors. How high can you climb?",
    line: "Seven zones of ten floors, an elite halfway up and a boss at the top of each.",
  },
  {
    id: 10,
    name: "report-bugs",
    kind: "report",
    el: EL.light,
    // report.spec.ts captures the game's Menu and its report form.
    art: { file: "instagram-clips/report/menu.png" },
    boxes: "instagram-clips/report/boxes.json",
    eyebrow: "Help us fix it",
    title: "Found a bug? Tell us.",
    line: "In the game: tap the gear, then Help, then Report (with a free account). Or tell us in the comments. Every report gets read.",
  },
  {
    id: 12,
    name: "plaza",
    kind: "shot",
    el: EL.shadow,
    // 2.0: frame 05, every player in a default look (skins are held), the
    // whole crowd and every name in sight, Blaze in Pyranda's avatar (25 Dec run on game-2-0 0aaad77ed).
    art: ui(`plaza/${LAUNCH ? "05" : "12"}.png`),
    eyebrow: `The Plaza · up to ${PLAZA.capacity} players`,
    title: "Hang out between fights.",
    line: `Bounce pads, a ball pitch, a dash track, a photo spot, and an Orb Shower every ${ORB_SHOWER.everyMs / 60_000} minutes.`,
  },
  {
    id: 13,
    name: "friends",
    kind: "shot",
    // Blue: the Lobby behind the sheet is Pyranda's orange.
    el: EL.water,
    art: ui("friends/00.png"),
    eyebrow: "Friends",
    title: "Bring your friends.",
    line: "Share your code, invite them to your room, or watch their match live.",
  },
];

// The 2.0 launch versions: the champions' new look is the news.
if (LAUNCH) {
  // The raid bosses' new look (boss-cutouts-2-0.ts makes the pictures).
  POSTS.push({
    id: 31,
    name: "raid-bosses",
    kind: "bosses",
    el: EL.fire,
    eyebrow: "Raid bosses · New look",
    title: `${RAID_BOSS_ORDER.length} raid bosses.`,
    accent: "All new looks.",
    line: `Take one on solo, or bring up to ${MODE_SIZE.raid - 1} friends.`,
  });
  for (const post of POSTS) {
    if (post.kind === "champion")
      post.eyebrow = "New look · Champion spotlight";
    if (post.kind === "roster")
      Object.assign(post, {
        eyebrow: "Meet the champions · New look",
        title: "Same squad.",
        accent: "New glow-up.",
        // glow-up kept on one line (it broke at its hyphen, 23 Dec).
        line: `All ${Object.keys(CHARACTERS).length} got a <span style="white-space:nowrap">glow-up</span>. Who are you picking first?`,
      });
  }
}

const ICON = url("apps/client/public/icons/arena-512.png");
/** The game's name: a skewed ink block, as the Lobby's LOBBY / PLAZA tab,
 * with TAILS in the gold the game's title gives it (Tussle<span>Tails</span>,
 * themes/poster/onboarding.css). */
const LOGO = LAUNCH
  ? // The game's current logo (docs/wordmark.md: the marketing ribbon version).
    `<div class="logo mark"><img src="${url("apps/site/img/wordmark-ribbon.svg")}" alt="TussleTails"></div>`
  : `<div class="logo"><span><img src="${ICON}">Tussle<b>Tails</b></span></div>`;
/** Where to play: the Lobby's PLAY, an ink block with the red bar under it. */
const PLAY = `<div class="play"><span>Play free · link in bio</span></div>`;

const BASE = `
${POSTER_FONTS}
* { box-sizing: border-box; }
:root { --ink: #0d0d0f; --hot: #ff2e4d; font-synthesis: none; }
html, body { margin: 0; overflow: hidden; background: var(--ink); color: var(--ink); }
.page { position: relative; width: var(--w); height: var(--h); overflow: hidden; background: var(--el); }
/* The Lobby's halftone (lobby.css), at this canvas's scale. */
.halftone { position: absolute; inset: 0; background: radial-gradient(circle, rgba(0,0,0,.16) 2.8px, transparent 3.6px) 0 0 / 18px 18px, var(--el); }
.halftone::after { content: ""; position: absolute; inset: 0; background: radial-gradient(55% 45% at 50% 52%, var(--el) 25%, transparent 75%); }
.logo { align-self: flex-start; display: inline-block; background: var(--ink); padding: 10px 26px 10px 14px; transform: skewX(-10deg); box-shadow: 8px 8px 0 rgba(0,0,0,.35); }
.logo span { display: flex; align-items: center; gap: 16px; transform: skewX(10deg); font: 400 44px/1 Anton; text-transform: uppercase; letter-spacing: .02em; color: #fff; }
.logo img { width: 60px; height: 60px; border: 3px solid #fff; }
.logo b { font-weight: 400; color: #ffd65b; margin-left: -16px; }
.logo.mark { background: none; padding: 0; transform: rotate(0); box-shadow: none !important; } .logo.mark img { display: block; width: auto; height: 104px; border: 0; }
.chip { align-self: flex-start; background: var(--ink); color: #fff; font: 800 28px/1 Archivo; text-transform: uppercase; letter-spacing: .06em; padding: 10px 16px; }
h1 { margin: 0; font: 400 124px/.92 Anton; text-transform: uppercase; color: var(--ink); text-wrap: balance; }
p { margin: 0; font: 600 34px/1.3 Archivo; color: var(--ink); text-wrap: pretty; }
.play { align-self: flex-start; background: var(--ink); padding: 18px 40px; transform: skewX(-10deg); box-shadow: 12px 10px 0 var(--hot); }
.play span { display: block; transform: skewX(10deg); font: 400 46px/1 Anton; text-transform: uppercase; letter-spacing: .02em; color: #ffd65b; white-space: nowrap; }
/* PLAY's word is gold for every fighter, as the game's PLAY (#673). */
${LAUNCH ? `/* 2.0: every headline of two or more lines gets the roster feed's spacing
   (LEAD, 25 Dec: HANG OUT almost touched BETWEEN FIGHTS.). */
h1 { line-height: 1.12; }` : ""}
${LAUNCH ? `/* 2.0: PLAY is a gold block on every post (gold is what to press, --gold),
   ink words, with 1.1em of gold either side of them (CLAUDE.md rule 5). */
.play, .words .play { background: #ffd65b !important; padding: 18px 52px; }
.play span, .words .play span { color: var(--ink) !important; }` : ""}
/* A word huge and outlined behind the picture, as the Lobby's fighter name. */
.big { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%) rotate(-7deg); font: 400 var(--big, 420px)/.8 Anton; text-transform: uppercase; white-space: nowrap; color: rgba(255,255,255,.42); -webkit-text-stroke: 4px rgba(13,13,15,.55); }
/* A white clipping: the Lobby's cards. */
.clip { position: relative; background: #fff; border: 5px solid var(--ink); box-shadow: 14px 14px 0 rgba(0,0,0,.35); }
`;

/** Where the words go on each size: the flow's top and bottom. */
const SAFE = {
  feed: { top: 72, bottom: 72 },
  square: { top: 60, bottom: 60 },
  story: { top: 260, bottom: 330 },
};
/** Smaller type for the square, where the words have less room. */
const SQUARE = `h1 { font-size: 96px; } p { font-size: 28px; } .chip { font-size: 23px; }
.play { padding: 14px ${LAUNCH ? 40 : 30}px; } .play span { font-size: 36px; } .logo span { font-size: 34px; } .logo img { width: 46px; height: 46px; }`;

/**
 * The page as a column inside the safe area: the words on top, the picture
 * in the middle taking what room is left, the words at the bottom. Nothing
 * can overlap, whatever a title wraps to.
 */
function flow(size, head, middle, foot, css = "") {
  const { top, bottom } = SAFE[size];
  return `
<style>
.flow { position: absolute; left: 84px; right: 84px; top: ${top}px; bottom: ${bottom}px; display: flex; flex-direction: column; gap: ${size === "story" ? 44 : size === "square" ? 20 : 30}px; }
.head, .foot { display: flex; flex-direction: column; gap: ${size === "square" ? 14 : 20}px; }
.head .logo { margin-bottom: ${size === "story" ? 30 : size === "square" ? 4 : 12}px; }
.mid { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; position: relative; }
${size === "square" ? SQUARE : ""}
${css}
</style>
<div class="flow"><div class="head">${LOGO}${head}</div><div class="mid">${middle}</div><div class="foot">${foot}</div></div>`;
}

/**
 * A painting full bleed, an ink slab with a slanted top edge and the white
 * stripe along it (the Lobby's slab, turned to run across), the words on it.
 */
function artPost(post, size) {
  const { top, bottom } = SAFE[size];
  // Where the slab's top edge meets the left and right sides.
  const slab = { feed: [700, 610], square: [560, 480], story: [1080, 990] }[
    size
  ];
  return `
<style>
img.art { position: absolute; left: 0; top: 0; width: 100%; height: ${slab[0] + 40}px; object-fit: cover; object-position: ${post.art.x}% ${post.art.y}%; }
.slab { position: absolute; inset: 0; background: var(--ink); clip-path: polygon(0 ${slab[0]}px, 100% ${slab[1]}px, 100% 100%, 0 100%); }
.stripe { position: absolute; inset: 0; background: #fff; clip-path: polygon(0 ${slab[0] - 16}px, 100% ${slab[1] - 16}px, 100% ${slab[1] - 6}px, 0 ${slab[0] - 6}px); }
.words { position: absolute; left: 84px; right: 84px; bottom: ${bottom}px; display: flex; flex-direction: column; gap: ${size === "square" ? 14 : 22}px; }
.words .chip { background: var(--el); color: var(--ink); }
.words h1 { color: #fff; font-size: ${size === "square" ? 84 : 100}px; }
.words p { color: #d8d8de; font-size: ${size === "square" ? 28 : 32}px; }
.words .play { background: var(--el); margin-top: 6px; }
.words .play span { color: var(--ink); }
${size === "square" ? SQUARE.replace(/h1 \{[^}]*\}/, "") : ""}
</style>
<img class="art" src="${url(post.art.painting)}"><div class="slab"></div><div class="stripe"></div>
<div style="position:absolute;left:84px;top:${top}px">${LOGO}</div>
<div class="words"><div class="chip">${post.eyebrow}</div><h1>${post.title}</h1><p>${post.line}</p>${PLAY}</div>`;
}

/**
 * A battle's whole phone screen as a white clipping on the element colour.
 * The clipping takes the room the words leave, up to its full width, so a
 * title that wraps to three lines shrinks the picture instead of running
 * into it.
 */
function shotPost(post, size) {
  const cardW = size === "square" ? 700 : 880;
  return (
    `<div class="halftone"></div>` +
    flow(
      size,
      `<div class="chip">${post.eyebrow}</div><h1>${post.title}</h1>`,
      `<div class="clip shot"><div class="window"><img src="${url(post.art.file)}"></div></div>`,
      `<p>${post.line}</p>${PLAY}`,
      `.shot { flex: none; padding: 10px; height: min(100%, ${Math.round(cardW / PHONE_ASPECT) + 20}px); transform: rotate(-1.5deg); }
.window { position: relative; height: 100%; aspect-ratio: 2868 / 1320; overflow: hidden; }
.window img { width: 100%; height: 100%; display: block; }`,
    )
  );
}

/** A fighter's full drawing (the game's own, as on the selection screen). */
const drawing = (id) =>
  url(`apps/client/public/assets/fighters/${id}/selection.svg`);

/** The roster: ink, every fighter on a tile in its element's colour. */
function rosterPost(post, size) {
  const small = size === "square";
  const story = size === "story";
  const cell = LAUNCH ? (story ? 145 : small ? 128 : 145) : story ? 140 : small ? 112 : 136;
  // Two per element, in the game's element order (as the Fighters screen).
  const order = Object.keys(EL);
  const cells = Object.keys(CHARACTERS)
    .sort(
      (a, b) =>
        order.indexOf(CHARACTERS[a].element.toLowerCase()) -
        order.indexOf(CHARACTERS[b].element.toLowerCase()),
    )
    .map((id) => {
      const c = champ(id);
      const el = EL[c.element.toLowerCase()];
      return `<figure style="--tile:${el}"><span class="tile"><img src="${drawing(id)}"></span><figcaption>${c.name}<small>${c.element}</small></figcaption></figure>`;
    })
    .join("");
  return (
    `<div class="ink"></div>` +
    flow(
      size,
      `<div class="chip">${post.eyebrow}</div><h1>${post.title} <em>${post.accent}</em></h1>`,
      `<div class="grid">${cells}</div>`,
      `<div class="row"><p>${post.line}</p>${PLAY}</div>`,
      `.ink { position: absolute; inset: 0; background: radial-gradient(circle, rgba(255,255,255,.06) 2.8px, transparent 3.6px) 0 0 / 18px 18px, var(--ink); }
.chip { background: var(--el); color: var(--ink); }
.logo { box-shadow: 8px 8px 0 var(--hot); }
h1 { color: #fff; } h1 em { font-style: normal; color: var(--el); }
p { color: #d8d8de; }
.play { background: var(--el); } .play span { color: var(--ink); }
.grid { display: grid; grid-template-columns: repeat(6, ${cell}px); gap: ${story ? "26px 12px" : small ? "4px 18px" : "16px 12px"}; ${LAUNCH && !small ? `gap: ${story ? "30px 8px" : "18px 8px"};` : ""} }
${LAUNCH && !small ? "h1 { font-size: 92px; line-height: 1.12; } .tile img { box-sizing: border-box; padding: 12px 6px 2px; }" : ""}
${LAUNCH && small ? `/* Square: the headline on one line, the grid as wide as it (one left edge, 84 px), air between the rows. */
h1 { font-size: 70px; line-height: 1.12; white-space: nowrap; } h1 em { display: inline; }
.grid { gap: 20px ${(912 - 6 * cell) / 5}px; } .tile img { box-sizing: border-box; padding: 10px 5px 2px; }` : ""}
figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 8px; }
.tile { display: block; width: ${cell}px; height: ${cell}px; background: radial-gradient(circle, rgba(0,0,0,.16) 1.6px, transparent 2.2px) 0 0 / 10px 10px, var(--tile); border: 3px solid #fff; box-shadow: 6px 6px 0 rgba(255,255,255,.12); }
.tile img { width: 100%; height: 100%; object-fit: contain; }
figcaption { font: 400 ${small ? 21 : 26}px/1 Anton; text-transform: uppercase; color: #fff; text-align: center; }
figcaption small { display: block; margin-top: 4px; font: 800 ${small ? 13 : 16}px/1 Archivo; text-transform: uppercase; letter-spacing: .08em; color: var(--tile); }
.row { display: flex; ${story ? "flex-direction: column; gap: 22px;" : "align-items: center; justify-content: space-between; gap: 24px;"} }`,
    )
  );
}

/** The raid bosses, each on a tile in the colour the game gives it
 * (raid-roster.ts), cut out of their 2.0 stand renders. */
function bossesPost(post, size) {
  const small = size === "square";
  const story = size === "story";
  // Four across, the row as wide as the heading (one left edge, 84 px).
  const across = small ? 64 : 16;
  const cell = small ? 180 : (912 - 3 * across) / 4;
  const cells = RAID_BOSS_ORDER.map((id) => {
    const b = RAID_BOSSES[id];
    // The Storm Twins are yellow and blue: on their own yellow the yellow
    // twin vanished, so their tile takes their arena's stormy slate (the
    // Conductor Ring's floor, raid-floors.ts), where both twins stand out.
    const STORM_SLATE = "#3c5169";
    const tile = id === "storm-twins" ? STORM_SLATE : b.color;
    return `<figure style="--tile:${tile};--word:${b.color}"><span class="tile"><img src="${url(`instagram-clips/bosses/${id}.png`)}"></span><figcaption>${b.name}<small>${b.element}</small></figcaption></figure>`;
  }).join("");
  return (
    `<div class="ink"></div>` +
    flow(
      size,
      `<div class="chip">${post.eyebrow}</div><h1>${post.title} <em>${post.accent}</em></h1>`,
      `<div class="grid">${cells}</div>`,
      `<div class="row"><p>${post.line}</p>${PLAY}</div>`,
      `.ink { position: absolute; inset: 0; background: radial-gradient(circle, rgba(255,255,255,.06) 2.8px, transparent 3.6px) 0 0 / 18px 18px, var(--ink); }
.chip { background: var(--el); color: var(--ink); }
.logo { box-shadow: 8px 8px 0 var(--hot); }
h1 { color: #fff; ${small ? "font-size: 80px; line-height: 1.12;" : "font-size: 92px; line-height: 1.12;"} } h1 em { font-style: normal; color: var(--el); }
p { color: #d8d8de; }
.play { background: var(--el); } .play span { color: var(--ink); }
.grid { display: flex; flex-wrap: wrap; justify-content: center; gap: ${story ? 34 : small ? 10 : 22}px ${across}px; width: 912px; }
figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 8px; }
.tile { display: block; width: ${cell}px; height: ${cell}px; background: radial-gradient(circle, rgba(0,0,0,.16) 1.6px, transparent 2.2px) 0 0 / 10px 10px, var(--tile); border: 3px solid #fff; box-shadow: 6px 6px 0 rgba(255,255,255,.12); }
.tile img { box-sizing: border-box; width: 100%; height: 100%; object-fit: contain; padding: 8px 2px 2px; }
figcaption { font: 400 ${small ? 22 : 28}px/1 Anton; text-transform: uppercase; color: #fff; text-align: center; }
figcaption small { display: block; margin-top: 4px; font: 800 ${small ? 13 : 16}px/1 Archivo; text-transform: uppercase; letter-spacing: .08em; color: var(--word); }
.row { display: flex; ${story ? "flex-direction: column; gap: 22px;" : "align-items: center; justify-content: space-between; gap: 24px;"} }`,
    )
  );
}

/** A champion as the Lobby shows one: its name huge behind it, its kit below. */
function championPost(post, size) {
  const c = champ(post.champion);
  const small = size === "square";
  const moves = post.moves
    .map(
      // Each skill's button as the game draws it in battle (kit.spec.ts;
      // owner, 28 Nov: show what the skill buttons look like).
      ([name, text], i) =>
        `<li class="${i === post.moves.length - 1 ? "ult" : ""}"><img class="key" src="${url(`instagram-clips/kit/${c.id}/${i}.png`)}" alt=""><b>${name}</b><span>${text}</span></li>`,
    )
    .join("");
  const head = `<div class="chip">${post.eyebrow}</div><div class="plate"><span>${c.name}</span></div><div class="tags"><span class="tag">${c.element}</span><span class="tag ink">${c.role}</span></div>`;
  const css = `.plate { align-self: flex-start; background: var(--ink); padding: 8px 34px; transform: skewX(-10deg); box-shadow: 10px 10px 0 rgba(0,0,0,.35); }
.plate span { display: block; transform: skewX(10deg); font: 400 ${small ? 88 : 112}px/1 Anton; text-transform: uppercase; color: var(--el); }
.tags { display: flex; gap: 10px; }
.tag { background: #fff; color: var(--ink); font: 800 ${small ? 20 : 24}px/1 Archivo; text-transform: uppercase; letter-spacing: .12em; padding: 10px 16px; }
.tag.ink { background: var(--ink); color: #fff; }
.hero { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
ul { list-style: none; margin: 0; padding: 0; display: grid; gap: ${small ? 10 : 12}px; }
li { display: grid; grid-template-columns: ${small ? 76 : 108}px 1fr; column-gap: ${small ? 14 : 18}px; row-gap: 2px; align-items: center; padding: ${small ? "8px 14px" : "8px 18px"}; background: #fff; border: 4px solid var(--ink); box-shadow: 8px 8px 0 rgba(0,0,0,.3); }
li .key { grid-row: span 2; width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 50%; }
li b { align-self: end; } li span { align-self: start; }
li b { font: 400 ${small ? 28 : 32}px/1 Anton; text-transform: uppercase; color: var(--ink); }
li span { font: 600 ${small ? 20 : 24}px/1.25 Archivo; color: #2a2a30; }
li.ult { background: var(--ink); box-shadow: 8px 8px 0 var(--hot); }
li.ult b { color: var(--el); } li.ult span { color: #fff; }`;
  const back = `<div class="halftone"></div><div class="big" style="--big:${small ? 300 : 380}px">${c.name}</div>`;
  if (small)
    // Square: the drawing on the right, the words in a column on the left.
    return (
      back +
      flow(
        size,
        head,
        ``,
        `<ul style="width:560px">${moves}</ul>`,
        css +
          `.hero { inset: auto; right: 20px; top: 200px; width: 470px; height: 470px; }`,
      ) +
      `<img class="hero" src="${drawing(c.id)}">`
    );
  // Feed and story: the drawing placed on its own, beside the name in the
  // feed and the story, so the taller list
  // (each move with its button) never shrinks it.
  const hero =
    size === "story"
      ? // Below the label and beside the name, for every champion (LEAD,
        // 23 Dec: Pyranda's ear covered the label); heroClearOfLabels()
        // fails the bake if any of its pixels still meet one.
        `.hero { inset: auto; right: 10px; top: ${LAUNCH ? 500 : 330}px; width: ${LAUNCH ? 520 : 600}px; height: ${LAUNCH ? 520 : 600}px; }`
      : `.hero { inset: auto; right: 24px; top: ${LAUNCH ? 226 : 150}px; width: ${LAUNCH ? 480 : 560}px; height: ${LAUNCH ? 480 : 560}px; }`;
  return (
    back +
    flow(size, head, ``, `<ul>${moves}</ul>`, css + hero) +
    `<img class="hero" src="${drawing(c.id)}">`
  );
}

/** The Mythicals at their Stage III ultimate, as white clippings. */
function skinsPost(post, size) {
  const small = size === "square";
  const missing = post.skins.find(
    (id) => !existsSync(at(`instagram-clips/${id}/still.jpg`)),
  );
  if (missing)
    throw new Error(
      `instagram-clips/${missing}/still.jpg missing: run skins.spec.ts and make-reel.py first`,
    );
  const cards = post.skins
    .map((id, i) => {
      const s = CHAMPION_SKINS.find((x) => x.id === id);
      const c = champ(s.champion);
      const still = `instagram-clips/${id}/still.jpg`;
      return `<figure style="--c:${c.el}; --tilt:${[-2, 1.5, -1][i]}deg"><div class="clip"><img src="${url(still)}"></div><figcaption><span class="name"><span>${s.name}</span></span><small>${c.name} · Stage III</small></figcaption></figure>`;
    })
    .join("");
  // One row at every size: a story has the height, and its width is the feed's.
  const cardW = small ? 236 : 262;
  return (
    `<div class="halftone"></div>` +
    flow(
      size,
      `<div class="chip">${post.eyebrow}</div><h1>${post.title}</h1>`,
      `<div class="row">${cards}</div>`,
      `<p>${post.line}</p>${PLAY}`,
      `.row { display: flex; gap: ${small ? 22 : 26}px; }
figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 22px; }
figure .clip { padding: 8px; transform: rotate(var(--tilt)); }
figure img { display: block; width: ${cardW}px; height: ${cardW}px; object-fit: cover; }
figcaption { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.name { background: var(--ink); padding: 6px 16px; transform: skewX(-10deg); }
.name span { display: block; transform: skewX(10deg); font: 400 ${small ? 26 : 32}px/1 Anton; text-transform: uppercase; color: var(--c); white-space: nowrap; }
figcaption small { font: 800 ${small ? 15 : 17}px/1 Archivo; text-transform: uppercase; letter-spacing: .1em; color: var(--ink); }`,
    )
  );
}

/**
 * The "found a bug?" post: the game's Menu as one clipping,
 * with rings on the three things to tap (1 the gear, 2 Settings' Help tab,
 * 3 Report a problem),
 * placed from where report.spec.ts found them (boxes.json). The coin count
 * is covered: no amounts of the game's money outside the game (owner,
 * 27 Nov, for the website).
 */
function reportPost(post, size) {
  const small = size === "square";
  const b = JSON.parse(readFileSync(at(post.boxes), "utf8"));
  // The crop: the screen's width, from the top to just under the rows of
  // Settings' Help tab (CSS pixels of the 844 x 390 capture): the gear,
  // the tab and Report a problem all in one picture (#674).
  const c = { x: 0, y: 0, w: 844 };
  c.h = Math.min(390, b.report.y + b.report.height + 74);
  const pc = (v, of) => `${((v / of) * 100).toFixed(3)}%`;
  const place = (r, pad = 6) =>
    `left:${pc(r.x - pad - c.x, c.w)};top:${pc(r.y - pad - c.y, c.h)};width:${pc(r.width + 2 * pad, c.w)};height:${pc(r.height + 2 * pad, c.h)}`;
  return (
    `<div class="halftone"></div>` +
    flow(
      size,
      `<div class="chip">${post.eyebrow}</div><h1>${post.title}</h1>`,
      `<div class="clip shot"><div class="win"><img src="${url(post.art.file)}" style="width:${pc(844, c.w)};left:${pc(-c.x, c.w)};top:${pc(-c.y, c.h)}"><i class="cover" style="${place(b.coins, 0)}"></i><i class="ring" style="${place(b.gear)}"><b>1</b></i><i class="ring below" style="${place(b.help)}"><b>2</b></i><i class="ring below" style="${place(b.report)}"><b>3</b></i></div></div>`,
      `<p>${post.line}</p>${PLAY}`,
      `.shot { flex: none; padding: 10px; height: min(100%, ${Math.round((880 * c.h) / c.w) + 20}px); transform: rotate(-1.5deg); }
.win { position: relative; height: 100%; aspect-ratio: ${c.w} / ${c.h}; overflow: hidden; }
.win img { position: absolute; display: block; }
.cover { position: absolute; background: #0d0d0f; }
.ring { position: absolute; border: 5px solid var(--hot); box-shadow: 0 0 0 4px #fff; }
.ring.below b { right: auto; left: 50%; top: calc(100% + 10px); transform: translateX(-50%); }
.ring b { position: absolute; right: calc(100% + 10px); top: 50%; transform: translateY(-50%); font: 400 44px/1 Anton; background: var(--hot-fill, #e0143a); color: #fff; padding: 4px 13px; box-shadow: 4px 4px 0 rgba(0,0,0,.5); }`,
    )
  );
}

/** How to play's last slide: the four-way fight's chestnut storm, all four
 * in sight (our own battle, the whole screen with its HUD). */
const HOWTO_SHOTS = {
  done: screen("ffa/018.png"),
};
/** The iPhone beta's: the duel's lightning field going off between both
 * fighters. */
const BETA_SHOT = screen("duels/026.png");

/*
 * Post 16, "How to play" (owner, 1 Dec: controls, how to use skills, basic
 * tactics, where health and energy come from in each mode): a carousel of
 * eight slides and a story. Every number is the game's (packages/shared
 * RULES, ORB_SPOTS, RING, EX, TEAMUP, ELEMENT_GIFTS, ARENAS' tips); the
 * pictures are guide.spec.ts's (the real client and simulation) and the
 * kit's buttons (kit.spec.ts, CHAMP=pyranda). GUIDE=1 makes only these.
 */
const GUIDE = "instagram-clips/guide";
/** Where each numbered control is, from guide.spec.ts's boxes. */
const GUIDE_MARKS = [
  ["move", 1],
  ["attack", 2],
  ["skill2", 3],
  ["ultimate", 4],
  ["dash", 5],
  ["jump", 6],
  ["target", 7],
];
const GUIDE_CSS = `
.land { aspect-ratio: 2868 / 1320; max-width: 100%; border: 12px solid var(--ink); border-radius: 40px; overflow: hidden; box-shadow: 14px 14px 0 rgba(0,0,0,.35); background: var(--ink); position: relative; flex: none; }
.land img { width: 100%; height: 100%; display: block; }
.mark { position: absolute; transform: translate(-50%, -50%); width: 44px; height: 44px; border-radius: 50%; background: var(--hot); color: #fff; font: 400 28px/44px Anton; text-align: center; box-shadow: 0 0 0 4px #fff, 3px 5px 0 4px rgba(0,0,0,.35); }
ol.pts, ul.pts { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
.pts li { display: grid; grid-template-columns: 54px 1fr; gap: 16px; align-items: center; background: #fff; border: 4px solid var(--ink); padding: 10px 16px; box-shadow: 7px 7px 0 rgba(0,0,0,.3); font: 600 27px/1.25 Archivo; color: #222228; }
.pts li > i { font-style: normal; width: 54px; height: 54px; border-radius: 50%; background: var(--ink); color: var(--el); font: 400 32px/54px Anton; text-align: center; }
.pts li b { font-weight: 800; color: var(--ink); }
.small { font: 600 24px/1.3 Archivo; color: var(--ink); }
.small b { font-weight: 800; }
p b { font-weight: 800; }
h1 { font-size: 104px; }
`;
/** A phone screen as large as the room the words leave, up to `w` wide:
 * sized by its height, so it shrinks rather than run into the words. */
const shotTag = (file, w, marks = "") =>
  `<div class="land" style="height:min(100%, ${Math.round((w * 1320) / 2868) + 24}px)"><img src="${url(`${GUIDE}/${file}`)}">${marks}</div>`;
const pts = (rows, tag = "ul") =>
  `<${tag} class="pts">${rows.map(([n, t]) => `<li><i>${n}</i><span>${t}</span></li>`).join("")}</${tag}>`;

function guideSlides(id) {
  const boxes = JSON.parse(readFileSync(at(`${GUIDE}/controls.json`), "utf8"));
  // Each number on its control's top-left edge, so the control shows.
  const marks = GUIDE_MARKS.map(([k, n]) => {
    const [x, y, size] = boxes[k];
    const r = (size / 2) * 0.72;
    return `<span class="mark" style="left:${(x - r) * 100}%;top:${(y - (r * 2868) / 1320) * 100}%">${n}</span>`;
  }).join("");
  const kit = [0, 1, 2, 3]
    .map(
      (i) =>
        `<div class="key"><img src="${url(`instagram-clips/kit/pyranda/${i}.png`)}"><b>${i < 3 ? `Skill ${i + 1}` : "Ultimate"}</b></div>`,
    )
    .join("");
  const slide = (n, el, head, middle, foot, css = "") => [
    `${id}-${n}-feed.jpg`,
    "feed",
    `<div class="halftone"></div>` +
      flow("feed", head, middle, foot, GUIDE_CSS + css),
    el,
  ];
  const cover = (size) =>
    `<div class="halftone"></div>` +
    flow(
      size,
      `<div class="chip">Beginner's guide · swipe →</div><h1>How to play.</h1>`,
      shotTag("controls.png", size === "story" ? 900 : 880),
      `<p>Controls, skills, health and energy orbs, the ring, every mode and five habits that win. <b>Save it for your first match.</b></p>`,
      GUIDE_CSS + (size === "story" ? `h1 { font-size: 130px; }` : ""),
    );
  return [
    [`${id}-1-feed.jpg`, "feed", cover("feed"), EL.electric],
    slide(
      2,
      EL.water,
      `<div class="chip">1 · Controls</div><h1>Move. Aim. Fire.</h1>`,
      shotTag("controls.png", 880, marks),
      pts(
        [
          [1, "<b>Joystick:</b> move"],
          [2, "<b>Attack:</b> no cooldown, hold to keep firing"],
          [
            3,
            "<b>Skills:</b> tap to hit the nearest enemy, or hold and drag to aim",
          ],
          [4, "<b>Ultimate:</b> ready when its meter is full"],
          [5, "<b>Dash:</b> a quick dodge, every 3 s"],
          [6, "<b>Jump:</b> hop over attacks on the ground"],
          [7, "<b>Target:</b> tap to lock onto an enemy"],
        ],
        "ol",
      ) +
        `<div class="small"><b>On a computer:</b> WASD move · mouse aim · click attack · Q E R skills · F ultimate · right&#8209;click dash · Space jump</div>`,
      // Two columns, so the screen keeps its size.
      `.foot { gap: 10px; } .pts { grid-template-columns: 1fr 1fr; gap: 8px; } .pts li { padding: 6px 12px; font-size: 22px; line-height: 1.2; grid-template-columns: 40px 1fr; gap: 12px; } .pts li:last-child { grid-column: span 2; } .pts li > i { width: 40px; height: 40px; font-size: 24px; line-height: 40px; } h1 { font-size: 96px; } .small { font-size: 22px; }`,
    ),
    slide(
      3,
      EL.fire,
      `<div class="chip">2 · Skills</div><h1>Land hits. Charge up.</h1>`,
      `<div class="kit">${kit}</div>`,
      pts([
        ["1", "<b>Every basic hit</b> brings your skills back sooner."],
        [
          "2",
          "<b>Three skills</b> on cooldowns: each button counts down until it's ready.",
        ],
        [
          "3",
          "<b>The ultimate</b> charges as you deal damage, and as you take it. Lost a round? You start the next one with a head start.",
        ],
        [
          "EX",
          "<b>Tap the ultimate at a third full</b> and your next skill hits 35% harder and 20% wider, for that third.",
        ],
      ]),
      `.kit { display: flex; gap: 26px; justify-content: center; } .key { display: grid; justify-items: center; gap: 10px; } .key img { width: 170px; height: 170px; object-fit: cover; border-radius: 50%; } .key b { font: 400 30px/1 Anton; text-transform: uppercase; background: var(--ink); color: #fff; padding: 6px 12px; } .pts li > i { font-size: 26px; }`,
    ),
    slide(
      4,
      EL.nature,
      `<div class="chip">3 · Orbs</div><h1>Health and energy.</h1>`,
      `<div class="land court" style="height:min(100%, 520px)"><img src="${url(`${GUIDE}/orbs.png`)}"><span class="tag" style="left:71%;top:15%">Orb spot</span><span class="tag" style="left:71%;top:85%">Orb spot</span></div>`,
      pts([
        [
          "+",
          "<b>Green</b> heals 25% of your health. <b>Gold</b> fills 35% of your ultimate. They take turns, green first.",
        ],
        [
          "18s",
          `<b>${RULES.orbFirstPvp}&nbsp;s</b> into a round comes the first (${RULES.orbFirst}&nbsp;s in raids), then one every <b>${RULES.orbInterval}&nbsp;s</b>, always at the top or bottom of the court's middle.`,
        ],
        [
          "1v1",
          "<b>Duels:</b> one at a time, switching sides. <b>2v2, free-for-all and raids:</b> one at each spot.",
        ],
        [
          "MAX",
          "Full health? You walk through a green one, and it waits for whoever needs it.",
        ],
      ]),
      `.court { aspect-ratio: 16 / 9; } .court img { width: 100%; height: 100%; } .tag { position: absolute; transform: translate(-50%, -50%); background: var(--ink); color: #7dffb0; font: 400 26px/1 Anton; text-transform: uppercase; padding: 6px 12px; } .pts li > i { font-size: 24px; }`,
    ),
    slide(
      5,
      "#ff8a7a",
      `<div class="chip">4 · Rounds</div><h1>Beat the ring.</h1>`,
      shotTag("ring.png", 880),
      pts([
        ["3", "<b>A round lasts 3 minutes.</b> Win 3 rounds to win the match."],
        [
          "!",
          "<b>In the last minute</b> the ring closes in on the centre. Outside it you lose 14 health every second.",
        ],
        [
          "GO",
          "<b>Get to the middle early</b>, and make your rival cross the red.",
        ],
      ]),
    ),
    slide(
      6,
      EL.psychic,
      `<div class="chip">5 · Modes</div><h1>Pick your fight.</h1>`,
      ``,
      pts([
        [
          "1v1",
          "<b>Duel:</b> one rival, first to 3 rounds. Bait their dash, then land your big one.",
        ],
        [
          "2v2",
          "<b>Teams:</b> stay close to your partner. You both deal 10% more, and each gives the other a gift from their element: Water heals, Earth shrugs off knockback, Electric fires faster. Your attacks never hurt your partner.",
        ],
        [
          "FFA",
          "<b>Free-for-all:</b> 3 or 4 players, last one standing. Let the others trade hits, then pick your moment.",
        ],
        [
          "CO-OP",
          "<b>Raids and the Spire:</b> 1 to 4 players against bosses. Watch the wind-ups and learn each boss's trick.",
        ],
      ]),
      `.mid { display: none; } .pts { gap: 16px; } .pts li { grid-template-columns: 110px 1fr; font-size: 29px; padding: 16px 18px; } .pts li > i { width: 110px; height: auto; border-radius: 0; padding: 12px 0; font-size: 34px; line-height: 1; }`,
    ),
    slide(
      7,
      EL.aura,
      `<div class="chip">6 · Tips</div><h1>Five habits that win.</h1>`,
      ``,
      pts(
        [
          [1, "<b>Keep moving.</b> A fighter standing still is an easy hit."],
          [2, "<b>Save your dash</b> for the big hits, not for walking."],
          [
            3,
            "<b>Jump</b> attacks on the ground, and Sweet Kitchen's burners (they glow first).",
          ],
          [
            4,
            `<b>Be at an orb spot when it's due:</b> ${RULES.orbFirstPvp}&nbsp;s into the round, then every ${RULES.orbInterval}&nbsp;s.`,
          ],
          [
            5,
            "<b>Use cover and know the arena:</b> cover stops shots, Lily Marsh's ponds surge every 7 s, Toy Box's middle box sinks and rises.",
          ],
        ],
        "ol",
      ),
      `.mid { display: none; } .pts { gap: 16px; } .pts li { font-size: 30px; padding: 16px 18px; grid-template-columns: 64px 1fr; } .pts li > i { width: 64px; height: 64px; line-height: 64px; font-size: 38px; }`,
    ),
    slide(
      8,
      EL.electric,
      `<div class="chip">Your turn</div><h1>Now go win one.</h1>`,
      `<div class="land" style="height:min(100%, 430px)"><img src="${url(HOWTO_SHOTS.done.file)}"></div>`,
      `<p>Free in your browser on phone, tablet or computer. Questions? Ask in the comments.</p>${PLAY}`,
    ),
    [`${id}-story.jpg`, "story", cover("story"), EL.electric],
  ];
}

/*
 * Post 17, "What's new" (owner, 4 Dec: "update the posts so they reflect the
 * game's changes and promote the new features"): the 4 Dec update in six
 * slides and a story. The first Weekend Cup's last night (#859), pets
 * (#843), dens (#868), the five Legendary heritage sets (#860, #866, #869,
 * #872 and Hồn Việt) and the ultimates' moment (#864, #871). Every number
 * is the game's (WEEKEND_CUP, PETS, DENS); the pictures are update.spec.ts's,
 * heritage.spec.ts's and the duel's. No coin amounts. NEWS=1 makes only
 * these; PETS=1 and HERITAGE=1 make posts 19 and 20.
 */
const UPDATE = "instagram-clips/update";
const newsShot = (file, h = 430) =>
  `<div class="land" style="height:min(100%, ${h}px)"><img src="${url(`${UPDATE}/${file}`)}"></div>`;
/** Oswald carries the Vietnamese marks Anton has no room for (as Poster
 * does in Vietnamese: themes/poster/vietnamese.css). */
const VI_FONT = `
@font-face { font-family: Heritage; font-weight: 700; src: url(${url("apps/client/src/themes/poster/fonts/oswald-latin-700-normal.woff2")}); }
@font-face { font-family: Heritage; font-weight: 700; src: url(${url("apps/client/src/themes/poster/fonts/oswald-vietnamese-700-normal.woff2")}); unicode-range: U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB; }
`;
/** One figure from each Legendary heritage set (heritage.spec.ts), at the
 * frame picked by eye: each one's victory at its peak. */
const HERITAGE_SETS = [
  {
    set: "Hồn Việt",
    of: "Vietnamese heritage",
    skin: "lumoth-hon-viet",
    frame: "victory-04",
    champion: "lumoth",
    line: "the silk lanterns of Hội An's old town",
    moves: "a drum landing, a lantern victory",
  },
  {
    set: "Wa no Kokoro",
    of: "Japanese heritage",
    skin: "sunbara-wa-no-kokoro",
    frame: "victory-06",
    champion: "sunbara",
    line: "a yuzu hot-spring soak, towel on its head",
    moves: "a ring of paper lanterns, a hanabi victory",
  },
  {
    set: "Arirang",
    of: "Korean heritage",
    skin: "tidefin-arirang",
    frame: "victory-04",
    champion: "tidefin",
    line: "Jeju's haenyeo, the island's sea divers",
    moves: "a bojagi landing, a victory of sangmo ribbons",
  },
  {
    set: "Hua Yun",
    of: "Chinese heritage",
    skin: "coilemur-hua-yun",
    frame: "victory-08",
    champion: "coilemur",
    line: "the lion dance, in gold and red",
    moves: "a paper-cut landing, a silk-dragon victory",
  },
  {
    set: "Alma Mexicana",
    of: "Mexican heritage",
    skin: "cindrake-alma-mexicana",
    frame: "victory-04",
    champion: "cindrake",
    line: "an alebrije, Oaxaca's painted spirit creatures",
    moves: "a marigold landing, a papel picado victory",
  },
];
const skinName = (id) => CHAMPION_SKINS.find((s) => s.id === id).name;
const figure = (h) =>
  `<img class="fig" src="${url(`instagram-clips/heritage/${h.skin}/${h.frame}.jpg`)}">`;
const HERITAGE_CSS = `${VI_FONT}
.figs { display: flex; gap: 12px; width: 100%; align-items: stretch; }
.figs > div { flex: 1; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.figs .fig { width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border: 5px solid var(--ink); box-shadow: 8px 8px 0 rgba(0,0,0,.35); background: #111; }
.figs b { font: 700 25px/1.1 Heritage; text-transform: uppercase; color: var(--ink); text-align: center; }
.set { font-family: Heritage, Anton; font-weight: 700; }
.one { height: 100%; max-height: 640px; aspect-ratio: 4 / 5; position: relative; }
.one .fig { width: 100%; height: 100%; object-fit: cover; border: 6px solid var(--ink); box-shadow: 14px 14px 0 rgba(0,0,0,.35); background: #111; display: block; }
.one .name { position: absolute; left: -18px; bottom: 26px; background: var(--ink); color: #fff; font: 700 40px/1 Heritage; text-transform: uppercase; padding: 12px 20px; transform: skewX(-8deg); box-shadow: 8px 8px 0 var(--hot); }
`;
const heritageRow = () =>
  `<div class="figs">${HERITAGE_SETS.map(
    (h) => `<div>${figure(h)}<b>${h.set}</b></div>`,
  ).join("")}</div>`;

function newsSlides(id) {
  const slide = (n, el, head, middle, foot, css = "") => [
    `${id}-${n}-feed.jpg`,
    "feed",
    `<div class="halftone"></div>` +
      flow("feed", head, middle, foot, GUIDE_CSS + css),
    el,
  ];
  const golden = "#ffc23d";
  const dens = Object.values(DENS);
  const free = dens.filter((d) => d.unlock.kind === "free").length;
  return [
    slide(
      1,
      golden,
      `<div class="chip">Update · swipe →</div><h1>What's new.</h1>`,
      newsShot("den-beach.png", 460),
      `<p>Pets, dens, five heritage sets, the Weekend Cup, and ultimates with a moment of their own.</p>`,
    ),
    slide(
      2,
      golden,
      `<div class="chip">Weekend Cup · Golden Hour</div><h1>Top the table.</h1>`,
      newsShot("cup.png"),
      pts([
        [
          "+" + WEEKEND_CUP.win,
          `<b>Every Golden Hour</b>, Fri to Sun, 6 to 9 PM PT: a win against people scores ${WEEKEND_CUP.win} points, a loss ${WEEKEND_CUP.loss}.`,
        ],
        [
          "#1",
          `<b>First place</b> takes the Weekend Cup frame and the title ${WEEKEND_CUP.title}. The top three win coins and Void Shards.`,
        ],
        ["!", "<b>Ranks → Cup</b> shows the table, live."],
      ]),
      `.pts li > i { font-size: 26px; }`,
    ),
    slide(
      3,
      EL.nature,
      `<div class="chip">Pets</div><h1>A friend at your heels.</h1>`,
      newsShot("pets-1.png"),
      pts([
        [
          Object.keys(PETS).length,
          `<b>${Object.values(PETS)
            .map((p) => p.name)
            .join(", ")
            .replace(
              /, ([^,]*)$/,
              " and $1",
            )}</b> trot after your champion, in battle and in the Plaza.`,
        ],
        ["20", "<b>Twenty skins each</b>, from DJ Spike to the Comet King."],
        [
          "!",
          "<b>One power each</b> against bots, bosses and the Spire. Against people a pet is company only: fair play.",
        ],
      ]),
      `.pts li > i { font-size: 26px; }`,
    ),
    slide(
      4,
      EL.earth,
      `<div class="chip">Dens</div><h1>Your Lobby, your room.</h1>`,
      newsShot("den-dojo.png"),
      pts([
        [
          dens.length,
          `<b>${dens.length} dens</b> behind your champion: ${dens
            .map((d) => d.name)
            .join(", ")
            .replace(/, ([^,]*)$/, " and $1")}.`,
        ],
        [
          free,
          `<b>${free} are free.</b> The rest open as you level up, or for coins.`,
        ],
        ["👥", "<b>In a party</b>, everyone stands in the leader's den."],
      ]),
      `.pts li > i { font-size: 26px; }`,
    ),
    slide(
      5,
      EL.fire,
      `<div class="chip">Legendary sets</div><h1>Five heritages. Every champion.</h1>`,
      heritageRow(),
      `<p>Vietnamese, Japanese, Korean, Chinese and Mexican heritage: a figure for each of the 18 champions, with its own landing and victory.</p>`,
      HERITAGE_CSS + `h1 { font-size: 100px; }`,
    ),
    slide(
      6,
      EL.water,
      `<div class="chip">Ultimates</div><h1>Every ultimate gets its moment.</h1>`,
      `<div class="land" style="height:min(100%, 430px)"><img src="${url(`${BATTLES}/duels/004.png`)}"></div>`,
      `<p>A punch, a flash, and its name over the caster. Free in your browser.</p>${PLAY}`,
      `h1 { font-size: 104px; }`,
    ),
    [
      `${id}-story.jpg`,
      "story",
      `<div class="halftone"></div>` +
        flow(
          "story",
          `<div class="chip">Update</div><h1>Pets, dens and five heritage sets.</h1>`,
          newsShot("pets-1.png", 470),
          `<p>Swipe through our latest post for everything new. <b>Link in bio.</b></p>${PLAY}`,
          GUIDE_CSS + `h1 { font-size: 112px; }`,
        ),
      EL.nature,
    ],
  ];
}

/*
 * Post 19, Pets (owner, 3 Dec: pets): the Shop's Pets tab, your pet trotting
 * after you in the Plaza, and what each does (PETS, PET_POWERS). Prices
 * blurred (update.spec.ts). PETS=1 makes only these.
 */
function petSlides(id) {
  const slide = (n, el, head, middle, foot, css = "") => [
    `${id}-${n}-feed.jpg`,
    "feed",
    `<div class="halftone"></div>` +
      flow("feed", head, middle, foot, GUIDE_CSS + css),
    el,
  ];
  const species = Object.values(PETS);
  const powers = species.map((p) => PET_POWERS[p.power]);
  return [
    slide(
      1,
      EL.nature,
      `<div class="chip">New · Pets · swipe →</div><h1>Meet the pets.</h1>`,
      newsShot("pets-1.png", 460),
      `<p>${species
        .map((p) => p.name)
        .join(", ")
        .replace(
          /, ([^,]*)$/,
          " and $1",
        )}: small friends that follow your champion everywhere.</p>`,
    ),
    slide(
      2,
      EL.water,
      `<div class="chip">In the Plaza</div><h1>Right behind you.</h1>`,
      newsShot("plaza-pet-1.png", 460),
      `<p>Your pet trots after you in every match and around the Plaza, and shows on your player card.</p>`,
    ),
    slide(
      3,
      EL.nature,
      `<div class="chip">Powers</div><h1>Small friend, big save.</h1>`,
      pts(
        species.map((p, i) => [
          i + 1,
          `<b>${p.name} · ${powers[i].name}:</b> ${powers[i].text}`,
        ]),
      ),
      `<p>Powers work against bots, bosses and the Spire. Against people, your pet is company only. Twenty skins each.</p>${PLAY}`,
      `.pts li { font-size: 30px; }`,
    ),
    [
      `${id}-story.jpg`,
      "story",
      `<div class="halftone"></div>` +
        flow(
          "story",
          `<div class="chip">New</div><h1>Pets are here.</h1>`,
          newsShot("plaza-pet-1.png", 470),
          `<p>Pick one in the Shop's Pets tab. <b>Link in bio.</b></p>${PLAY}`,
          GUIDE_CSS + `h1 { font-size: 130px; }`,
        ),
      EL.nature,
    ],
  ];
}

/*
 * Post 20, the heritage sets (owner, 4 Dec: Wa no Kokoro, Arirang, Hua Yun,
 * Alma Mexicana, worded respectfully, as celebrations): a cover with one
 * figure from each Legendary set, then one slide each, the figure at its
 * victory's peak in the fitting room (heritage.spec.ts). HERITAGE=1 makes
 * only these.
 */
function heritageSlides(id) {
  const slide = (n, el, head, middle, foot, css = "") => [
    `${id}-${n}-feed.jpg`,
    "feed",
    `<div class="halftone"></div>` +
      flow("feed", head, middle, foot, GUIDE_CSS + HERITAGE_CSS + css),
    el,
  ];
  const els = [EL.fire, EL.light, EL.water, EL.electric, EL.psychic];
  return [
    slide(
      1,
      EL.fire,
      `<div class="chip">Legendary sets · swipe →</div><h1>Five heritages. Every champion.</h1>`,
      heritageRow(),
      `<p>Five Legendary sets that celebrate where our players come from: a figure for each of the 18 champions.</p>`,
      `h1 { font-size: 100px; }`,
    ),
    ...HERITAGE_SETS.map((h, i) =>
      slide(
        i + 2,
        els[i],
        `<div class="chip">${h.of}</div><h1 class="set">${h.set}</h1>`,
        `<div class="one">${figure(h)}<div class="name">${skinName(h.skin)}</div></div>`,
        `<p><b>${champ(h.champion).name} as ${skinName(h.skin)}:</b> ${h.line}. With ${h.moves}.</p>`,
        `h1 { font-size: 120px; line-height: 1.1; }`,
      ),
    ),
    [
      `${id}-story.jpg`,
      "story",
      `<div class="halftone"></div>` +
        flow(
          "story",
          `<div class="chip">Legendary sets</div><h1>Five heritages.</h1>`,
          heritageRow(),
          `<p>Try them on in the Shop's fitting room. <b>Link in bio.</b></p>${PLAY}`,
          GUIDE_CSS + HERITAGE_CSS + `h1 { font-size: 130px; }`,
        ),
      EL.fire,
    ],
  ];
}

/*
 * Post 18, "iPhone beta" (owner, 2 Dec: the TestFlight link works, 100
 * places): the game's own icon and name over the game held sideways, and
 * how to join. The link itself goes in no picture or caption (the API can't
 * link): the website's Mobile section has the "Join the iPhone beta"
 * button, from the link in bio. Brought back on 6 Dec for its repost with
 * new pictures (docs/instagram.md, "Reposting with new pictures"). BETA=1
 * makes only these.
 */
function iconAndGame(shot, w) {
  return `<div class="pair" style="width:${w}px"><div class="icon-shot"><img src="${ICON}"><span>TussleTails</span></div><div class="land" style="width:${w}px"><img src="${url(shot.file)}"></div></div>`;
}
const PAIR_CSS = `
.pair { position: relative; display: grid; justify-items: center; gap: 14px; }
.icon-shot { position: relative; z-index: 2; width: 170px; padding: 14px 14px 10px; background: var(--ink); border-radius: 26px; box-shadow: 8px 8px 0 rgba(0,0,0,.35); transform: rotate(-4deg); }
.icon-shot img { width: 100%; display: block; border-radius: 30px; }
.icon-shot span { display: block; margin-top: 8px; text-align: center; font: 500 21px/1.2 Archivo; color: #fff; }
.land { aspect-ratio: 2868 / 1320; border: 14px solid var(--ink); border-radius: 44px; overflow: hidden; box-shadow: 16px 16px 0 rgba(0,0,0,.35); transform: rotate(-1.5deg); background: var(--ink); }
.land img { width: 100%; height: 100%; display: block; }
`;
function betaSlides(id) {
  const steps = pts(
    [
      [
        1,
        "<b>Install TestFlight</b>, Apple's free app for beta tests, from the App Store.",
      ],
      [2, "<b>Open the link in bio</b>, then tap <b>Join the iPhone beta</b>."],
      [3, "<b>Accept, then Install.</b> Play it as an app, held sideways."],
      [
        4,
        "<b>Found a bug?</b> Take a screenshot and send it to us from TestFlight.",
      ],
    ],
    "ol",
  );
  const body = (size) =>
    `<div class="halftone"></div>` +
    flow(
      size,
      `<div class="chip">iPhone beta · 100 places</div><h1>Test the iPhone app.</h1>`,
      iconAndGame(BETA_SHOT, size === "story" ? 700 : 640),
      steps,
      GUIDE_CSS +
        PAIR_CSS +
        (size === "story"
          ? `h1 { font-size: 104px; } .pts li { font-size: 28px; }`
          : `h1 { font-size: 100px; } .pts { gap: 8px; } .pts li { padding: 8px 14px; font-size: 24px; }`),
    );
  return [
    [`${id}-feed.jpg`, "feed", body("feed"), EL.water],
    [`${id}-story.jpg`, "story", body("story"), EL.water],
  ];
}

const LAYOUTS = {
  art: artPost,
  shot: shotPost,
  roster: rosterPost,
  bosses: bossesPost,
  champion: championPost,
  skins: skinsPost,
  report: reportPost,
};

/** The profile picture: the app icon's circle-safe (maskable) drawing. */
async function avatar(page) {
  const src = at("apps/client/public/icons/arena-maskable-512.png");
  const html = `<style>html,body{margin:0;background:#0d0d0f}img{width:1080px;height:1080px;display:block}</style><img src="file://${src}">`;
  await shoot(
    page,
    html,
    [1080, 1080],
    path.join(OUT, "profile-picture.png"),
    "png",
  );
}

/** Room kept between a champion and any label, px (LEAD, 23 Dec). */
const LABEL_GAP = 16;
/**
 * A champion's drawing, glow included, never meets a label: the page drawn
 * with the drawing alone on nothing, and every painted pixel (alpha over 8)
 * looked for inside each label's box (the eyebrow chip, the name plate with
 * its shadow, each tag, each move row), grown by LABEL_GAP. Throws naming what it meets.
 */
async function heroClearOfLabels(page, name) {
  if (!(await page.$(".hero"))) return;
  const boxes = await page.$$eval(".chip, .plate, .tag, li", (els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { what: el.className, x0: r.left, y0: r.top, x1: r.right, y1: r.bottom };
    }),
  );
  const hide = await page.addStyleTag({
    content: `body * { visibility: hidden !important; } .hero { visibility: visible !important; } html, body, .page { background: transparent !important; }`,
  });
  const shot = path.join(TMP, "hero.png");
  await page.screenshot({ path: shot, omitBackground: true });
  await hide.evaluate((el) => el.remove());
  const met = execFileSync("python3", ["-c", `
import json, sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]))[..., 3] > 8
g = ${LABEL_GAP}
out = []
for b in json.loads(sys.argv[2]):
    y0, y1 = max(0, int(b["y0"] - g)), int(b["y1"] + g)
    x0, x1 = max(0, int(b["x0"] - g)), int(b["x1"] + g)
    n = int(a[y0:y1, x0:x1].sum())
    if n: out.append(f'{b["what"]} ({n} px)')
print("; ".join(out))`, shot, JSON.stringify(boxes)], { encoding: "utf8" }).trim();
  if (met)
    throw new Error(`${name}: the champion meets a label (within ${LABEL_GAP} px): ${met}`);
}

/** Room between any two lines of a headline, px. */
const HEADLINE_GAP = 6;
/**
 * No two lines of a headline (h1, its accent included) touch: each word is
 * wrapped in a span, the words are grouped by the line they sit on, each
 * line is drawn alone on nothing, and the ink of every line grown by
 * HEADLINE_GAP must not meet the next line's (LEAD, 25 Dec: the Q's tail of
 * SAME SQUAD ran into NEW GLOW-UP; HANG OUT almost touched BETWEEN FIGHTS.).
 */
async function headlineClear(page, name) {
  if (!(await page.$("h1"))) return;
  // A string, so no bundler helper is needed in the page.
  const lines = await page.evaluate(`(() => {
    const h = document.querySelector("h1");
    const walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walk.nextNode()) nodes.push(walk.currentNode);
    for (const n of nodes) {
      const parts = n.textContent.split(/(\\s+)/);
      const frag = document.createDocumentFragment();
      for (const p of parts) {
        if (!p) continue;
        if (/^\\s+$/.test(p)) frag.append(p);
        else { const s = document.createElement("span"); s.className = "hl-word"; s.textContent = p; frag.append(s); }
      }
      n.replaceWith(frag);
    }
    const tops = [];
    for (const w of h.querySelectorAll(".hl-word")) {
      const t = Math.round(w.getBoundingClientRect().top);
      let i = tops.findIndex((x) => Math.abs(x - t) < 8);
      if (i < 0) { tops.push(t); i = tops.length - 1; }
      w.dataset.line = String(i);
    }
    return tops.length;
  })()`);
  if (lines < 2) return;
  const shots = [];
  for (let i = 0; i < lines; i++) {
    const tag = await page.addStyleTag({
      content: `body * { visibility: hidden !important; } html, body, .page { background: transparent !important; } h1 .hl-word[data-line="${i}"] { visibility: visible !important; text-shadow: none !important; }`,
    });
    const file = path.join(TMP, `line${i}.png`);
    await page.screenshot({ path: file, omitBackground: true });
    await tag.evaluate((el) => el.remove());
    shots.push(file);
  }
  const met = execFileSync("python3", ["-c", `
import sys
import numpy as np
from PIL import Image, ImageFilter
g = ${HEADLINE_GAP}
ink = [Image.open(f).getchannel("A").point(lambda v: 255 if v > 24 else 0) for f in sys.argv[1:]]
out = []
for i in range(len(ink) - 1):
    grown = np.asarray(ink[i].filter(ImageFilter.MaxFilter(2 * g + 1))) > 0
    n = int((grown & (np.asarray(ink[i + 1]) > 0)).sum())
    if n: out.append(f"lines {i + 1} and {i + 2} ({n} px)")
print("; ".join(out))`, ...shots], { encoding: "utf8" }).trim();
  if (met)
    throw new Error(`${name}: headline lines touch (within ${HEADLINE_GAP} px): ${met}`);
}

async function shoot(page, html, [w, h], file, type = "jpeg") {
  const sheet = path.join(TMP, "page.html");
  writeFileSync(sheet, `<!doctype html><meta charset="utf-8">${html}`);
  await page.setViewportSize({ width: w, height: h });
  await page.goto("file://" + sheet, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  // Every letter in the post's own fonts, none in a fallback (the
  // 20-heritage post drew Đ, ồ, ộ in another face, 8 Dec): the bake stops
  // here rather than write the picture (tests/visual/font-fallback.ts).
  await assertNoFontFallback(page, path.relative(ROOT, file));
  await heroClearOfLabels(page, path.relative(ROOT, file));
  await headlineClear(page, path.relative(ROOT, file));
  await page.screenshot({
    path: file,
    type,
    ...(type === "jpeg" && { quality: 92 }),
  });
}

const only = process.env.POSTS?.split(",").map(Number);
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
const page = await browser.newPage();
if (!only) await avatar(page);
// How to play (GUIDE=1 makes only it), once guide.spec.ts has run.
if (!only || process.env.GUIDE) {
  if (!existsSync(at(`${GUIDE}/controls.json`)))
    console.warn("skipped How to play: run guide.spec.ts first");
  else {
    for (const [file, size, body, el] of guideSlides("16-how-to-play")) {
      const [w, h] = SIZES[size];
      const html = `<style>${BASE} :root { --w: ${w}px; --h: ${h}px; }</style><div class="page" style="--el:${el}">${body}</div>`;
      await shoot(page, html, [w, h], path.join(OUT, file));
    }
    console.log("how to play: 8 slides, 1 story");
  }
}
// The iPhone beta (BETA=1 makes only it), once battles.spec.ts has run.
if (!only || process.env.BETA) {
  if (!existsSync(at(BETA_SHOT.file)))
    console.warn("skipped the iPhone beta: run battles.spec.ts first");
  else {
    for (const [file, size, body, el] of betaSlides("18-iphone-beta")) {
      const [w, h] = SIZES[size];
      const html = `<style>${BASE} :root { --w: ${w}px; --h: ${h}px; }</style><div class="page" style="--el:${el}">${body}</div>`;
      await shoot(page, html, [w, h], path.join(OUT, file));
    }
    console.log("iphone beta: 1 post, 1 story");
  }
}
// What's new (NEWS=1 makes only it), once update.spec.ts has run; Pets
// (PETS=1) and the heritage sets (HERITAGE=1, after heritage.spec.ts).
for (const [flag, make, name, needs] of [
  ["NEWS", () => newsSlides("17-whats-new"), "what's new", `${UPDATE}/cup.png`],
  ["PETS", () => petSlides("19-pets"), "pets", `${UPDATE}/plaza-pet-1.png`],
  [
    "HERITAGE",
    () => heritageSlides("20-heritage"),
    "heritage sets",
    `instagram-clips/heritage/${HERITAGE_SETS[4].skin}/${HERITAGE_SETS[4].frame}.jpg`,
  ],
]) {
  if (only && !process.env[flag]) continue;
  if (!existsSync(at(needs))) {
    console.warn(`skipped ${name}: ${needs} missing`);
    continue;
  }
  const slides = make();
  for (const [file, size, body, el] of slides) {
    const [w, h] = SIZES[size];
    const html = `<style>${BASE} :root { --w: ${w}px; --h: ${h}px; }</style><div class="page" style="--el:${el}">${body}</div>`;
    await shoot(page, html, [w, h], path.join(OUT, file));
  }
  console.log(`${name}: ${slides.length} pictures`);
}
for (const post of POSTS) {
  if (only && !only.includes(post.id)) continue;
  const needs = post.art?.file;
  if (needs && !existsSync(at(needs))) {
    console.warn(`skipped post ${post.id} (${post.name}): ${needs} missing`);
    continue;
  }
  const el = post.el ?? champ(post.champion).el;
  for (const [size, dims] of Object.entries(SIZES)) {
    const body = LAYOUTS[post.kind](post, size);
    const html = `<style>${BASE} :root { --w: ${dims[0]}px; --h: ${dims[1]}px; }</style><div class="page" style="--el:${el}">${body}</div>`;
    const file = path.join(
      OUT,
      `${String(post.id).padStart(2, "0")}-${post.name}-${size}.jpg`,
    );
    await shoot(page, html, dims, file);
  }
  console.log(`post ${post.id}: ${post.name}`);
}
await browser.close();
