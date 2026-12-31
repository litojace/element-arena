/**
 * Beach hut (level 15): a wall of lashed bamboo poles under a thatch ceiling
 * and a bamboo beam, a woven rattan skirting under a bamboo rail, and an open
 * window on the sea under a thatch hood: a rolled blind tied up, a palm
 * islet, a far island under a low sun, a sailboat and gulls, a strip of
 * shore. On its sill a conch, a jar of sea glass and a succulent. The middle
 * of the wall stays calm: a framed doodle of a sun and a wave, a hibiscus
 * tucked in its corner. Right: shell chimes on a driftwood bar hung from a
 * nail (clear of the top bar), a life ring on a peg, a ukulele with a sticker on a peg by a strap and two
 * surfboards leaning on the wall. Left: a fishing net with glass floats and a
 * tiki torch. On the sand: a woven mat under the party, and back by the
 * wall (behind the party, owner 4 Dec) a sandcastle with a flag, a bucket
 * and spade, a starfish, a hermit crab, a beach ball and a cooler with a
 * coconut drink. More moves than a free den: the sea swells, clouds, a boat
 * and gulls cross, the palm, the thatch fringe and the chimes sway in the
 * breeze, the life ring rocks, two crabs potter about and the torch
 * flickers.
 */
import {
  GOLD,
  HOT,
  INK,
  K,
  MINT,
  PAPER,
  SKY,
  floorShade,
  ground,
  placed,
  moves,
  n,
  rng,
  shadow,
  svg,
  wallShade,
  WIDE,
  X0,
  X1,
  Y0,
  Y1,
  paintSlot,
  fallback,
  type PaintRect,
} from "../kit";
import { ceilingRect } from "../ceilings/geometry";

const STRAW = "#dcb466",
  STRAW_D = "#a77a37",
  ROPE = "#e9cf96",
  SAND = "#efd6a3",
  SAND_D = "#c9a26a",
  BARK = "#9a6a3a",
  LEAF = "#4f9c4b",
  LEAF_L = "#7cc46a",
  PINK = "#ff8fae";

/** An outlined stroke: ink under, colour over (fronds, ropes, cords). */
const cord = (d: string, c: string, w: number) =>
  `<path d="${d}" fill="none" ${K} stroke-width="${w + 4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

const shell = (x: number, y: number, c: string, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0c-15 0-21 15-15 27h30c6-12 0-27-15-27Z" fill="${c}" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M0 3v21M-8 7l4 17M8 7l-4 17" ${K} stroke-opacity=".55" stroke-width="2"/><path d="M-9 6q-3 6-2 12" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`;

