/**
 * v7 key art for the App Store header (21:9) and search results (3:2):
 * the sticker squad (owner's pick, 9 Dec). All 18 champions as die-cut
 * stickers on one bright field, Voltkit in the middle on a burst. Every
 * champion is the game's own art (creatureSvg), every colour a token, and
 * no champion is cut by the canvas: one that would be is left out of that
 * placement.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import {
  EL,
  GOLD,
  INK,
  PAPER,
  fig,
  guide,
  mix,
  px,
  rays,
  star,
  type Fig,
  type Format,
} from "./kit";

const svgLayer = (W: number, H: number, z: number, body: string) =>
  `<svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:${z};overflow:visible">${body}</svg>`;

/** [id, x from the centre, feet y from the safe area's top, height] in safe heights; mood; tilt. */
type Slot = [CharacterId, number, number, number, Fig["mood"], number];
const SQUAD: Slot[] = [
  // Back row: heads over the shoulders in front.
  ["lumoth", -1.04, 0.56, 0.62, "happy", -6],
  ["auralynx", 1.04, 0.56, 0.62, "focus", 6],
  ["terradon", -1.5, 0.6, 0.6, "happy", -4],
  ["sunbara", 1.5, 0.6, 0.6, "happy", 4],
  ["mossloth", -2.08, 0.64, 0.62, "happy", -5],
  ["halcyra", 2.08, 0.64, 0.62, "happy", 5],
  // Middle row, peeking past the hero.
  ["tidefin", -0.56, 0.34, 0.56, "happy", -7],
  ["mystowl", 0.56, 0.34, 0.56, "focus", 7],
  ["pangrove", -1.74, 0.98, 0.8, "focus", -5],
  ["shadopus", 1.74, 0.98, 0.8, "happy", 5],
  ["glacelle", -2.56, 0.6, 0.58, "happy", -4],
  // Front row, closer and bigger to the sides.
  ["cindrake", -0.74, 1.1, 0.84, "focus", -4],
  ["astrabun", 0.74, 1.1, 0.84, "focus", 4],
  ["pyranda", -1.25, 1.44, 1.0, "happy", -6],
  ["duskveil", 1.25, 1.44, 1.0, "happy", 6],
  ["wombolder", -2.26, 1.48, 1.06, "happy", -4],
  ["coilemur", 2.26, 1.48, 1.06, "happy", 4],
];

