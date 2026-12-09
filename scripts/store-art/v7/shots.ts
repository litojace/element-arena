/**
 * The App Store screenshots' v7 frame, the sticker squad (owner's pick,
 * 9 Dec; docs/app-store-screenshots.md): one layout for all nine shots.
 * The real screen in its device, a big cream headline with its gold
 * kicker, and two of the game's champions as die-cut stickers on a gold
 * floor, over rays in the shot's own colour. The side the words sit on
 * alternates from shot to shot.
 *
 * Positions are fractions of the canvas and sizes are in u (a hundredth
 * of its height), so one layout serves every iPhone size; the iPad (4:3)
 * puts the headline in one line across the top.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import type { SkinLook } from "../../../apps/client/src/creature-design";
import { petSvgById } from "../../../apps/client/src/pets/pet-art";
import { screen, token, type Ctx } from "../../app-store/compose";
import {
  EL,
  FONTS,
  GOLD,
  INK,
  PAPER,
  fig,
  mix,
  px,
  rays,
  star,
  type Fig,
} from "./kit";

type Sticker =
  CharacterId | { id: CharacterId; look: SkinLook } | { pet: string };
export type ShotV7 = {
  /** The scene that captures the real screen (scripts/app-store/scenes.ts). */
  scene: string;
  /** The headline in one line (iPad) and broken in two (iPhone). */
  line: string;
  stack: string;
  kicker: string;
  /** The colour the game already gives this mode or element: a token. */
  color: string;
  /** The two stickers: the big one, then the small one by the screen. */
  cast: [Sticker, Sticker];
};
/**
 * In upload order; the first is the hook. Every number is checked against
 * main (9 Dec): PARTY_SIZE 4 (apps/server/src/party.ts), RULES.roundsToWin
 * 3 (best of five), 18 FIGHTER_IDS in 9 elements, 70 SPIRE_FLOORS, 486
 * skins in SKIN_ART, and the three pet kinds' names.
 */
export const SHOTS_V7: ShotV7[] = [
  {
    scene: "raid",
    line: "Squad up. Boss down.",
    stack: "Squad up.\nBoss down.",
    kicker: "Co-op raids · 1–4 players",
    color: "mode-raids",
    cast: ["wombolder", "tidefin"],
  },
  {
    scene: "duel",
    line: "1v1 me, bestie",
    stack: "1v1 me,\nbestie",
    kicker: "Real-time duels · best of five",
    color: "mode-duel",
    cast: ["cindrake", "glacelle"],
  },
  {
    scene: "roster",
    line: "18 fighters. 9 elements.",
    stack: "18 fighters.\n9 elements.",
    kicker: "Find your main",
    color: "el-psychic",
    cast: ["voltkit", "astrabun"],
  },
  {
    scene: "teams",
    line: "Bring your duo",
    stack: "Bring\nyour duo",
    kicker: "2v2 team battles",
    color: "mode-teams",
    cast: ["halcyra", "pangrove"],
  },
  {
    scene: "ffa",
    line: "Everyone vs. everyone",
    stack: "Everyone vs.\neveryone",
    kicker: "Free-for-all · last one standing",
    color: "mode-ffa",
    cast: ["coilemur", "shadopus"],
  },
  {
    scene: "spire",
    line: "Climb 70 floors",
    stack: "Climb\n70 floors",
    kicker: "The Spire · up to 4 players",
    color: "mode-spire",
    cast: ["sunbara", "duskveil"],
  },
  {
    scene: "plaza",
    line: "The Plaza is the vibe",
    stack: "The Plaza\nis the vibe",
    kicker: "Hang out · play · make friends",
    color: "el-nature",
    cast: ["mossloth", "lumoth"],
  },
  {
    scene: "shop",
    line: "Fits for days",
    stack: "Fits\nfor days",
    kicker: "Hundreds of skins",
    color: "el-fire",
    cast: [
      { id: "pyranda", look: { skin: "pyranda-harvest-moon", stage: 3 } },
      { id: "pyranda", look: { skin: "pyranda-nova-vanguard", stage: 3 } },
    ],
  },
  {
    scene: "pets",
    line: "Pets that tag along",
    stack: "Pets that\ntag along",
    kicker: "Sproutling · Quillpup · Shellkin",
    color: "el-aura",
    cast: [{ pet: "pet-sproutling-grove" }, { pet: "pet-quillpup-classic" }],
  },
];

let scope = 0;
/** A pet as a sticker: the same cream die-cut edge as the champions'. */
function petSticker(
  skin: string,
  o: { x: number; y: number; h: number; rot: number; z: number },
) {
  const svg = petSvgById(skin, { scope: `v7p${++scope}`, fx: true });
  const ring = (w: number, colour: string) =>
    [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [0.7, 0.7],
      [-0.7, 0.7],
      [0.7, -0.7],
      [-0.7, -0.7],
    ]
      .map(([a, b]) => `drop-shadow(${px(a * w)} ${px(b * w)} 0 ${colour})`)
      .join(" ");
  const h = o.h;
  return `<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}" style="position:absolute;left:${px(o.x - h / 2)};top:${px(o.y - h)};width:${px(h)};height:${px(h)};transform:rotate(${o.rot}deg);filter:${ring(h * 0.012, INK)} ${ring(h * 0.022, PAPER)} ${ring(h * 0.006, INK)} drop-shadow(${px(h * 0.02)} ${px(h * 0.028)} 0 ${INK}66);z-index:${o.z}">`;
}