const cloud = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${fallback("cloud", `<path d="M0 30h100a24 24 0 0 0-30-30 30 30 0 0 0-56 6A20 20 0 0 0 0 30Z" fill="#fff" ${K} stroke-width="3"/><path d="M14 26h66" stroke="${SKY}" stroke-width="4" stroke-linecap="round"/>`)}${paintSlot("cloud", BEACH_CLOUD)}</g>`;
/** The sea view through the window and its clouds, painted (paint/beach.ts). */
export const BEACH_VIEW: PaintRect = { x: 0, y: 0, w: 356, h: 206 };
/** The sea's swell: SEA_MOMENTS pictures of one loop, melting into one
 * another (lobby-dens.css .den-swell). Past the window on every side, so
 * they can roll. */
export const BEACH_SWELL: PaintRect = { x: -12, y: 110, w: 380, h: 88 };
export const SEA_MOMENTS = 4;
export const BEACH_ISLE: PaintRect = { x: 8, y: 84, w: 158, h: 42 };
/** The palm's trunk, still, and its crown, which rustles about the trunk's top (18, -68). */
export const BEACH_PALM: PaintRect = { x: -10, y: -74, w: 38, h: 80 };
export const BEACH_CROWN: PaintRect = { x: -52, y: -104, w: 140, h: 112 };
export const BEACH_CRAB: PaintRect = { x: -20, y: -16, w: 40, h: 26 };
/** Two gulls perched on the islet's sand, still (owner, 8 Dec). */
export const BEACH_GULLS: PaintRect = { x: 100, y: 84, w: 52, h: 26 };
/** The sailboat, painted, crossing with its reflection and wake. */
export const BEACH_BOAT: PaintRect = { x: -112, y: 60, w: 80, h: 62 };
export const BEACH_SHORE: PaintRect = { x: 0, y: 170, w: 356, h: 36 };
export const BEACH_CLOUD: PaintRect = { x: -10, y: -14, w: 120, h: 50 };

/** Horizontal bamboo poles: nodes, a lit top and a shaded belly on each. */
function bambooWall() {
  const r = rng(5);
  let alt = "",
    low = "",
    hi = "",
    seam = "",
    node = "",
    nodeHi = "";
  const knots = (r: () => number, y: number, from: number, to: number) => {
    for (let x = from + r() * 160; x < to; x += 140 + r() * 130) {
      const xx = n(x);
      node += `M${xx} ${y + 2}q4 13 0 26`;
      nodeHi += `M${n(xx + 5)} ${y + 6}v15`;
    }
  };
  // The poles run on past the old box's sides (X0 to X1) for the camera;
  // their nodes there come from their own run, so the ones inside stay.
  const r2 = rng(51);
  for (let y = 0; y < 460; y += 30) {
    if ((y / 30) % 2) alt += `M${X0} ${y}h${X1 - X0}v30H${X0}Z`;
    low += `M${X0} ${y + 20}h${X1 - X0}v10H${X0}Z`;
    hi += `M${X0} ${y + 7}H${X1}`;
    seam += `M${X0} ${y + 30}H${X1}`;
    knots(r, y, 0, 1600);
  }
  for (let y = 0; y < 460; y += 30) {
    knots(r2, y, X0 - 60, -40);
    knots(r2, y, 1640, X1);
  }
  return `<rect ${WIDE} height="460" class="wo"/><path d="${alt}" class="wo2" opacity=".32"/><path d="${low}" fill="${INK}" opacity=".11"/><path d="${hi}" stroke="#fff" stroke-opacity=".26" stroke-width="3"/><path d="${node}" fill="none" ${K} stroke-opacity=".5" stroke-width="3"/><path d="${nodeHi}" stroke="#fff" stroke-opacity=".3" stroke-width="2"/><path d="${seam}" ${K} stroke-opacity=".55" stroke-width="2.5"/>`;
}

/** A horizontal bamboo pole with nodes and rope lashings. */
function pole(y: number, h: number, lashAt: number[]) {
  let nodes = "",
    lash = "";
  for (let x = 90 - 3 * 210; x < X1; x += 210)
    nodes += `M${x} ${y + 2}q5 ${h / 2 - 2} 0 ${h - 4}`;
  for (const x of lashAt)
    lash += `M${x - 10} ${y - 2}l14 ${h + 4}M${x - 2} ${y - 2}l14 ${h + 4}M${x + 6} ${y - 2}l14 ${h + 4}`;
  return `<rect x="${X0 - 20}" y="${y}" width="${X1 - X0 + 40}" height="${h}" rx="${h / 2}" class="wo" ${K} stroke-width="4"/><path d="M${X0} ${y + h * 0.66}h${X1 - X0}v${n(h * 0.3)}H${X0}Z" fill="${INK}" opacity=".16"/><path d="M${X0} ${n(y + h * 0.28)}H${X1}" stroke="#fff" stroke-opacity=".4" stroke-width="3"/><path d="${nodes}" fill="none" ${K} stroke-opacity=".5" stroke-width="3"/><path d="${lash}" ${K} stroke-width="7"/><path d="${lash}" stroke="${ROPE}" stroke-width="3.5"/>`;
}

/** The view out of the window: 356 × 206, the horizon at 110. */
function view() {
  let waves = "";
  [
    [126, 9, 18, 0],
    [146, 12, 24, 40],
    [170, 15, 30, 10],
  ].forEach(([y, a, w, off]) => {
    for (let x = -30 + off; x < 356 + 140; x += 140)
      waves += `M${x} ${y}q${w / 2} ${-a / 2} ${w} 0t${w} 0`;
  });
  // Each moment of the swell a quarter of the loop after the last. Held
  // still, the first one stands alone.
  const swell = Array.from(
    { length: SEA_MOMENTS },
    (_, i) =>
      `<g class="den-m den-swell" style="--at:${i / SEA_MOMENTS}" opacity="${i ? 0 : 1}">${paintSlot(`swell-${i}`, BEACH_SWELL)}</g>`,
  ).join("");
  // The trunk stands still; only the crown rustles, gently, about the
  // trunk's top (owner, 8 Dec: "rung rinh tán cây nhẹ thôi"). The crown's
  // pieces turn about their box's middle (.den-m), so an unpainted square
  // centred on that point sets the box.
  const crown = `<g ${moves("den-rustle", -0.8)}><rect x="-72" y="-158" width="180" height="180" fill="none"/>${fallback("crown", `${cord("M18 -68q-28-14-58 6M18 -68q-24 4-40 32M18 -68q30-16 60 2M18 -68q26 6 38 32M18 -68q-6-22-28-28M18 -68q12-20 36-20", LEAF, 7)}<path d="M18 -68q-28-14-58 6M18 -68q30-16 60 2" fill="none" stroke="${LEAF_L}" stroke-width="2.5" stroke-linecap="round"/><circle cx="12" cy="-62" r="6" fill="#7a4a24" ${K} stroke-width="2.5"/><circle cx="24" cy="-60" r="6" fill="#7a4a24" ${K} stroke-width="2.5"/>`)}${paintSlot("crown", BEACH_CROWN)}</g>`;
  const palm = `<g transform="translate(86 100)">${fallback("palm", `${cord("M0 0c2-24 8-50 18-68", BARK, 5)}<path d="M2 -12h7M5 -30h8M10 -48h7" ${K} stroke-opacity=".5" stroke-width="2"/>`)}${paintSlot("palm", BEACH_PALM)}${crown}</g>`;
  const crab = `<g class="den-m den-crawl"><g transform="translate(44 110)">${fallback("crab", `<path d="M-9 -2l-6-8M9 -2l6-8M-7 3l-7 4M7 3l7 4" ${K} stroke-width="2"/><ellipse rx="9" ry="6" fill="${HOT}" ${K} stroke-width="2"/><circle cx="-3" cy="-8" r="2" fill="${INK}"/><circle cx="3" cy="-8" r="2" fill="${INK}"/>`)}${paintSlot("crab", BEACH_CRAB)}</g></g>`;
  // The sailboat crosses slowly (owner, 8 Dec: painted like the scene).
  const boat = `<g class="den-m den-cross" style="--t:52s;--x:540px;--d:-14s">${fallback("boat", `<path d="M-64 104V68" ${K} stroke-width="2.5"/><path d="M-62 71v31h24Z" fill="${PAPER}" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M-66 74v28h-14Z" fill="${PAPER}" ${K} stroke-width="2" stroke-linejoin="round"/><path d="M-63 68l9 3-9 3Z" fill="${HOT}"/><path d="M-86 103h46q-2 8-10 10h-27q-7-3-9-10Z" fill="#a8683a" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M-84 107h42" stroke="#7a4a24" stroke-width="1.5"/>`)}${paintSlot("boat", BEACH_BOAT)}</g>`;
  return `<rect width="356" height="206" fill="url(#den-sky)"/>${paintSlot("view", BEACH_VIEW)}
