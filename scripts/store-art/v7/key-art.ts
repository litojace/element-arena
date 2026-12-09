/**
 * v7 key art for the App Store header (21:9) and search results (3:2):
 * three style directions for the owner to choose from. Every champion is
 * the game's own art (creatureSvg), every colour a token.
 *
 *   A  SQUAD   all 18 as a die-cut sticker crowd on one bright field
 *   B  PANELS  nine slanted panels, one champion for each element
 *   C  RAID    Lumiwick's raid painting, the squad lit by its fire
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import {
  EL,
  GOLD,
  INK,
  PAPER,
  el,
  fig,
  guide,
  mix,
  px,
  rays,
  star,
  webp,
  type Fig,
  type Format,
} from "./kit";

const svgLayer = (W: number, H: number, z: number, body: string) =>
  `<svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:${z};overflow:visible">${body}</svg>`;

/* ---------- A: the sticker squad ---------- */

/** [id, x from the centre, feet y from the safe area's top, height] in safe heights; mood; tilt. */
type Slot = [CharacterId, number, number, number, Fig["mood"], number];
const SQUAD: Slot[] = [
  // Back row: heads over the shoulders in front.
  ["lumoth", -1.04, 0.56, 0.62, "happy", -6],
  ["auralynx", 1.04, 0.56, 0.62, "focus", 6],
  ["terradon", -1.62, 0.6, 0.6, "happy", -4],
  ["sunbara", 1.62, 0.6, 0.6, "happy", 4],
  ["mossloth", -2.22, 0.64, 0.62, "happy", -5],
  ["halcyra", 2.22, 0.64, 0.62, "happy", 5],
  // Middle row, peeking past the hero.
  ["tidefin", -0.56, 0.34, 0.56, "happy", -7],
  ["mystowl", 0.56, 0.34, 0.56, "focus", 7],
  ["pangrove", -1.74, 0.98, 0.8, "focus", -5],
  ["shadopus", 1.74, 0.98, 0.8, "happy", 5],
  ["glacelle", -2.74, 1.0, 0.8, "happy", -4],
  // Front row, closer and bigger to the sides.
  ["cindrake", -0.74, 1.1, 0.84, "focus", -4],
  ["astrabun", 0.74, 1.1, 0.84, "focus", 4],
  ["pyranda", -1.3, 1.46, 1.06, "happy", -6],
  ["duskveil", 1.3, 1.46, 1.06, "happy", 6],
  ["wombolder", -2.3, 1.48, 1.1, "happy", -4],
  ["coilemur", 2.3, 1.48, 1.1, "happy", 4],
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
    if (y > floor - S * 0.1) continue;
    confetti.push(
      star(
        x,
        y,
        S * (0.05 + 0.035 * (i % 3)),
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
      `<polygon points="${burstPts(hh * 0.66, 18)}" fill="${GOLD}" stroke="${INK}" stroke-width="${S * 0.02}" stroke-linejoin="round"/><polygon points="${burstPts(hh * 0.45, 14)}" fill="${PAPER}" stroke="${INK}" stroke-width="${S * 0.012}" stroke-linejoin="round"/>`,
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

/* ---------- B: nine element panels ---------- */

/** One champion for each element, left to right; the middle is the hero. */
const PANELS: [CharacterId, Fig["mood"]][] = [
  ["duskveil", "happy"],
  ["pangrove", "focus"],
  ["tidefin", "happy"],
  ["cindrake", "focus"],
  ["voltkit", "happy"],
  ["mystowl", "focus"],
  ["lumoth", "happy"],
  ["wombolder", "focus"],
  ["auralynx", "happy"],
];

function panels(f: Format) {
  const W = f.width;
  const H = f.height;
  const s = f.safe;
  const S = s.h;
  const cx = s.x + s.w / 2;
  const header = f.name === "header";
  // How many sit inside the safe area: three on the header, five on search.
  const inside = header ? 3 : 5;
  const pw = s.w / inside; // a panel's width inside the safe area
  const slant = H * 0.2; // how far a divider leans, top to bottom
  // Panel k's left edge at mid height; outer panels share what is left.
  const n = PANELS.length;
  const mid = (n - 1) / 2;
  const outer = (n - inside) / 2;
  const ow = (s.x + slant * 0.5 + pw * 0.2) / outer;
  const edgeAt = (k: number) => {
    // k = 0..n: the dividers.
    const fromMid = k - n / 2;
    const half = inside / 2;
    if (Math.abs(fromMid) <= half) return cx + fromMid * pw;
    const beyond = Math.abs(fromMid) - half;
    return cx + Math.sign(fromMid) * (half * pw + beyond * ow);
  };
  const parts: string[] = [];
  const dividers: string[] = [];
  PANELS.forEach(([id, mood], k) => {
    const x0 = edgeAt(k);
    const x1 = edgeAt(k + 1);
    const c = el(id);
    const top = (x: number) => x + slant / 2;
    const bot = (x: number) => x - slant / 2;
    const poly = `${top(x0)},0 ${top(x1)},0 ${bot(x1)},${H} ${bot(x0)},${H}`;
    const centre = (x0 + x1) / 2;
    const hero = k === mid;
    const isIn = Math.abs(k - mid) <= (inside - 1) / 2;
    const w = x1 - x0;
    // The header has room for three across its safe area; search zigzags
    // nine up and down its taller canvas so every face shows.
    const h = header
      ? hero
        ? S * 1.22
        : isIn
          ? S * 1.08
          : S * 1.0
      : hero
        ? S * 1.0
        : S * 0.86;
    const feet = header
      ? s.y + S * (hero ? 1.2 : 1.14) + (k % 2 ? S * 0.05 : -S * 0.03)
      : s.y + S * (hero ? 1.02 : k % 2 ? 0.74 : 1.36);
    const id2 = `p${k}`;
    parts.push(
      svgLayer(
        W,
        H,
        1,
        `<defs>
          <linearGradient id="${id2}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(c, 78, PAPER)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, 50, INK)}"/></linearGradient>
          <pattern id="${id2}d" width="${S * 0.06}" height="${S * 0.06}" patternUnits="userSpaceOnUse" patternTransform="rotate(${k % 2 ? 20 : -20})"><circle cx="${S * 0.03}" cy="${S * 0.03}" r="${S * 0.013}" fill="${INK}"/></pattern>
          <linearGradient id="${id2}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#fff" stop-opacity=".0"/><stop offset="1" stop-color="#fff" stop-opacity=".7"/></linearGradient>
          <mask id="${id2}m"><rect width="${W}" height="${H}" fill="url(#${id2}f)"/></mask>
          <clipPath id="${id2}c"><polygon points="${poly}"/></clipPath>
        </defs>
        <polygon points="${poly}" fill="url(#${id2}g)"/>
        <g clip-path="url(#${id2}c)">
          <rect width="${W}" height="${H}" fill="url(#${id2}d)" mask="url(#${id2}m)" opacity=".22"/>
          ${rays(W, H, centre, feet - h * 0.62, 14, "#fff", 0.16)}
          <circle cx="${centre}" cy="${feet - h * 0.62}" r="${w * 0.52}" fill="#fff" fill-opacity=".22"/>
        </g>`,
      ),
    );
    if (k > 0) {
      const d = `M${top(x0)} ${-20} L${bot(x0)} ${H + 20}`;
      dividers.push(
        `<path d="${d}" stroke="${INK}" stroke-width="${S * 0.05}"/><path d="${d}" stroke="${PAPER}" stroke-width="${S * 0.012}"/>`,
      );
    }
    parts.push(
      fig(id, {
        x: centre - (feet - H / 2) * (slant / H) * 0.0,
        y: feet,
        h,
        mood,
        rot: k < mid ? -5 : k > mid ? 5 : 0,
        edge: "ink",
        weight: 0.012,
        z: hero ? 12 : header ? 6 + (isIn ? 2 : 0) + (k % 2) : k % 2 ? 6 : 9,
        ...(hero ? { pose: { armL: 60, armR: -60 } } : {}),
      }),
    );
  });
  parts.push(svgLayer(W, H, 4, dividers.join("")));
  // A dark fall-off top and bottom, where the store lays its own words.
  parts.push(
    `<div style="position:absolute;inset:0;z-index:20;background:linear-gradient(180deg, ${INK}8c 0, transparent ${px(s.y * 0.75)}, transparent ${px(s.y + S * 1.05)}, ${INK}a6 100%)"></div>`,
  );
  return parts.join("");
}

/* ---------- C: the raid, painted ---------- */

function raid(f: Format) {
  const W = f.width;
  const H = f.height;
  const s = f.safe;
  const S = s.h;
  const cx = s.x + s.w / 2;
  const header = f.name === "header";
  const fire = EL("fire");
  const parts: string[] = [];
  // Lumiwick's own raid painting, filling the canvas with the boss's face
  // in the safe area's middle.
  // The boss's face is at about (0.445, 0.3) of the painting; the picture
  // is as big as it must be to cover the canvas with the face in place.
  const fy = s.y + S * (header ? 0.42 : 0.4);
  const ih =
    Math.max(
      fy / 0.3,
      (H - fy) / 0.7,
      cx / 0.445 / 1.5,
      (W - cx) / 0.555 / 1.5,
    ) * 1.01;
  const iw = ih * 1.5;
  parts.push(
    `<img src="${webp("raid-splash/emberwing")}" style="position:absolute;left:${px(cx - iw * 0.445)};top:${px(fy - ih * 0.3)};width:${px(iw)};height:${px(ih)};z-index:0">`,
    // Graded: night at the edges, the fire's light kept in the middle.
    `<div style="position:absolute;inset:0;z-index:1;background:radial-gradient(ellipse ${px(S * 2.1)} ${px(S * 1.4)} at ${px(cx)} ${px(s.y + S * 0.45)}, transparent 0, transparent 50%, ${INK}99 100%), linear-gradient(180deg, ${INK}59 0, transparent 22%, transparent 72%, ${INK}b3 100%)"></div>`,
  );
  // The squad looking up at it, lit by its fire: two in profile, faces
  // showing, and two closer to us with their backs turned.
  type Hero = [
    CharacterId,
    "left" | "up",
    boolean,
    number,
    number,
    number,
    number,
  ];
  const squad: Hero[] = header
    ? [
        ["wombolder", "left", true, -1.2, 1.36, 1.0, -8],
        ["tidefin", "up", false, -2.05, 1.62, 1.25, -5],
        ["mystowl", "left", false, 1.2, 1.36, 0.96, 8],
        ["lumoth", "up", false, 2.05, 1.62, 1.25, 5],
      ]
    : [
        ["wombolder", "left", true, -0.98, 1.42, 0.86, -8],
        ["tidefin", "up", false, -1.42, 1.72, 1.1, -5],
        ["mystowl", "left", false, 0.98, 1.42, 0.84, 8],
        ["lumoth", "up", false, 1.42, 1.72, 1.1, 5],
      ];
  for (const [id, dir, flip, x, y, h, rot] of squad)
    parts.push(
      fig(id, {
        x: cx + x * S,
        y: s.y + y * S,
        h: h * S,
        dir,
        flip,
        mood: "focus",
        rot,
        ...(dir === "left" ? { pose: { head: -12 } } : {}),
        edge: "rim",
        light: fire,
        z: dir === "up" ? 8 : 6,
      }),
    );
  // Embers drifting up, in the fire's colours.
  const embers = Array.from({ length: 40 }, (_, i) => {
    const a = i * 2.399963;
    const x = cx + Math.cos(a) * S * (0.4 + 0.07 * i);
    const y = s.y + S * 0.6 + Math.sin(a * 1.7) * S * 0.9;
    const r = S * (0.006 + 0.004 * (i % 4));
    // None over the boss: a dot on its face reads as a spot.
    if (Math.hypot((x - cx) / 1.1, y - (s.y + S * 0.45)) < S * 0.85) return "";
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${i % 3 ? GOLD : fire}" opacity="${0.5 + 0.1 * (i % 5)}"/>`;
  }).join("");
  parts.push(
    svgLayer(
      W,
      H,
      7,
      `<g style="filter:drop-shadow(0 0 ${px(S * 0.02)} ${fire})">${embers}</g>`,
    ),
  );
  return parts.join("");
}

export const KEY_ART: Record<string, (f: Format) => string> = {
  A: squad,
  B: panels,
  C: raid,
};
export const keyArt = (dir: string, f: Format, guides = false) =>
  KEY_ART[dir](f) + (guides ? guide(f.safe) : "");