/** One shot's layout over its background. */
export function shotV7(c: Ctx) {
  const s = SHOTS_V7[c.index];
  const W = c.width;
  const H = c.height;
  const u = c.u;
  const col = token(s.color);
  // The side the words sit on alternates down the row (iPhone).
  const flip = !c.ipad && c.index % 2 === 1;
  const X = (x: number) => (flip ? 1 - x : x);
  const sw = c.ipad ? 0.6 : 0.585;
  const sx = c.ipad ? 0.2 : flip ? 0.03 : 1 - 0.03 - sw;
  const sy = c.ipad ? 0.285 : 0.21;
  const cx = (sx + sw / 2) * W;
  const cy = (sy + sw / 2) * H;
  // A few of the game's sparkles, low on the words' side: never on a word.
  const confetti = c.ipad
    ? ""
    : Array.from({ length: 8 }, (_, k) =>
        k % 3 === 2
          ? ""
          : star(
              X(0.03 + 0.036 * k) * W,
              H * (0.6 + 0.09 * ((k * 7) % 3)),
              u * (2.2 + (k % 3) * 1.3),
              [GOLD, PAPER, EL("fire"), EL("nature")][k % 4],
              k % 2 ? "star" : "spark",
              k * 31,
            ),
      ).join("");
  const size = (c.ipad ? 9.5 : 15.5) * u;
  const rot = c.ipad ? 0 : flip ? 2 : -2;
  const words = c.ipad
    ? `left:${px(W / 2)};transform:translateX(-50%)`
    : flip
      ? `right:${px(0.035 * W)};transform:rotate(${rot}deg);transform-origin:right top`
      : `left:${px(0.035 * W)};transform:rotate(${rot}deg);transform-origin:left top`;
  const align = c.ipad ? "center" : flip ? "right" : "left";
  const ksize = (c.ipad ? 3.3 : 4.4) * u;
  const sticker = (
    who: Sticker,
    x: number,
    y: number,
    h: number,
    o: Partial<Fig>,
  ) =>
    typeof who === "object" && "pet" in who
      ? petSticker(who.pet, {
          x: x * W,
          y: y * H,
          h: h * u * 0.8,
          rot: o.rot ?? 0,
          z: o.z ?? 8,
        })
      : fig(typeof who === "string" ? who : who.id, {
          x: x * W,
          y: y * H,
          h: h * u,
          edge: "sticker",
          ...(typeof who === "string" ? {} : { look: who.look }),
          ...o,
        });
  return [
    `<div style="position:absolute;inset:0;z-index:0;background:radial-gradient(circle at ${px(cx)} ${px(cy)}, ${mix(col, 60, PAPER)} 0, ${col} 38%, ${mix(col, 62, INK)} 100%)"></div>`,
    `<svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:1;overflow:visible">${rays(W, H, cx, cy, 20, "#fff", 0.18)}<path d="M0 ${H * 0.86} Q${W / 2} ${H * (c.ipad ? 0.8 : 0.74)} ${W} ${H * 0.86} L${W} ${H} L0 ${H}Z" fill="${GOLD}" stroke="${INK}" stroke-width="${u * 0.9}"/>${confetti}</svg>`,
    screen(c, {
      x: sx,
      y: sy,
      w: sw,
      tilt: c.ipad ? 0 : flip ? -2 : 2,
      z: 4,
    }),
    // The headline (cream Anton, an ink edge) and its kicker (ink on gold).
    `<div style="position:absolute;top:${px((c.ipad ? 0.04 : 0.055) * H)};${words};display:flex;flex-direction:column;align-items:${align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center"};gap:${px((c.ipad ? 1.6 : 2.6) * u)};z-index:12"><h1 style="margin:0;white-space:pre;text-align:${align};font:400 ${px(size)}/1.06 Anton, sans-serif;text-transform:uppercase;letter-spacing:.012em;color:${PAPER};-webkit-text-stroke:${px(size * 0.085)} ${INK};paint-order:stroke fill;text-shadow:${px(size * 0.06)} ${px(size * 0.07)} 0 ${INK}">${c.ipad ? s.line : s.stack}</h1><div style="font:400 ${px(ksize)}/1 Anton, sans-serif;text-transform:uppercase;letter-spacing:.06em;color:${INK};background:${GOLD};padding:${px(ksize * 0.34)} ${px(ksize * 0.6)} ${px(ksize * 0.26)};border:${px(0.45 * u)} solid ${INK};box-shadow:${px(0.6 * u)} ${px(0.7 * u)} 0 ${INK};white-space:nowrap">${s.kicker}</div></div>`,
    ...(c.ipad
      ? [
          sticker(s.cast[0], 0.1, 0.99, 30, { rot: -5, z: 8, mood: "happy" }),
          sticker(s.cast[1], 0.9, 0.99, 27, { rot: 5, z: 8, mood: "focus" }),
        ]
      : [
          sticker(s.cast[0], X(0.13), 1.0, 44, {
            rot: flip ? 5 : -5,
            z: 8,
            mood: "happy",
          }),
          sticker(s.cast[1], X(0.3), 0.995, 33, {
            rot: flip ? -6 : 6,
            z: 9,
            mood: "focus",
          }),
        ]),
  ].join("");
}

/** One upload. */
export function pageV7(c: Ctx) {
  return `<!doctype html><meta charset="utf-8"><style>${FONTS}
    html, body { margin: 0; width: ${c.width}px; height: ${c.height}px; overflow: hidden; background: ${INK}; }
    body { position: relative; }
    img { display: block; }
  </style>${shotV7(c)}`;
}