${fallback("view", `<circle ${moves("den-glow")} cx="262" cy="70" r="56" fill="${GOLD}" opacity=".35"/><circle cx="262" cy="70" r="28" fill="${GOLD}" ${K} stroke-width="3"/><path d="M246 58a20 20 0 0 1 14-8" fill="none" stroke="#fff" stroke-width="3" opacity=".8" stroke-linecap="round"/>`)}
<g class="den-m den-cross" style="--t:52s;--x:540px">${cloud(-150, 24, 0.7)}${cloud(-400, 46, 0.5)}</g>
<g class="den-m den-cross" style="--t:72s;--x:560px;--d:-38s">${cloud(-130, 10, 0.5)}</g>
${fallback(
  "view",
  `<path d="M190 111c12-12 28-20 44-14 10-10 26-12 38-2 12-4 26 2 36 16Z" fill="#86c3d2" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M214 102l10-6 8 6M258 98l8-4 8 4" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
<rect y="110" width="356" height="96" fill="url(#den-sea)"/><path d="M0 110H356" ${K} stroke-width="3"/>
<path d="M244 120h36M250 130h24M238 142h46M252 155h18" stroke="#fff" stroke-width="3" opacity=".65" stroke-linecap="round"/>`,
)}
${boat}
${fallback("swell-0", `<path d="${waves}" fill="none" stroke="#fff" stroke-width="3" opacity=".75" stroke-linecap="round"/>`)}${swell}
${fallback("isle", `<path d="M20 116c22-28 96-30 132 0Z" fill="#f0d79a" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M110 104q16 4 30 10" stroke="${SAND_D}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M12 118q72 10 148 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`)}${paintSlot("isle", BEACH_ISLE)}
${palm}${crab}
${fallback(
  "gulls",
  `${[
    [116, 98.6, 1],
    [134, 105, -1],
  ]
    .map(
      ([x, y, f]) =>
        `<g transform="translate(${x} ${y}) scale(${f} 1)"><path d="M-1 0v-3M2 0v-3" stroke="#e08a3a" stroke-width="1.4" stroke-linecap="round"/><path d="M-6 -6c0-4 4-6 8-5l4 2c2 1 2 4 0 5-3 2-9 2-12-2Z" fill="#fff" ${K} stroke-width="1.5" stroke-linejoin="round"/><path d="M-6 -7q5-3 10 0l-3 3h-6Z" fill="#9aa6b8"/><circle cx="-5" cy="-10" r="3" fill="#fff" ${K} stroke-width="1.5"/><path d="M-8 -10.5h-3.5l3 1.5Z" fill="${GOLD}"/><circle cx="-5.6" cy="-10.6" r=".8" fill="${INK}"/></g>`,
    )
    .join("")}`,
)}${paintSlot("gulls", BEACH_GULLS)}
${fallback("shore", `<path d="M0 186q40-9 92-3t96-2 92-4 76 4V206H0Z" fill="${SAND}" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M0 182q40-8 92-3t96-2 92-4 76 4" fill="none" stroke="#fff" stroke-width="3.5" opacity=".85"/><path d="M60 196l6-4 6 4M210 194l5 3M300 198h8" ${K} stroke-opacity=".35" stroke-width="2" fill="none"/>`)}${paintSlot("shore", BEACH_SHORE)}`;
}

function windowArt() {
  let straw = "";
  for (let x = 272; x < 720; x += 9) {
    const b = n(x + (x - 494) * 0.06);
    straw += `M${x} 104L${b} 138`;
  }
  let fringe = "";
  for (let i = 0; i < 10; i++) {
    const x = n(258 + i * 47.2);
    fringe += `<g ${moves("den-sway-slow", -i * 0.53)}><path d="M${x} 138l7 ${28 + (i % 3) * 3}l8-24l8 ${30 - (i % 2) * 4}l8-28l8 ${26 + (i % 2) * 5}l8-32Z" fill="${STRAW}" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M${x + 7} 142v18M${x + 23} 142v20M${x + 39} 142v16" stroke="${STRAW_D}" stroke-opacity=".7" stroke-width="2"/></g>`;
  }
  let slats = "";
  for (let x = 320; x < 672; x += 12) slats += `M${x} 171v16`;
  const tie = (x: number, len: number) =>
    `<rect x="${x - 5}" y="164" width="10" height="28" rx="3" fill="${HOT}" ${K} stroke-width="2.5"/><path d="M${x} 192q-5 ${len / 2} 2 ${len}" fill="none" ${K} stroke-width="2.5"/><circle cx="${x + 2}" cy="${192 + len}" r="4.5" fill="${HOT}" ${K} stroke-width="2"/>`;
  // Sill things: a conch, a jar of sea glass, a succulent.
  const conch = `${shell(352, 342, PINK, 1.25)}<g transform="translate(392 376)"><path d="M-12 0c-4-12 4-22 14-20 9 2 12 12 6 18-4 4-10 2-10-3 0-4 5-5 6-2" fill="${PAPER}" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M-14 0h22" ${K} stroke-width="3" stroke-linecap="round"/></g>`;
  const jar = `<g transform="translate(440 376)"><rect x="-16" y="-40" width="32" height="40" rx="8" fill="${SKY}" opacity=".5"/><circle cx="-7" cy="-9" r="6" fill="${GOLD}" ${K} stroke-width="2"/><circle cx="6" cy="-8" r="6" fill="${MINT}" ${K} stroke-width="2"/><circle cx="0" cy="-19" r="5.5" fill="${SKY}" ${K} stroke-width="2"/><circle cx="-8" cy="-22" r="4" fill="${GOLD}" ${K} stroke-width="2"/><rect x="-16" y="-40" width="32" height="40" rx="8" fill="none" ${K} stroke-width="3"/><rect x="-11" y="-50" width="22" height="11" rx="3" fill="#c79a62" ${K} stroke-width="2.5"/><path d="M-10 -34v22" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"/></g>`;
  const succ = `<g transform="translate(636 376)"><path d="M0 -28c-14-4-22 4-22 12 10 2 18-2 22-12ZM0 -28c14-4 22 4 22 12-10 2-18-2-22-12ZM0 -30c-6-12 0-20 0-22 2 2 8 10 0 22Z" fill="${LEAF_L}" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M-16 -22h32l-5 22h-22Z" fill="#d9784a" ${K} stroke-width="3" stroke-linejoin="round"/><rect x="-18" y="-26" width="36" height="8" rx="2" fill="#d9784a" ${K} stroke-width="3"/><path d="M-10 -14l3 10" stroke="#fff" stroke-width="3" opacity=".4" stroke-linecap="round"/></g>`;
  return `<path d="M316 170h356v206H316Z" fill="${INK}"/>
<g transform="translate(316 170)"><svg width="356" height="206" overflow="hidden">${view()}</svg></g>
<path d="M316 170h356v12H330v194h-14Z" fill="${INK}" opacity=".2"/>
<path d="M296 150h396v240H296Z M316 170v206h356V170Z" fill-rule="evenodd" class="wo2" ${K} stroke-width="5" stroke-linejoin="round"/>
<path d="M300 154v232M688 154v232" stroke="#fff" stroke-opacity=".28" stroke-width="3"/><path d="M297 240h18M297 312h18M673 236h18M673 316h18" ${K} stroke-opacity=".55" stroke-width="3"/><path d="M316 170l-20-20M672 170l20-20" ${K} stroke-opacity=".35" stroke-width="2"/>
<rect x="308" y="166" width="372" height="24" rx="12" fill="${STRAW}" ${K} stroke-width="4"/><path d="${slats}" ${K} stroke-opacity=".28" stroke-width="1.5"/><path d="M322 172H666" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/><path d="M320 185H668" ${K} stroke-opacity=".18" stroke-width="4"/>${tie(360, 22)}${tie(628, 26)}
<path d="M262 140h464l-8 14H272Z" fill="${INK}" opacity=".18"/>
<path d="M284 100H704l24 40H260Z" fill="${STRAW}" ${K} stroke-width="4" stroke-linejoin="round"/><path d="${straw}" stroke="${STRAW_D}" stroke-opacity=".55" stroke-width="2"/><path d="M290 106H698" stroke="#fff" stroke-opacity=".45" stroke-width="3"/><path d="M276 124H712" ${K} stroke-width="6"/><path d="M276 124H712" stroke="${ROPE}" stroke-width="3" stroke-dasharray="10 5"/>
${fringe}
<rect x="282" y="374" width="424" height="16" rx="3" class="wo" ${K} stroke-width="4"/><path d="M286 379H702" stroke="#fff" stroke-opacity=".4" stroke-width="3"/><path d="M286 390h416v4H286Z" fill="${INK}" opacity=".2"/><path d="M320 390v12l14-12ZM668 390v12l-14-12Z" class="wo2" ${K} stroke-width="3" stroke-linejoin="round"/>
${conch}${jar}${succ}`;
}

