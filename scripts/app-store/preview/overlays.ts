/**
 * The previews' words and end card (README.md here, "The script"), drawn
 * as pictures the edit lays over the footage (edit.py), in Poster's look:
 * Anton capitals in ink on a cream plate, the plate's left edge in the
 * colour the game gives that mode (--mode-*: one thing, one colour), and
 * the TUSSLETAILS wordmark (scripts/app-store/wordmark.svg).
 */
import { readFileSync } from "node:fs";
import { FONT_FACES } from "../fonts";
import { token } from "../tokens";

const INK = token("ink");
const PAPER = token("paper");
const WORDMARK = readFileSync("scripts/app-store/wordmark.svg", "utf8");

export type Caption = {
  /** File name (no extension). */
  name: string;
  text: string;
  /** Mode colour tokens for the plate's edge, left to right. */
  edge: string[];
  /**
   * Where the plate sits on a device whose usual spot (low on the left)
   * covers game text: its left edge and top, as shares of the frame.
   */
  at?: Partial<Record<"iphone" | "ipad", { left: number; top: number }>>;
};

/** Every line on the footage, in the order the preview shows them. */
export const CAPTIONS: Caption[] = [
  { name: "hook", text: "Cute creatures. Zero chill.", edge: ["mode-ffa"] },
  { name: "duel", text: "Wait for the ult.", edge: ["mode-duel"] },
  {
    name: "modes",
    text: "Duo up or free-for-all",
    edge: ["mode-teams", "mode-ffa"],
  },
  { name: "raid", text: "Raid bosses with friends", edge: ["mode-raids"] },
  {
    name: "spire",
    text: "Climb the Spire. Chill in the Plaza.",
    edge: ["mode-spire"],
  },
  // On the iPad the Wardrobe writes the skin's name big at the stage's
  // foot, where the plate would sit, its menu runs down the left and its
  // Entrance and Victory buttons sit high on the stage: the plate goes in
  // the stage's empty band between the champion's ring and that name.
  {
    name: "fits",
    text: "Fits for days",
    edge: ["r-legendary"],
    at: { ipad: { left: 0.155, top: 0.635 } },
  },
];

/** The end card's words. */
export const END = {
  line: "Free to play",
  small: "In-App Purchases",
};

type Size = {
  device: "iphone" | "ipad";
  width: number;
  height: number;
  inset: number;
};
const px = (v: number) => `${Math.round(v)}px`;

function shell(s: Size, body: string, background = "transparent") {
  return `<!doctype html><meta charset="utf-8"><style>
    ${FONT_FACES}
    html, body { margin: 0; width: ${s.width}px; height: ${s.height}px; overflow: hidden; background: ${background}; }
    body { position: relative; }
  </style>${body}`;
}

/** A caption on its plate, low on the left clear of the safe area, or where `at` puts it. */
export function captionPage(s: Size, c: Caption) {
  const u = s.height / 100;
  // The iPad's screen is taller for its width: a little smaller words.
  const size = (s.width / s.height > 1.6 ? 7.4 : 5.6) * u;
  const edge = c.edge.map((t) => token(t));
  const place = c.at?.[s.device];
  const stripe =
    edge.length === 1
      ? edge[0]
      : `linear-gradient(180deg, ${edge[0]} 0 50%, ${edge[1]} 50% 100%)`;
  return shell(
    s,
    `<div id="cap" style="position:absolute;${place ? `left:${px(place.left * s.width)};top:${px(place.top * s.height)}` : `left:${px(s.inset + 3.2 * u)};bottom:${px(9 * u)}`};transform:rotate(-2deg);transform-origin:left bottom;display:flex;align-items:stretch;border:${px(0.55 * u)} solid ${INK};border-radius:${px(1.2 * u)};box-shadow:${px(0.8 * u)} ${px(0.9 * u)} 0 ${INK};overflow:hidden;background:${PAPER}">
      <div style="width:${px(1.6 * u)};background:${stripe};border-right:${px(0.45 * u)} solid ${INK}"></div>
      <div style="font:400 ${px(size)}/1.18 Anton, sans-serif;text-transform:uppercase;letter-spacing:.02em;color:${INK};padding:${px(0.32 * size)} ${px(0.5 * size)} ${px(0.26 * size)};white-space:nowrap">${c.text}</div>
    </div>`,
  );
}

/**
 * The wordmark for the opening, small in the top-left corner, clear of
 * the score bar: the fight is the opening, the name rides on it.
 */
export function wordmarkPage(s: Size) {
  const u = s.height / 100;
  const h = (s.width / s.height > 1.6 ? 24 : 17) * u;
  return shell(
    s,
    `<div id="mark" style="position:absolute;left:${px(s.inset + 2.4 * u)};top:${px(2.6 * u)};height:${px(h)};width:${px((h * 640) / 380)};filter:drop-shadow(${px(0.5 * u)} ${px(0.6 * u)} 0 ${INK}99)">${WORDMARK.replace("<svg ", '<svg width="100%" height="100%" ')}</div>`,
  );
}

/**
 * The end card: the wordmark on rays in Pyranda's element (the fire fox
 * leads the whole preview), FREE TO PLAY on a cream plate and the
 * In-App Purchases line under it, bare cream words.
 */
export function endCardPage(s: Size) {
  const u = s.height / 100;
  const wide = s.width / s.height > 1.6;
  const fire = token("el-fire");
  const rays = Array.from(
    { length: 16 },
    (_, i) =>
      `${i % 2 ? "transparent" : `${PAPER}1f`} ${(i * 360) / 16}deg ${((i + 1) * 360) / 16}deg`,
  ).join(", ");
  const h = (wide ? 44 : 34) * u;
  const size = (wide ? 8.4 : 6.4) * u;
  return shell(
    s,
    `<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 42%, color-mix(in srgb, ${fire} 62%, ${INK}) 0, color-mix(in srgb, ${fire} 30%, ${INK}) 80%)"></div>
     <div style="position:absolute;inset:0;background:conic-gradient(from 0deg at 50% 42%, ${rays})"></div>
     <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${px(3 * u)}">
       <div id="mark" style="height:${px(h)};width:${px((h * 640) / 380)};filter:drop-shadow(${px(0.8 * u)} ${px(1 * u)} 0 ${INK}99)">${WORDMARK.replace("<svg ", '<svg width="100%" height="100%" ')}</div>
       <div id="free" style="font:400 ${px(size)}/1.18 Anton, sans-serif;text-transform:uppercase;letter-spacing:.03em;color:${INK};background:${PAPER};padding:${px(0.28 * size)} ${px(0.6 * size)} ${px(0.22 * size)};border:${px(0.55 * u)} solid ${INK};border-radius:${px(1.2 * u)};box-shadow:${px(0.8 * u)} ${px(0.9 * u)} 0 ${INK};transform:rotate(-2deg)">${END.line}</div>
       <div id="iap" style="font:600 ${px((wide ? 3.6 : 2.8) * u)}/1.3 Archivo, sans-serif;color:${PAPER};letter-spacing:.02em;text-shadow:0 ${px(0.3 * u)} ${px(0.6 * u)} ${INK}cc">${END.small}</div>
     </div>`,
  );
}