function squad(f: Format) {
  const W = f.width;
  const H = f.height;
  const s = f.safe;
  const S = s.h;
  const cx = s.x + s.w / 2;
  const header = f.name === "header";
  // The header's safe area is short: the crowd runs a touch bigger there,
  // faces still inside it.
  const k = 1;
  const floor = s.y + S * (header ? 0.86 : 0.8);
  const sky = EL("aura");
  const deep = EL("water");
  const parts: string[] = [];
  parts.push(`<div style="position:absolute;inset:0;z-index:0;background:
      radial-gradient(circle at ${px(cx)} ${px(s.y + S * 0.45)}, ${mix(sky, 55, PAPER)} 0, ${sky} ${px(S * 0.9)}, ${deep} ${px(S * 2.1)}, ${mix(deep, 62, INK)} ${px(S * 3.6)})"></div>`);
  parts.push(
    svgLayer(
      W,
      H,
      1,
      rays(W, H, cx, s.y + S * 0.45, 22, "#fff", 0.2) +
        // Halftone, heavier to the edges.
        `<defs><pattern id="dots" width="${S * 0.05}" height="${S * 0.05}" patternUnits="userSpaceOnUse"><circle cx="${S * 0.025}" cy="${S * 0.025}" r="${S * 0.011}" fill="${INK}"/></pattern>
         <radialGradient id="edge" cx="${cx / W}" cy="${(s.y + S * 0.45) / H}" r=".75"><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".5"/></radialGradient>
         <mask id="m"><rect width="${W}" height="${H}" fill="url(#edge)"/></mask></defs>
         <rect width="${W}" height="${H}" fill="url(#dots)" mask="url(#m)" opacity=".5"/>`,
    ),
  );
  // The stage: a gold floor with an ink lip, curving away.
  parts.push(
    svgLayer(
      W,
      H,
      2,
      `<defs><linearGradient id="stage" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GOLD}"/><stop offset="1" stop-color="${mix(GOLD, 55, EL("fire"))}"/></linearGradient></defs>
       <path d="M${-W * 0.1} ${floor + S * 0.34} Q${cx} ${floor - S * 0.2} ${W * 1.1} ${floor + S * 0.34} L${W * 1.1} ${H + 50} L${-W * 0.1} ${H + 50}Z" fill="url(#stage)" stroke="${INK}" stroke-width="${S * 0.022}"/>
       <path d="M${-W * 0.1} ${floor + S * 0.46} Q${cx} ${floor - S * 0.08} ${W * 1.1} ${floor + S * 0.46}" fill="none" stroke="${PAPER}" stroke-opacity=".75" stroke-width="${S * 0.014}" stroke-dasharray="${S * 0.09} ${S * 0.06}"/>
       ${Array.from({ length: 13 }, (_, i) => {
         const x = cx + (i - 6) * S * 0.62;
         return `<line x1="${cx + (i - 6) * S * 0.2}" y1="${floor - S * 0.05}" x2="${x + (i - 6) * S * 0.5}" y2="${H}" stroke="${INK}" stroke-opacity=".08" stroke-width="${S * 0.012}"/>`;
       }).join("")}`,
    ),
  );
  // Confetti behind the crowd: the game's sparkles and stars, in tokens.
  const confetti: string[] = [];
  const palette = [GOLD, PAPER, EL("fire"), EL("psychic"), EL("nature")];
  for (let i = 0; i < 26; i++) {
    const a = i * 2.399963; // the golden angle: an even scatter, the same each run
    const r = S * (1.1 + 0.085 * i);
    const x = cx + Math.cos(a) * r * 1.35;
    const y = s.y + S * 0.3 + Math.sin(a) * r * 0.55;
    const sr = S * (0.05 + 0.035 * (i % 3));
    if (y > floor - S * 0.1 || x < sr * 1.4 || x > W - sr * 1.4 || y < sr * 1.4)
      continue;
    confetti.push(
      star(
        x,
        y,
        sr,
        palette[i % palette.length],
        i % 2 ? "star" : "spark",
        i * 23,
      ),
    );
  }
  parts.push(svgLayer(W, H, 3, confetti.join("")));
  // The crowd.
  const shadows: string[] = [];
  SQUAD.forEach(([id, x, y, h, mood, rot]) => {
    // Whole or not at all: its sticker's edge stays inside the canvas.
    if ((Math.abs(x) + h * 0.56) * S > W / 2) return;
    const X = cx + x * S * k;
    const Y = s.y + (y * S - S) * k + S;
    const z = (y < 0.4 ? 26 : 10) + Math.round(y * 20);
    shadows.push(
      `<ellipse cx="${X}" cy="${Y - h * S * k * 0.02}" rx="${h * S * k * 0.3}" ry="${h * S * k * 0.06}" fill="${INK}" fill-opacity=".28"/>`,
    );
    parts.push(
      fig(id, {
        x: X,
        y: Y,
        h: h * S * k,
        mood,
        rot,
        edge: "sticker",
        z,
      }),
    );
  });
  parts.push(svgLayer(W, H, 9, shadows.join("")));
  // The hero: Voltkit mid-jump, arms up, on a gold burst.
  const hy = s.y + S + (0.98 * S - S) * k;
  const hh = S * 0.98 * k;
  const burstPts = (r: number, n: number) =>
    Array.from({ length: n * 2 }, (_, i) => {
      const a = (Math.PI * i) / n;
      const rr = i % 2 ? r * 0.7 : r;
      return `${(cx + rr * Math.cos(a)).toFixed(0)},${(hy - hh * 0.52 + rr * Math.sin(a)).toFixed(0)}`;
    }).join(" ");
  parts.push(
    svgLayer(
      W,
      H,
      20,
      `<polygon points="${burstPts(hh * 0.66, 18)}" fill="${GOLD}" stroke="${INK}" stroke-width="${S * 0.02}" stroke-linejoin="round"/><polygon points="${burstPts(hh * 0.45, 14)}" fill="${mix(EL("water"), 50, INK)}" stroke="${INK}" stroke-width="${S * 0.012}" stroke-linejoin="round"/>`,
    ),
    fig("voltkit", {
      x: cx,
      y: hy - hh * 0.1,
      h: hh,
      mood: "happy",
      pose: { armL: 60, armR: -60, legL: 14, legR: -14 },
      edge: "sticker",
      z: 40,
    }),
  );
  return parts.join("");
}

/** The key art for one placement; guides draws Apple's art safe area on it. */
export const keyArtV7 = (f: Format, guides = false) =>
  squad(f) + (guides ? guide(f.safe) : "");