/** A fishing net pinned to the wall with glass floats in it. */
function net() {
  const top = (t: number) => [
    24 + 172 * t,
    108 + Math.abs(Math.sin(t * Math.PI * 2)) * 12,
  ];
  const bot = (t: number) => [34 + 150 * t, 270 + Math.sin(t * Math.PI) * 44];
  let mesh = "M24 108Q67 132 110 108Q153 132 196 108";
  for (let i = 0; i <= 8; i++) {
    const t = i / 8,
      [x0, y0] = top(t),
      [x1, y1] = bot(t);
    mesh += `M${n(x0)} ${n(y0)}Q${n((x0 + x1) / 2 + (i % 2 ? 6 : -6))} ${n((y0 + y1) / 2)} ${n(x1)} ${n(y1)}`;
  }
  for (let j = 1; j <= 5; j++) {
    const u = j / 6,
      [lx, ly] = [24 + 10 * u, 108 + 162 * u],
      [rx, ry] = [196 - 12 * u, 108 + 162 * u],
      my = (ly + ry) / 2 + 18 + u * 30;
    mesh += `M${n(lx)} ${n(ly)}Q110 ${n(my)} ${n(rx)} ${n(ry)}`;
  }
  const float = (x: number, y: number, c: string) =>
    `<circle cx="${x}" cy="${y}" r="16" fill="${c}" ${K} stroke-width="3"/><path d="M${x - 15} ${y - 5}q15 9 30 0M${x - 15} ${y + 6}q15 9 30 0M${x - 4} ${y - 16}q-7 16 0 32M${x + 6} ${y - 15}q7 15 0 30" fill="none" stroke="${STRAW_D}" stroke-width="2"/><path d="M${x - 9} ${y - 6}a10 10 0 0 1 6-6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
  return `<path d="${mesh}" fill="none" ${K} stroke-opacity=".18" stroke-width="7" transform="translate(6 7)"/><path d="${mesh}" fill="none" stroke="${ROPE}" stroke-width="3.5"/><path d="${mesh}" fill="none" ${K} stroke-opacity=".55" stroke-width="1.5"/>
${float(72, 196, SKY)}${float(150, 186, GOLD)}${float(108, 268, GOLD)}
<path transform="translate(164 250) rotate(18) scale(.6)" d="m0-30 8 18 20 2-14 14 4 20-18-10-18 10 4-20-14-14 20-2Z" fill="#ff9d6a" ${K} stroke-width="5" stroke-linejoin="round"/>
${[24, 110, 196].map((x, i) => `<circle cx="${x}" cy="${[108, 108, 108][i]}" r="5" fill="${INK}"/><circle cx="${x - 1.5}" cy="106.5" r="1.5" fill="#fff"/>`).join("")}`;
}

function tiki() {
  let wrap = "";
  for (let y = 236; y < 268; y += 7) wrap += `M210 ${y}h44`;
  return `<g transform="translate(232 0)">${shadow(0, 480, 46, 9)}
<path d="M-8 480l-2-212h20l-2 212Z" fill="${BARK}" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M-9 300h18M-9 350q9 4 18 0M-8 400h16M-8 446q8 4 16 0" ${K} stroke-opacity=".55" stroke-width="2.5"/><path d="M-4 276v196" stroke="#fff" stroke-opacity=".3" stroke-width="3"/>
<circle ${moves("den-glow")} cx="0" cy="196" r="96" fill="url(#den-fire)"/>
<g transform="translate(-232 0)"><path d="M206 268h52l-8-42h-36Z" fill="${STRAW}" ${K} stroke-width="4" stroke-linejoin="round"/><path d="${wrap}" ${K} stroke-opacity=".4" stroke-width="2"/><path d="M216 232l4 32M246 232l-4 32" ${K} stroke-opacity=".3" stroke-width="2"/></g>
<rect x="-22" y="220" width="44" height="10" rx="3" fill="#5a3a20" ${K} stroke-width="3"/>
<g ${moves("den-flicker")}><path d="M-16 222c-8-22 8-30 4-52 14 12 20 22 18 34 6-8 6-16 4-22 12 12 14 26 8 40Z" fill="${HOT}" ${K} stroke-width="3" stroke-linejoin="round"/></g>
<g ${moves("den-flicker", -0.42)}><path d="M-7 222c-2-12 6-18 4-30 9 8 13 18 9 30Z" fill="${GOLD}"/></g></g>`;
}

function chimes() {
  const strings: [number, number, string][] = [
    [1040, 58, "shell"],
    [1060, 88, "glass"],
    [1080, 106, "shell"],
    [1100, 80, "glass"],
    [1120, 62, "shell"],
  ];
  const cols = [PAPER, SKY, PINK, MINT, GOLD];
  return `${cord("M1080 104L1036 122M1080 104L1124 122", ROPE, 2)}<circle cx="1080" cy="104" r="5" fill="#8a8f98" ${K} stroke-width="2"/>
<path d="M1026 120q54-10 108 2l-2 9q-52-9-104-1Z" fill="#cdb48e" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M1040 122q30-4 60-2" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/>
${strings
  .map(([x, len, kind], i) => {
    const y = 128 + len,
      piece =
        kind === "shell"
          ? shell(x, y, cols[i], 0.75)
          : `<path d="M${x - 8} ${y + 2}l8-4 8 6-2 14-10 4-6-8Z" fill="${cols[i]}" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M${x - 3} ${y + 4}l2 8" stroke="#fff" stroke-width="2.5" opacity=".7"/>`;
    return `<g ${moves("den-sway", -i * 0.55)}><path d="M${x} 128v${len}" ${K} stroke-width="2"/><circle cx="${x}" cy="${128 + len * 0.45}" r="3.5" fill="${cols[(i + 2) % 5]}" ${K} stroke-width="1.5"/>${piece}</g>`;
  })
  .join("")}`;
}

function lifeRing() {
  const R = 58,
    r0 = 30,
    seg = (a0: number, a1: number) => {
      const p = (a: number, rr: number) =>
        `${n(Math.cos(a) * rr)} ${n(Math.sin(a) * rr)}`;
      return `M${p(a0, r0)}L${p(a0, R)}A${R} ${R} 0 0 1 ${p(a1, R)}L${p(a1, r0)}A${r0} ${r0} 0 0 0 ${p(a0, r0)}Z`;
    };
  let segs = "",
    ropes = "",
    bands = "";
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2 - Math.PI / 4;
    segs += seg(a - 0.42, a + 0.42);
    const b0 = a + Math.PI / 4 - 0.02,
      b1 = b0 + Math.PI / 2,
      mid = (b0 + b1) / 2;
    ropes += `M${n(Math.cos(b0) * R)} ${n(Math.sin(b0) * R)}Q${n(Math.cos(mid) * (R + 12))} ${n(Math.sin(mid) * (R + 12))} ${n(Math.cos(b1) * R)} ${n(Math.sin(b1) * R)}`;
    bands += `M${n(Math.cos(b0) * (R + 2))} ${n(Math.sin(b0) * (R + 2))}L${n(Math.cos(b0) * (R - 12))} ${n(Math.sin(b0) * (R - 12))}`;
  }
  const ring = `M${R} 0A${R} ${R} 0 1 0 ${-R} 0A${R} ${R} 0 1 0 ${R} 0ZM${r0} 0A${r0} ${r0} 0 1 1 ${-r0} 0A${r0} ${r0} 0 1 1 ${r0} 0Z`;
  return `<g transform="translate(1222 270)"><path d="${ring}" fill="${INK}" opacity=".16" fill-rule="evenodd" transform="translate(12 12)"/>
<circle cx="0" cy="-92" r="9" class="wo2" ${K} stroke-width="3"/><circle cx="-2.5" cy="-94.5" r="3" fill="#fff" opacity=".45"/>
<g ${moves("den-sway-slow", -1.2)}>${cord("M-22 -52Q0 -112 22 -52", ROPE, 4)}
<path d="${ring}" fill="${PAPER}" fill-rule="evenodd"/><path d="${segs}" fill="${HOT}"/>
<path d="M-40 -28A50 50 0 0 1 -6 -48" fill="none" stroke="#fff" stroke-width="5" opacity=".6" stroke-linecap="round"/><path d="M44 18A48 48 0 0 1 8 46" fill="none" ${K} stroke-opacity=".2" stroke-width="8" stroke-linecap="round"/>
<path d="${ring}" fill="none" ${K} stroke-width="5"/>
<path d="${ropes}" fill="none" ${K} stroke-width="7"/><path d="${ropes}" fill="none" stroke="${ROPE}" stroke-width="3"/><path d="${bands}" ${K} stroke-width="12" stroke-linecap="round"/><path d="${bands}" stroke="${ROPE}" stroke-width="7" stroke-linecap="round"/></g></g>`;
}

function ukulele() {
  const body =
    "M0 0c18 0 28 10 28 24 0 10-6 14-6 20 0 6 14 12 14 30 0 22-18 34-36 34s-36-12-36-34c0-18 14-24 14-30 0-6-6-10-6-20 0-14 10-24 28-24Z";
  return `<g transform="translate(1094 282) rotate(-6)"><path d="${body}" transform="translate(10 70)" fill="${INK}" opacity=".16"/>
<path d="M-7 10Q0-22 7 10" fill="none" stroke="#6b4423" stroke-width="3.5" stroke-linecap="round"/>
<path d="M-11 4c0-4 22-4 22 0l-2 26h-18Z" class="wo2" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M-12 11h-5M-12 22h-5M12 11h5M12 22h5" ${K} stroke-width="4.5" stroke-linecap="round"/><circle cx="0" cy="-12" r="6" fill="#8a5a33" ${K} stroke-width="3"/><circle cx="-2" cy="-14" r="1.8" fill="#fff" opacity=".5"/>
<path d="${body}" transform="translate(0 58)" fill="#e0a45e" ${K} stroke-width="4" stroke-linejoin="round"/>
<path d="M-24 98c0-14 10-20 12-26" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/><path d="M28 106c4 16-4 30-18 34" fill="none" ${K} stroke-opacity=".2" stroke-width="6" stroke-linecap="round"/>
<rect x="-6" y="30" width="12" height="70" class="wo2" ${K} stroke-width="3"/><path d="M-6 42h12M-6 53h12M-6 63h12M-6 72h12M-6 80h12" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>
<circle cx="0" cy="108" r="10" fill="${INK}"/><circle cx="0" cy="108" r="13" fill="none" ${K} stroke-opacity=".35" stroke-width="2"/><rect x="-14" y="140" width="28" height="7" rx="2" class="wo2" ${K} stroke-width="2.5"/>
<path d="M-3 30V142M-1 30V142M1 30V142M3 30V142" stroke="#fff" stroke-opacity=".75" stroke-width=".9"/>
<path transform="translate(-19 130) scale(.42)" d="m0-30 8 18 20 2-14 14 4 20-18-10-18 10 4-20-14-14 20-2Z" fill="${GOLD}" ${K} stroke-width="5" stroke-linejoin="round"/></g>`;
}

function board(
  x: number,
  y: number,
  rot: number,
  len: number,
  w: number,
  fill: string,
  deco: string,
) {
  const s = `M${-w * 0.3} 0Q0 10 ${w * 0.3} 0C${w * 0.55} ${-len * 0.22} ${w * 0.5} ${-len * 0.66} 0 ${-len}C${-w * 0.5} ${-len * 0.66} ${-w * 0.55} ${-len * 0.22} ${-w * 0.3} 0Z`;
  // It leans with its nose on the wall and its tail dug into the sand: the
  // shadow on the wall starts at the nose and swings out to the right and
  // down toward the tail, which stands further from the wall (the light is
  // from the upper left); a little sand is heaped round the tail.
  const mound = `<path d="M${n(x - w * 0.46)} ${y + 9}q${n(w * 0.1)} -11 ${n(w * 0.26)} -9 ${n(w * 0.14)} -8 ${n(w * 0.34)} -3 ${n(w * 0.18)} -3 ${n(w * 0.3)} 12Z" fill="${SAND}" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M${n(x - w * 0.3)} ${y + 3}q${n(w * 0.12)} -5 ${n(w * 0.24)} -3" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>`;
  return `${shadow(x + 14, y + 6, w * 0.6, 8)}<g transform="translate(${x} ${y}) rotate(${rot})"><path d="${s}" fill="${INK}" opacity=".16" transform="rotate(-5 0 ${-len}) translate(5 4)"/><path d="${s}" fill="${fill}"/>${deco}<path d="M${-w * 0.22} ${-len * 0.25}C${-w * 0.36} ${-len * 0.5} ${-w * 0.3} ${-len * 0.7} ${-w * 0.1} ${-len * 0.86}" fill="none" stroke="#fff" stroke-width="7" opacity=".4" stroke-linecap="round"/><path d="${s}" fill="none" ${K} stroke-width="5" stroke-linejoin="round"/></g>${mound}`;
}

