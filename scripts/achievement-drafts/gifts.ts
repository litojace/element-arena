import { RIG_FRAME } from "../../apps/client/src/fighter-selection";
import "./gifts.css";

/**
 * Sketches of the four things to wear that the milestones give. Each is one
 * object with a silhouette of its own; none is a final drawing or moves yet.
 * They stand in the real Lobby round the live champion, in the rig's own
 * units (a champion is about 180 high, its feet at FLOOR).
 */
const INK = "#0d0d0f";
const MID = 100;
const FLOOR = 182;
const GOLD = {
  ink: "#6a3606",
  shade: "#b86a12",
  base: "#ffc53a",
  lit: "#fff0b0",
};

const path = (d: string, fill: string, more = "") =>
  `<path d="${d}" fill="${fill}" ${more}/>`;
const inked = (w = 2, ink = INK) =>
  `stroke="${ink}" stroke-width="${w}" stroke-linejoin="round"`;
const box = (x: number, y: number, w: number, h: number, fill: string) =>
  path(`M${x} ${y}h${w}v${h}h${-w}Z`, fill);
const star = (x: number, y: number, r: number, fill: string, more = "") =>
  path(
    `${Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        k = i % 2 ? r * 0.45 : r;
      return `${i ? "L" : "M"}${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`;
    }).join("")}Z`,
    fill,
    more,
  );
const shadow = (x: number, y: number, rx: number, ry: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#gf-shadow)"/>`;
const mirrored = (body: string) =>
  `${body}<g transform="matrix(-1 0 0 1 ${MID * 2} 0)">${body}</g>`;
const DEFS = `<defs>
<radialGradient id="gf-shadow"><stop offset=".45" stop-color="#1a0d08" stop-opacity=".5"/><stop offset="1" stop-color="#1a0d08" stop-opacity="0"/></radialGradient>
<linearGradient id="gf-gold" x2="0" y2="1"><stop stop-color="#fff0b0"/><stop offset=".45" stop-color="#ffc53a"/><stop offset=".6" stop-color="#d98a14"/><stop offset="1" stop-color="#ffcf5c"/></linearGradient>
<linearGradient id="gf-marble" x2="1" y2="0"><stop stop-color="#fff"/><stop offset=".5" stop-color="#e4deee"/><stop offset="1" stop-color="#a39bb8"/></linearGradient>
<linearGradient id="gf-beam" x2="0" y2="1"><stop stop-color="#fff3c4" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>
<filter id="gf-gild" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".4 .45 .15 0 .08 .4 .45 .15 0 .08 .4 .45 .15 0 .08 0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues=".36 .72 .95 1 1"/><feFuncG type="table" tableValues=".17 .42 .68 .84 .97"/><feFuncB type="table" tableValues=".02 .06 .15 .36 .76"/></feComponentTransfer></filter>
</defs>`;

/** What lies behind the champion, what passes in front, and how far it is
 *  lifted off the floor. */
export interface GiftSketch {
  back: string;
  front: string;
  lift: number;
}

/* ------------------------------ Epic entrance: the winners' podium */
const METAL = {
  gold: ["#fff0b0", "#ffc53a", "#a85c0c"],
  silver: ["#ffffff", "#c6cfdc", "#66728a"],
  bronze: ["#ffd9b0", "#d98a4e", "#7d421a"],
} as const;
/** One block: its top seen from a little above, a lit front, a medal on it. */
function block(
  x: number,
  top: number,
  w: number,
  metal: keyof typeof METAL,
  foot: number,
) {
  const [lit, base, dark] = METAL[metal],
    h = foot - top,
    cx = x + w / 2,
    cy = top + h / 2 + 2,
    r = Math.min(10, h * 0.34);
  return (
    path(
      `M${x + 7} ${top - 13}h${w - 14}l7 13v${h}h${-w}v${-h}Z`,
      "#b9b2c9",
      inked(3),
    ) +
    path(`M${x + 7} ${top - 13}h${w - 14}l7 13h${-w}Z`, "#fbf8ff") +
    box(x, top, w, h, "#d9d3e4") +
    box(x, top, w, 4, "#fff") +
    box(x + w - 8, top + 4, 8, h - 4, "#aaa2bc") +
    box(x, foot - 5, w, 5, "#8c84a1") +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${base}" ${inked(1.8, dark)}/>` +
    path(
      `M${cx - r * 0.72} ${cy}a${r * 0.72} ${r * 0.72} 0 0 1 ${r * 1.44} 0`,
      "none",
      `stroke="${lit}" stroke-width="1.8"`,
    ) +
    star(cx, cy + 0.5, r * 0.55, dark)
  );
}
const PODIUM_LIFT = 34;
function podium(): GiftSketch {
  const foot = FLOOR + 6 + PODIUM_LIFT;
  // Streamers and paper from two brass poppers on the floor.
  const popper =
    path(`M-66 ${foot}l16-30 15 8-14 28Z`, "#8b34dd", inked(2)) +
    path(`M-62 ${foot - 2}l15-27 4 2-14 27Z`, "#c68bff") +
    path(`M-53 ${foot - 32}l21 11-3 5-21-11Z`, "url(#gf-gold)", inked(1.6));
  const streamers = [
    ["M-42 210C-52 176-20 168-34 138S-14 104-26 78", "#ff2e4d"],
    ["M-38 210C-26 182-8 176-12 150S10 118 2 92", "#ffc53a"],
    ["M-46 208C-74 184-52 160-70 136S-60 104-72 92", "#4fa8ff"],
  ]
    .map(
      ([d, c]) =>
        `<path d="${d}" fill="none" ${inked(6.4)} stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="3.800" stroke-linecap="round"/>`,
    )
    .join("");
  const paper = [
    [-58, 70, 20, "#ff2e4d"],
    [-10, 62, -30, "#4fa8ff"],
    [-44, 112, 50, "#ffc53a"],
    [12, 74, 12, "#63d68b"],
    [-82, 118, -18, "#c68bff"],
    [-20, 40, 40, "#ffc53a"],
  ]
    .map(
      ([x, y, a, c]) =>
        `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-4-2.500h8v5h-8Z" fill="${c}" ${inked(1.2)}/><path d="M-4-2.500h8v2h-8Z" fill="#fff" opacity=".5"/></g>`,
    )
    .join("");
  return {
    lift: PODIUM_LIFT,
    back:
      shadow(MID, foot, 150, 15) +
      mirrored(streamers + paper + popper) +
      block(-22, FLOOR + 18, 72, "silver", foot) +
      block(150, FLOOR + 24, 72, "bronze", foot) +
      block(46, FLOOR, 108, "gold", foot),
    front: "",
  };
}

/* -------------------------- Legendary aura: the champion's belt */
const RX = 70,
  RY = 15,
  STRAP = 13,
  BELT_Y = FLOOR - 3;
/** Half the strap, as a standing band: the far half (-1) or the near (1). */
function strap(side: 1 | -1) {
  const sweep = side === 1 ? 0 : 1,
    arc = (y: number) =>
      `M${MID - RX} ${y}A${RX} ${RY} 0 0 ${sweep} ${MID + RX} ${y}`,
    back = `A${RX} ${RY} 0 0 ${1 - sweep} ${MID - RX} ${BELT_Y + STRAP}`,
    band = `${arc(BELT_Y)}v${STRAP}${back}Z`;
  const line = (y: number, c: string, w: number, more = "") =>
    `<path d="${arc(y)}" fill="none" stroke="${c}" stroke-width="${w}" ${more}/>`;
  return (
    path(band, side === 1 ? "#a3202f" : "#4d0e18", inked(3)) +
    (side === 1
      ? line(BELT_Y + 1.6, "#f0697a", 2) +
        line(BELT_Y + STRAP - 1.6, "#64101c", 2.6) +
        line(BELT_Y + 4, "#ffd98a", 1, 'stroke-dasharray="3 2.400"') +
        line(BELT_Y + STRAP - 4, "#ffd98a", 1, 'stroke-dasharray="3 2.400"')
      : line(BELT_Y + STRAP - 1.5, "#7c1a28", 2))
  );
}
const onBelt = (deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [MID + RX * Math.sin(a), BELT_Y + RY * Math.cos(a) + STRAP / 2];
};
/** A small gold plate on the strap, narrower toward the side. */
const sidePlate = (deg: number) => {
  const [x, y] = onBelt(deg),
    w = 9 * Math.cos((deg * Math.PI) / 180) + 1.5;
  return (
    path(
      `M${x - w} ${y - 9}h${w * 2}l2 9-2 9h${-w * 2}l-2-9Z`,
      "url(#gf-gold)",
      inked(1.8),
    ) +
    path(
      `M${x} ${y - 5.5}l${w * 0.62} 5.500-${w * 0.62} 5.500-${w * 0.62}-5.500Z`,
      "#ff2e4d",
      inked(1, GOLD.ink),
    ) +
    path(`M${x} ${y - 5.5}v5.500h${-w * 0.62}Z`, "#ffb0bb")
  );
};
function belt(): GiftSketch {
  const [x, y] = onBelt(0);
  const rays = Array.from({ length: 32 }, (_, i) => {
    const a = (i * Math.PI) / 16,
      k = i % 2 ? 1 : 0.86;
    return `${i ? "L" : "M"}${(x + 27 * k * Math.cos(a)).toFixed(1)} ${(y + 15.5 * k * Math.sin(a)).toFixed(1)}`;
  }).join("");
  return {
    lift: 0,
    back: shadow(MID, BELT_Y + STRAP + 3, 92, 28) + strap(-1),
    front:
      strap(1) +
      [-62, -38, 38, 62].map(sidePlate).join("") +
      path(`${rays}Z`, "url(#gf-gold)", inked(2.2)) +
      `<ellipse cx="${x}" cy="${y}" rx="19" ry="10.500" fill="#8a4d05"/><ellipse cx="${x}" cy="${y + 0.8}" rx="17.500" ry="9.300" fill="#ffd45c"/>` +
      star(x, y + 0.6, 8.6, "#fff6d2", inked(1.3, GOLD.ink)) +
      `<path d="M${x - 15} ${y - 7}a19 10.500 0 0 1 12-3.300" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/>`,
  };
}

/* ---------------------------- Mythical victory: the Hall of Fame */
const column = (x: number) =>
  shadow(x, 197, 24, 5) +
  path(`M${x - 17} 186h34v11h-34Z`, "url(#gf-marble)", inked(2)) +
  path(`M${x - 11} 34h22l2 152h-26Z`, "url(#gf-marble)", inked(2)) +
  [-6, 0, 6]
    .map((d) =>
      path(`M${x + d - 1} 40h2v142h-2Z`, d < 0 ? "#cfc8dd" : "#9a91b0"),
    )
    .join("") +
  path(`M${x - 17} 22h34l-5 12h-24Z`, "url(#gf-gold)", inked(2)) +
  path(`M${x - 13} 180h26v6h-26Z`, "url(#gf-gold)", inked(1.5));
/** Two columns under one beam, a gold lamp on it and a laurel between. */
function wing() {
  const a = -78,
    b = -22,
    m = (a + b) / 2;
  const leaves = [-64, -38, -12, 14, 40, 66]
    .map((deg) =>
      [1, -1]
        .map(
          (s) =>
            `<g transform="translate(${m} 96) scale(${s} 1) rotate(${deg + 90}) translate(0 -19)"><path d="M0 7C-5 3-5-4 0-9 5-4 5 3 0 7Z" fill="url(#gf-gold)" ${inked(1.3)}/></g>`,
        )
        .join(""),
    )
    .join("");
  return (
    path(`M${a} 40h${b - a}v146h${a - b}Z`, "#6a2a8f", inked(2)) +
    path(`M${a + 13} 40h9v146h-9ZM${m - 3} 40h7v146h-7Z`, "#8a44b3") +
    path(`M${b - 20} 40h9v146h-9Z`, "#471765") +
    `<circle cx="${m}" cy="96" r="13" fill="#efe9f6" ${inked(1.8)}/>` +
    star(m, 96.5, 9, "url(#gf-gold)", inked(1.2, GOLD.ink)) +
    leaves +
    column(a) +
    column(b) +
    path(
      `M${a - 20} 6h${b - a + 40}v16h${a - b - 40}Z`,
      "url(#gf-marble)",
      inked(2.2),
    ) +
    box(a - 19, 7, b - a + 38, 4, "#fff") +
    path(
      `M${a - 24} -2h${b - a + 48}v8h${a - b - 48}Z`,
      "url(#gf-gold)",
      inked(2),
    ) +
    path(`M${m - 13} -12h26l-5 10h-16Z`, "url(#gf-gold)", inked(1.8)) +
    path(
      `M${m} -40c9 9 12 15 9 22-2 4-5 6-9 6s-7-2-9-6c-3-7 3-9 2-15 3 1 5 3 5 5 2-3 3-7 2-12Z`,
      "#ff9b2e",
      inked(1.8, "#8a2b05"),
    ) +
    path(`M${m} -24c4 4 4 9 0 11-4-2-4-7 0-11Z`, "#fff3b0")
  );
}
const post = (x: number) =>
  shadow(x, 218, 12, 4) +
  path(`M${x - 9} 217c0-5 18-5 18 0Z`, "url(#gf-gold)", inked(1.6)) +
  path(`M${x - 2.5} 182h5v32h-5Z`, "url(#gf-gold)", inked(1.6)) +
  `<circle cx="${x}" cy="179" r="5" fill="#ffd45c" ${inked(1.6)}/><circle cx="${x - 1.5}" cy="177.500" r="1.600" fill="#fff"/>`;
const rope = (a: number, b: number) => {
  const d = `M${a} 185C${a + 12} 209 ${b - 12} 209 ${b} 185`;
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="7.600" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#c4203a" stroke-width="5"/><path d="${d}" fill="none" stroke="#ff8d9c" stroke-width="1.400" transform="translate(0 -1.300)"/>`;
};
/** `statue` is the winner's own picture, cast in gold. */
function hall(statue: string): GiftSketch {
  const top = 76;
  return {
    lift: 0,
    back:
      '<g transform="translate(0 -12)">' +
      shadow(MID, 205, 205, 22) +
      path("M-112 196h424l14 9v7h-452v-7Z", "url(#gf-marble)", inked(2.2)) +
      box(-125, 205, 450, 2.5, "#fff") +
      path("M78 -150h44l66 232h-176Z", "url(#gf-beam)") +
      mirrored(wing()) +
      path(`M42 ${top + 12}h116v110h-116Z`, "url(#gf-marble)", inked(2.2)) +
      path(`M34 ${top}h132v13h-132Z`, "url(#gf-gold)", inked(2.2)) +
      `<svg x="${MID - 96}" y="${top - 188}" width="192" height="200" viewBox="${RIG_FRAME}" overflow="visible"><g filter="url(#gf-gild)">${statue}</g></svg>` +
      mirrored(
        rope(-104, -56) + rope(-56, -8) + post(-104) + post(-56) + post(-8),
      ) +
      "</g>",
    front: "",
  };
}

const layer = (body: string, cls: string) =>
  `<svg class="gf ${cls}" viewBox="0 0 200 200" aria-hidden="true">${body}</svg>`;
/** Stands one of the three round the Lobby's champion. */
export function wearInLobby(which: "podium" | "belt" | "hall") {
  const figure = document.querySelector<HTMLElement>("#lobby-fighter")!,
    art = figure.querySelector<HTMLElement>("#lobby-fighter-art")!,
    statue = art
      .querySelector("svg")!
      .innerHTML.replace(/id="|url\(#|href="#/g, (m) => `${m}gold-`),
    g = which === "hall" ? hall(statue) : which === "belt" ? belt() : podium();
  figure.querySelectorAll(".gf").forEach((e) => e.remove());
  figure.dataset.gift = which;
  figure.style.setProperty("--gf-lift", String(g.lift));
  art.insertAdjacentHTML("beforebegin", layer(DEFS + g.back, "is-back"));
  art.insertAdjacentHTML("afterend", layer(g.front, "is-front"));
}

/* ------------------------------------- Rare frame: the trophy shelf */
/** Round a portrait of radius 50, in the game's frame box (-70 to 70). */
export function shelfFrame() {
  const wood = `<circle r="57" fill="none" stroke="${INK}" stroke-width="15"/><circle r="57" fill="none" stroke="#a3652f" stroke-width="11.500"/><path d="M-57 0a57 57 0 0 1 114 0" fill="none" stroke="#d99a58" stroke-width="11.500"/><circle r="61" fill="none" stroke="#f0c088" stroke-width="1.600" stroke-dasharray="120 264" stroke-dashoffset="-218"/><circle r="55" fill="none" stroke="#6f3e17" stroke-width="1.200" stroke-dasharray="26 9 44 13" opacity=".8"/><circle r="51.800" fill="none" stroke="#5f3312" stroke-width="1.800"/>`;
  const shelf =
    path("M-44 55l6 13h6l-3-13ZM44 55l-6 13h-6l3-13Z", "#6f3e17", inked(1.8)) +
    path("M-56 48h112v9h-112Z", "#b87439", inked(2.2)) +
    box(-55, 49, 110, 2.6, "#f0c088") +
    box(-55, 54, 110, 2.2, "#6f3e17");
  const cup =
    path("M-9 23c-9 0-8 12 1 12M9 23c9 0 8 12-1 12", "none", inked(4.6)) +
    path(
      "M-9 23c-9 0-8 12 1 12M9 23c9 0 8 12-1 12",
      "none",
      'stroke="#ffc53a" stroke-width="2"',
    ) +
    path(
      "M-10.500 19h21c0 13-3 19-7.500 20.500v4h5v4.500h-16v-4.500h5v-4C-7.500 38-10.500 32-10.500 19Z",
      "#ffc53a",
      inked(1.9),
    ) +
    path("M3 20h6.600c-.4 11-3 17-6.600 18.600Z", "#c97d12") +
    path("M-8 21h2.600c0 7 1 11 2.600 14C-6.500 32-8 28-8 21Z", "#fff0b0") +
    star(0, 27.5, 4.6, "#fff6d2", inked(0.9, GOLD.ink));
  const medalOn = (x: number) =>
    path(`M${x - 6} 23h12l-4 11h-4Z`, "#2f80d8", inked(1.5)) +
    path(`M${x - 2} 23h4l-1 11h-2Z`, "#d4ebff") +
    `<circle cx="${x}" cy="40" r="7.200" fill="#c6cfdc" ${inked(1.8)}/><path d="M${x - 4.5} 39a4.800 4.800 0 0 1 9 0" fill="none" stroke="#fff" stroke-width="1.600"/><circle cx="${x}" cy="40.500" r="2.400" fill="#7d8aa3"/>`;
  const starOn =
    path("M25 41.500h14v6h-14Z", "#2f5f9e", inked(1.6)) +
    path("M31 35h2.400v7h-2.400Z", "#c6cfdc", inked(1.2)) +
    star(32.2, 29.5, 9, "#8fd0ff", inked(1.7)) +
    star(31.4, 28.8, 4.4, "#e9f7ff");
  return `<svg class="gf-frame" viewBox="-70 -70 140 140" aria-hidden="true">${wood}<g transform="translate(0 17) scale(0.84)">${shelf}${medalOn(-32)}${starOn}${cup}</g></svg>`;
}
export function frameInProfile() {
  const picture = document.querySelector<HTMLElement>(
    ".pf-card-avatar img, .pf-card-avatar svg",
  );
  if (!picture) throw Error("The Profile card shows no portrait to frame");
  const r = picture.getBoundingClientRect(),
    side = r.width * 1.4,
    at = document.createElement("div");
  at.className = "gf-frame-at";
  at.style.cssText = `left:${r.x + r.width / 2 - side / 2}px;top:${r.y + r.height / 2 - side / 2}px;width:${side}px;height:${side}px`;
  at.innerHTML = shelfFrame();
  document.body.append(at);
}