function floor() {
  let ripples = "",
    lit = "";
  // Ripples on past the old box (out to X0 and X1, down to Y1).
  const on = " 280 0".repeat(10);
  [498, 532, 574, 622, 676, 736, 802, 874, 952].forEach((y, i) => {
    const off = (i % 2) * 140;
    ripples += `M${-600 - off} ${y}q140-12 280 0t280 0${on}`;
    lit += `M${-600 - off} ${y + 5}q140-12 280 0t280 0${on}`;
  });
  // The mat the party stands on (owner, 6 Dec), its edges running to a
  // vanishing point at (800, 74): grown from the old one to y 505 to 697,
  // x 116 to 1484 at y 600, its back edge clear of the props at the wall.
  const hw = (y: number) => 1.3 * (y - 74),
    y0 = 505,
    y1 = 697;
  const P = (f: number, y: number) => `${n(800 + f * hw(y))} ${y}`;
  let weave = "",
    tassels = "";
  for (let i = -15; i <= 15; i++) {
    const f = i / 17;
    weave += `M${P(f, y0 + 14)}L${P(f, y1 - 14)}`;
  }
  for (let k = 1; k < 12; k++) {
    const y = n(y0 + 14 + (y1 - y0 - 28) * Math.pow(k / 12, 1.15));
    weave += `M${P(-0.88, y)}L${P(0.88, y)}`;
  }
  for (let i = -44; i <= 44; i++) {
    const x = n(800 + (i / 45) * hw(y1));
    tassels += `M${x} ${y1 + 8}l${n(i * 0.08)} 12`;
  }
  const mat = `<path d="M${P(-1, y0)}L${P(1, y0)}L${P(1, y1 + 8)}L${P(-1, y1 + 8)}Z" fill="${INK}" opacity=".12" transform="translate(6 4)"/>
<path d="${tassels}" stroke="${STRAW_D}" stroke-width="3" stroke-linecap="round"/>
<path d="M${P(-1, y1)}L${P(1, y1)}L${P(1, y1 + 8)}L${P(-1, y1 + 8)}Z" fill="${STRAW_D}" ${K} stroke-width="3"/>
<path class="den-rug" d="M${P(-1, y0)}L${P(1, y0)}L${P(1, y1)}L${P(-1, y1)}Z" fill="${STRAW}" ${K} stroke-width="4" stroke-linejoin="round"/>
<path d="M${P(-0.94, y0 + 6)}L${P(0.94, y0 + 6)}L${P(0.94, y1 - 6)}L${P(-0.94, y1 - 6)}ZM${P(-0.88, y0 + 14)}L${P(-0.88, y1 - 14)}L${P(0.88, y1 - 14)}L${P(0.88, y0 + 14)}Z" class="wd" fill-rule="evenodd" ${K} stroke-width="2.5"/>
<path d="M${P(-0.91, y0 + 10)}L${P(0.91, y0 + 10)}L${P(0.91, y1 - 10)}L${P(-0.91, y1 - 10)}Z" fill="none" stroke="${PAPER}" stroke-width="2" stroke-dasharray="8 6"/>
<path d="${weave}" ${K} stroke-opacity=".2" stroke-width="2"/>`;
  return `<rect ${WIDE} y="460" height="${Y1 - 460}" fill="${SAND}"/><rect ${WIDE} y="460" height="${Y1 - 460}" class="w" opacity=".12"/><rect ${WIDE} y="460" height="${Y1 - 460}" fill="url(#den-sand)"/>
<path d="${ripples}" fill="none" stroke="${SAND_D}" stroke-opacity=".6" stroke-width="3"/><path d="${lit}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
${floorShade}<path d="M-480 470q60-8 120 0t120 0${" 120 0".repeat(19)}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="5"/>
${mat}`;
}

function sandcastle() {
  return `<g transform="translate(200 668)">${shadow(14, 6, 120, 12)}
<path d="M-108 6q26-34 108-34t108 34Z" fill="${SAND}" ${K} stroke-width="4" stroke-linejoin="round"/>
<path d="M-62 -18v-56h-6v-12h12v6h8v-6h8v6h8v-6h12v12h-6v56Z" fill="#f3dcab" ${K} stroke-width="4" stroke-linejoin="round"/>
<path d="M-18 -22v-38h40v38Z" fill="#f3dcab" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M-6 -22v-14a6 6 0 0 1 12 0v14Z" fill="${INK}" opacity=".7"/>
<path d="M28 -18v-72h-6v-12h12v6h8v-6h8v6h8v-6h12v12h-6v72Z" fill="#f3dcab" ${K} stroke-width="4" stroke-linejoin="round"/>
<path d="M-60 -50h18M-60 -36h18M30 -60h26M30 -44h26M30 -30h26M-16 -46h36" ${K} stroke-opacity=".22" stroke-width="2"/><path d="M38 -88v62" stroke="#fff" stroke-opacity=".4" stroke-width="4"/><path d="M-10 -56h10" stroke="#fff" stroke-opacity=".4" stroke-width="3"/>
<path d="M60 -96v-34" ${K} stroke-width="3"/><path d="M62 -130l26 8-26 8Z" fill="${GOLD}" ${K} stroke-width="2.5" stroke-linejoin="round"/>
<circle cx="-48" cy="-64" r="4" fill="${PINK}" ${K} stroke-width="1.5"/><circle cx="44" cy="-72" r="4" fill="${SKY}" ${K} stroke-width="1.5"/>${shell(-84, -12, PAPER, 0.5)}</g>
<g transform="translate(346 676)">${shadow(0, 6, 40, 7)}<path d="M-28 -50h56l-8 54h-40Z" fill="${HOT}" ${K} stroke-width="4" stroke-linejoin="round"/><rect x="-32" y="-56" width="64" height="12" rx="3" fill="${HOT}" ${K} stroke-width="4"/><path d="M-30 -50q30-46 60 0" fill="none" ${K} stroke-width="3"/><path d="M-18 -36l5 30" stroke="#fff" stroke-width="5" opacity=".4" stroke-linecap="round"/><path d="M12 -30a8 8 0 1 0 0.1 0" fill="${GOLD}" ${K} stroke-width="2"/></g>
<g transform="translate(86 662) rotate(-16)"><path d="M-3 -96h6v64h-6Z" fill="${GOLD}" ${K} stroke-width="3"/><rect x="-11" y="-108" width="22" height="12" rx="5" fill="${GOLD}" ${K} stroke-width="3"/><path d="M-16 -34h32l-4 26q-12 14-24 0Z" fill="${SKY}" ${K} stroke-width="3.5" stroke-linejoin="round"/></g>
<path transform="translate(452 688) rotate(-12) scale(.9)" d="m0-30 8 18 20 2-14 14 4 20-18-10-18 10 4-20-14-14 20-2Z" fill="#ff9d6a" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M452 670v2M444 682h2M460 684h2M448 694h2M458 694h2" ${K} stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>`;
}

function hermit() {
  return `<g class="den-m den-crawl" style="--d:-7s"><g transform="translate(372 568)">${shadow(2, 10, 22, 4)}<path d="M-14 6l-6 6M-6 8l-3 7M6 8l3 7" ${K} stroke-width="2.5" stroke-linecap="round"/><path d="M14 2l10-12M18 4l10-8" ${K} stroke-width="2"/><circle cx="24" cy="-11" r="2.6" fill="${INK}"/><circle cx="28" cy="-4" r="2.6" fill="${INK}"/><path d="M10 6q14 2 14-8" fill="${HOT}" ${K} stroke-width="2.5"/><path d="M-18 8c-6-20 6-34 20-32 14 2 18 18 10 28-6 8-18 6-18-2 0-6 8-8 10-3" fill="${PINK}" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M-12 -10q6-8 14-6" fill="none" stroke="#fff" stroke-width="2.5" opacity=".6" stroke-linecap="round"/></g></g>`;
}

function rightFloor() {
  const ball = `<g transform="translate(1298 676)">${shadow(6, 34, 44, 8)}<circle r="36" fill="#fff"/><path d="M0 -36C-22 -20-22 20 0 36C-30 30-40 -24 0 -36Z" fill="${HOT}"/><path d="M0 -36C22 -20 22 20 0 36C30 30 40 -24 0 -36Z" fill="${GOLD}"/><path d="M-36 0C-20 -10 20 -10 36 0C24 -32 -24 -32 -36 0Z" fill="${GOLD}"/><circle r="36" fill="none" ${K} stroke-width="4"/><path d="M0 -36C-22 -20-22 20 0 36M0 -36C22 -20 22 20 0 36M-36 0C-20 -10 20 -10 36 0" fill="none" ${K} stroke-width="2.5"/><path d="M-22 -18a26 26 0 0 1 12-10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/><path d="M30 14a34 34 0 0 1-20 18" fill="none" ${K} stroke-opacity=".2" stroke-width="7" stroke-linecap="round"/></g>`;
  const cooler = `<g transform="translate(1486 640)">${shadow(0, 50, 104, 14)}<rect x="-84" y="-48" width="168" height="96" rx="8" fill="${SKY}" ${K} stroke-width="5"/><path d="M-80 -6h160" ${K} stroke-opacity=".3" stroke-width="2.5"/><path d="M40 -44h40v88h-40Z" fill="${INK}" opacity=".12"/><path d="M-72 -34v66" stroke="#fff" stroke-width="5" opacity=".5" stroke-linecap="round"/><rect x="-90" y="-70" width="180" height="26" rx="6" fill="#fff" ${K} stroke-width="5"/><path d="M-80 -62h150" stroke="${SKY}" stroke-width="3" stroke-linecap="round"/><path d="M-46 -70v-16h92v16" fill="none" ${K} stroke-width="6" stroke-linejoin="round"/><circle cx="-56" cy="18" r="9" fill="${PAPER}" ${K} stroke-width="3"/><path d="M8 4l10 8-10 8-10-8Z" fill="${GOLD}" ${K} stroke-width="2.5" stroke-linejoin="round"/>
<g transform="translate(-6 -70)"><path d="M-22 0c-4-26 8-38 22-38s26 12 22 38Z" fill="#7a4a24" ${K} stroke-width="3.5"/><ellipse cx="0" cy="-30" rx="15" ry="5" fill="#fff" ${K} stroke-width="2.5"/><path d="M-14 -16q4-10 10-14" fill="none" ${K} stroke-opacity=".35" stroke-width="2"/><path d="M4 -32l14-38" stroke="${HOT}" stroke-width="5" stroke-linecap="round"/><path d="M4 -32l14-38" fill="none" ${K} stroke-width="1.5"/><path d="M-12 -32l-6-22" ${K} stroke-width="2"/><path d="M-36 -52q18-20 36 0Z" fill="${GOLD}" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M-18 -64v12" ${K} stroke-width="1.5"/></g></g>`;
  return (
    placed(ball, [1298, 710], [1920, 497], 0.8) +
    placed(cooler, [1486, 690], [1800, 497], 0.7)
  );
}

export default function beach() {
  const defs = `<defs><pattern id="den-weave" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="${STRAW}"/><path d="M0 4h12M0 8h12M12 16h12M12 20h12M16 0v12M20 0v12M4 12v12M8 12v12" stroke="${STRAW_D}" stroke-opacity=".6" stroke-width="1.6"/><path d="M0 12h24M12 0v24" ${K} stroke-opacity=".22" stroke-width="1.5"/></pattern><pattern id="den-sand" width="46" height="34" patternUnits="userSpaceOnUse"><circle cx="6" cy="8" r="2" fill="${SAND_D}" fill-opacity=".7"/><circle cx="28" cy="22" r="1.6" fill="${SAND_D}" fill-opacity=".7"/><circle cx="38" cy="5" r="2.2" fill="#fff" fill-opacity=".5"/><circle cx="16" cy="28" r="1.4" fill="#fff" fill-opacity=".45"/></pattern></defs>`;
  let thatch = "";
  for (let x = -10; x < 1610; x += 11) thatch += `M${x} 0l${(x % 3) - 1} 44`;
  // The thatch on up to Y0 and out to the sides, for the camera.
  for (let x = -10 - 37 * 11; x < X1 + 10; x += 11)
    for (let y = x < -10 || x >= 1610 ? 0 : -44; y > Y0 - 44; y -= 44)
      thatch += `M${x} ${y}l${(x % 3) - 1} 44`;
  // Past the old box's edges (the camera shows them with a party): a
  // garland of shells between two nails on the left, a paddle and a
  // snorkel mask on pegs on the right.
  let shells = "";
  for (let i = 0; i < 6; i++) {
    const t = (i + 0.5) / 6;
    shells += shell(
      n(-270 + 220 * t),
      n(122 + 80 * t * (1 - t)),
      [PINK, PAPER, GOLD][i % 3],
      0.6,
    );
  }
  const garland = `<path d="M-270 120Q-160 160 -50 120" fill="none" ${K} stroke-width="5"/><path d="M-270 120Q-160 160 -50 120" fill="none" stroke="${ROPE}" stroke-width="2.5"/>${shells}<circle cx="-270" cy="120" r="4.5" fill="${INK}"/><circle cx="-50" cy="120" r="4.5" fill="${INK}"/>`;
  const paddle = `<circle cx="1958" cy="138" r="5" fill="${INK}"/><g><path d="M1958 138v14" ${K} stroke-width="3"/><path d="M1952 152h12v170h-12Z" fill="${BARK}" ${K} stroke-width="3.5"/><path d="M1956 158v158" stroke="#fff" stroke-opacity=".3" stroke-width="2.5"/><path d="M1958 314c-24 4-28 30-24 60 2 18 12 26 24 26s22-8 24-26c4-30 0-56-24-60Z" fill="${GOLD}" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M1946 334c-4 14-4 32 0 46" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/><path d="M1958 330v58" ${K} stroke-opacity=".25" stroke-width="3"/></g>
<circle cx="1880" cy="196" r="5" fill="${INK}"/><path d="M1880 196L1854 232M1880 196L1906 232" ${K} stroke-width="3"/><rect x="1846" y="228" width="68" height="40" rx="18" fill="${HOT}" ${K} stroke-width="4"/><rect x="1854" y="235" width="52" height="26" rx="11" fill="${SKY}" ${K} stroke-width="3"/><path d="M1862 240l10-2" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M1914 238c12 0 14 12 14 40v40" fill="none" ${K} stroke-width="9" stroke-linecap="round"/><path d="M1914 238c12 0 14 12 14 40v40" fill="none" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/>`;

  return svg(
    `${defs}
${bambooWall()}<rect ${WIDE} height="460" class="w" opacity=".24"/>
${fallback("ceiling", `<rect ${WIDE} y="${Y0}" height="${48 - Y0}" fill="${STRAW_D}"/><path d="${thatch}" stroke="${STRAW}" stroke-width="3" stroke-opacity=".7"/>`)}${paintSlot("ceiling", ceilingRect("beach"))}<path d="M${X0} 48H${X1}" ${K} stroke-width="3"/>
${wallShade}${pole(42, 30, [])}
<rect ${WIDE} y="416" height="44" fill="url(#den-weave)"/><rect ${WIDE} y="416" height="8" fill="${INK}" opacity=".2"/>
${pole(402, 16, [120, 560, 1040, 1480])}
${net()}
${windowArt()}
<g transform="translate(846 184) rotate(-3)"><path d="M-46 -38L0 -62L46 -38" fill="none" ${K} stroke-width="2.5"/><circle cx="0" cy="-62" r="4.5" fill="${INK}"/><rect x="-48" y="-40" width="104" height="88" fill="${INK}" opacity=".15"/><rect x="-56" y="-46" width="112" height="92" class="wo2" ${K} stroke-width="4"/><rect x="-44" y="-34" width="88" height="68" fill="${PAPER}" ${K} stroke-width="3"/><rect x="-44" y="-34" width="88" height="68" fill="url(#den-ht)" opacity=".5"/>
<circle cx="18" cy="-12" r="12" fill="${GOLD}" ${K} stroke-width="2.5"/><path d="M13 -12q5 5 10 0" fill="none" ${K} stroke-width="2" stroke-linecap="round"/><path d="M18 -30v-3M33 -12h3M30 -24l2-2M6 -24l-2-2" ${K} stroke-width="2" stroke-linecap="round"/>
<path d="M-44 34V18c10-14 22-14 28-6 4-12 18-16 26-8-10 0-14 6-12 12 14-4 26 6 46 2V34Z" class="wd" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M-36 20q8-8 16-2M-6 16q4-6 10-6" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
<path d="M-30 -18q4-4 8 0q4-4 8 0" fill="none" ${K} stroke-width="2" stroke-linecap="round"/>
<path d="M-50 -40h100" stroke="#fff" stroke-opacity=".3" stroke-width="3"/>
<g transform="translate(46 -38)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-9" rx="7" ry="10" transform="rotate(${a})" fill="${PINK}" ${K} stroke-width="2"/>`).join("")}<circle r="4.5" fill="${GOLD}" ${K} stroke-width="2"/></g></g>
${chimes()}${ukulele()}${lifeRing()}
${ground(floor())}
${placed(tiki(), [0, 0], [-552, 0])}${garland}${paddle}${board(1572, 470, -8, 360, 106, PAPER, `<path d="M0 6V-330" stroke="${HOT}" stroke-width="16"/><path d="M-8 6V-326M8 6V-326" ${K} stroke-width="2"/><path d="M-30 -60h60M-33 -70h66" stroke="${SKY}" stroke-width="4"/>`)}
${board(1666, 476, -15, 330, 100, GOLD, `<path d="M-30 -70h60v12h-60ZM-32 -94h64v6h-64Z" fill="#fff"/><path d="M-30 -70h60M-30 -58h60M-32 -94h64M-32 -88h64" ${K} stroke-width="2"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-205" rx="8" ry="13" transform="rotate(${a} 0 -192)" fill="#fff" ${K} stroke-width="2.5"/>`).join("")}<circle cx="0" cy="-192" r="7" fill="${HOT}" ${K} stroke-width="2.5"/>`)}
${placed(sandcastle(), [260, 700], [20, 497], 0.7)}${placed(hermit(), [372, 578], [-200, 499], 0.85)}${rightFloor()}`,
    {
      w: "#f2dfb4",
      wd: "#4aa0b8",
      wh: "#fff3d8",
      wo: "#c79a62",
      wo2: "#8f6a3e",
    },
  );
}
