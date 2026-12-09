/**
 * Clubhouse (free): a cosy afternoon den. Cream striped wallpaper over a
 * panelled wainscot and skirting; a white sash window (hills, a tree, a
 * drifting cloud) between red curtains on a brass rod, a cactus and a mug on
 * its sill; a floor lamp plugged into the wainscot; the clock high in the
 * middle under a string of flags that runs from a nail by the rod to a nail
 * by the board; a cork board of snaps, sticky notes and a ticket stub; a
 * trophy shelf (cup, books, a succulent, a medal) above an arcade cabinet; a
 * skateboard leaning on the rail; a striped rug under the party, and
 * back by the wainscot (behind the party, owner 4 Dec) a gold beanbag with
 * a controller, a comic and a soda can; the sun through the window on the
 * planks. Light comes from the window (left).
 * Moves a little: the flags swing, the curtains stir, the cloud drifts, dust
 * floats in the sunbeam, the clock ticks, the arcade blinks.
 */
import {
  GOLD,
  HOT,
  INK,
  K,
  MINT,
  PAPER,
  SKY,
  clock,
  moves,
  n,
  plant,
  shadow,
  svg,
  wallShade,
  ground,
  paintSlot,
  bake,
  CLOUD_RECT,
  FLOOR_RECT,
  WALL_RECT,
  VIEW_RECT,
  Y1,
  placed,
  WIDE,
  X0,
  X1,
  Y0,
} from "../kit";

const CAB = "#2b3566",
  CAB_D = "#1b2147",
  CORK = "#c99a62",
  RUST = "#b9654a",
  SAND = "#e8d3a6",
  STEEL = "#b9bcc6";

/** Wallpaper stripes with a small diamond, and cork speckle. */
const defs = `<defs>
<pattern id="den-cw" width="64" height="56" patternUnits="userSpaceOnUse"><rect width="30" height="56" fill="#fff" fill-opacity=".14"/><path d="M31 0V56M35 0V56" stroke="#b8875a" stroke-opacity=".3" stroke-width="1.5"/><path d="M49 22l4 6-4 6-4-6Z" fill="#b8875a" fill-opacity=".4"/><circle cx="15" cy="0" r="1.8" fill="#b8875a" fill-opacity=".3"/><circle cx="15" cy="56" r="1.8" fill="#b8875a" fill-opacity=".3"/></pattern>
<pattern id="den-ck" width="18" height="16" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r="1.4" fill="${INK}" fill-opacity=".22"/><circle cx="12" cy="11" r="1.1" fill="${INK}" fill-opacity=".18"/><circle cx="14" cy="3" r="1.2" fill="#fff" fill-opacity=".3"/><circle cx="6" cy="13" r="1" fill="#fff" fill-opacity=".25"/></pattern>
<linearGradient id="den-cshade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${INK}" stop-opacity=".34"/></linearGradient>
<linearGradient id="den-cside" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="${INK}" stop-opacity=".3"/></linearGradient>
<radialGradient id="den-cround" cx=".34" cy=".26" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="${INK}" stop-opacity="0"/><stop offset="1" stop-color="${INK}" stop-opacity=".3"/></radialGradient>
<pattern id="den-csl" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.4" fill="#fff" fill-opacity=".07"/></pattern>
</defs>`;

/** The wainscot: raised panels with a lit top-left bevel and a shaded one. */
function wainscot() {
  let edge = "",
    lit = "",
    dark = "";
  // Panels on past the old box's edges (i -3 and 12 to 14), for the camera.
  for (let i = -3; i < 15; i++) {
    const x = 12 + i * 134;
    edge += `M${x} 368h112v60h-112Z`;
    lit += `M${x + 3} 425V371h106`;
    dark += `M${x + 8} 422h98V376`;
  }
  const grain = `M0 384c200-6 420 8 640 0s500-6 960 2M0 404c260 6 520-6 800 0s560 6 800-2M0 420c300-4 600 6 900 0s480-4 700 2`;
  return `<rect class="wd" ${WIDE} y="340" height="120"/>
${[0, -1600, 1600].map((dx) => `<path${dx ? ` transform="translate(${dx} 0)"` : ""} d="${grain}" fill="none" ${K} stroke-opacity=".12" stroke-width="2"/>`).join("")}
<path d="${edge}" fill="${INK}" fill-opacity=".05" ${K} stroke-opacity=".32" stroke-width="2.5"/><path d="${lit}" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="3"/><path d="${dark}" fill="none" ${K} stroke-opacity=".16" stroke-width="3"/>
<rect class="wo2" ${WIDE} y="434" height="26"/><path d="M${X0} 437H${X1}" stroke="#fff" stroke-opacity=".22" stroke-width="3"/><path d="M${X0} 434H${X1}" ${K} stroke-width="3"/>
<rect class="wo" ${WIDE} y="338" height="16" ${K} stroke-width="4"/><path d="M${X0} 343H${X1}" stroke="#fff" stroke-opacity=".35" stroke-width="3"/><path d="M${X0} 358H${X1}" ${K} stroke-opacity=".25" stroke-width="5"/>`;
}

/** A curtain hanging from the rod; `m` mirrors it to the right side. */
function curtain(m: boolean, delay: number) {
  const X = (x: number) => (m ? 748 - x : x),
    p = (pts: [number, number][]) =>
      pts.map(([x, y]) => `${n(X(x))} ${y}`).join(" ");
  const body = `M${p([[200, 116]])}H${n(X(270))}C${p([
    [267, 190],
    [276, 270],
    [300, 350],
  ])}Q${p([
    [286, 359],
    [272, 350],
  ])}Q${p([
    [258, 360],
    [244, 350],
  ])}Q${p([
    [230, 359],
    [216, 350],
  ])}Q${p([
    [205, 356],
    [194, 350],
  ])}C${p([
    [198, 270],
    [202, 190],
    [200, 116],
  ])}Z`;
  return `<g ${moves("den-sway-slow", delay)}>${bake(
    m ? "curtain-r" : "curtain-l",
    `<path d="${body}" fill="${HOT}" ${K} stroke-width="4" stroke-linejoin="round"/>
<path d="M${p([[256, 118]])}C${p([
      [258, 200],
      [266, 280],
      [284, 352],
    ])}L${p([[300, 350]])}C${p([
      [276, 270],
      [267, 190],
      [270, 116],
    ])}Z" fill="${INK}" fill-opacity="${m ? 0.12 : 0.2}"/>
<path d="M${p([[212, 120]])}C${p([
      [212, 200],
      [210, 280],
      [206, 348],
    ])}" fill="none" stroke="#fff" stroke-opacity="${m ? 0.22 : 0.35}" stroke-width="6" stroke-linecap="round"/>
<path d="M${p([[226, 118]])}C${p([
      [226, 200],
      [226, 280],
      [230, 352],
    ])}M${p([[244, 118]])}C${p([
      [246, 200],
      [250, 280],
      [258, 354],
    ])}" fill="none" ${K} stroke-opacity=".38" stroke-width="2.5"/>
<path d="M${p([[197, 338]])}Q${p([
      [248, 344],
      [296, 337],
    ])}" fill="none" stroke="${GOLD}" stroke-width="5"/>`,
  )}</g>`;
}

/** A snapshot pinned to the board, its picture drawn in a 50×44 box. */
const polaroid = (x: number, y: number, a: number, pic: string, pin: string) =>
  `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="4" y="5" width="60" height="70" fill="${INK}" opacity=".22"/><rect width="60" height="70" fill="${PAPER}" ${K} stroke-width="3"/><g transform="translate(5 5)">${pic}</g><rect x="5" y="5" width="50" height="44" fill="none" ${K} stroke-width="2"/><path d="M8 58h28" ${K} stroke-opacity=".3" stroke-width="2" stroke-linecap="round"/><circle cx="30" cy="2" r="6" fill="${pin}" ${K} stroke-width="2"/><circle cx="28" cy="0" r="2" fill="#fff" opacity=".8"/></g>`;

/**
 * A still prop repainted in the painted look (kit.ts bake); its shadow on
 * the floor stays drawn under it, soft, not part of the picture.
 */
function prop(name: string, markup: string, dense?: number) {
  const foot = markup.match(/^<ellipse [^>]*opacity="\.2"\/>/)?.[0] ?? "";
  return foot + bake(name, markup.slice(foot.length), dense);
}

/**
 * The string of flags (kit.ts pennants), each flag repainted and swinging
 * on its own, the cord and its nails repainted too.
 */
function bunting(
  x0: number,
  x1: number,
  y: number,
  sag: number,
  count: number,
) {
  const cols = [PAPER, HOT, INK, GOLD, SKY];
  let s = bake(
    "bunting",
    `<path d="M${x0} ${y} Q ${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}" fill="none" ${K} stroke-width="3"/><circle cx="${x0}" cy="${y}" r="5" fill="${INK}"/><circle cx="${x1}" cy="${y}" r="5" fill="${INK}"/>`,
  );
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count,
      x = n(x0 + (x1 - x0) * t),
      yy = n(y + 4 * sag * t * (1 - t));
    s += `<g ${moves("den-sway", -i * 0.37)}>${bake(`flag-${i}`, `<path d="M${x - 22} ${yy - 2} L${x + 22} ${yy + 2} L${x} ${yy + 46} Z" fill="${cols[i % 5]}" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M${x - 8} ${yy + 4} L${x + 2} ${yy + 6} L${x - 3} ${yy + 22} Z" fill="#fff" opacity=".35"/>`)}</g>`;
  }
  return s;
}

/** The wall clock (kit.ts clock): its face repainted, its hands still turning. */
function wallClock(x: number, y: number, r: number) {
  const art = clock(x, y, r);
  const first = art.indexOf('<g class="den-hand');
  return prop("clock", art.slice(0, first)) + art.slice(first);
}

/** A potted plant (kit.ts plant): pot and swaying leaves repainted apart. */
function pottedPlant(
  x: number,
  y: number,
  scale: number,
  pot: string,
  delay: number,
) {
  const art = plant(x, y, scale, pot, delay);
  const a = art.indexOf('<g class="den-m'),
    b = art.indexOf("</g>", a) + 4;
  const open = art.slice(a, art.indexOf(">", a) + 1);
  return `${art.slice(0, a)}${open}${bake("plant-leaves", art.slice(a + open.length, b - 4))}</g>${bake("plant-pot", art.slice(b, -4))}</g>`;
}

export default function club() {
  let dust = "";
  [
    [400, 520],
    [470, 576],
    [560, 532],
    [520, 616],
    [630, 590],
    [450, 630],
  ].forEach(
    ([x, y], i) =>
      (dust += `<circle ${moves("den-mote", -i * 1.3)} cx="${x}" cy="${y}" r="${3 + (i % 3)}" fill="#fff6d8"/>`),
  );

  const window_ = `<rect x="238" y="144" width="272" height="178" fill="url(#den-sky)"/>
<circle cx="330" cy="172" r="40" fill="${GOLD}" opacity=".25"/><circle cx="330" cy="172" r="22" fill="${GOLD}" ${K} stroke-width="3.5"/><path d="M320 164a12 12 0 0 1 10-6" fill="none" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"/>
<path d="M398 166h30a9 9 0 0 0-14-9 11 11 0 0 0-16 9Z" fill="#fff" ${K} stroke-width="2.5"/>
<path d="M238 258Q300 226 372 248T510 236V322H238Z" fill="#a6d98f" ${K} stroke-width="3"/>
<path d="M296 252v-22" ${K} stroke-width="5"/><path d="M296 230c-22 2-26-24-8-30 0-16 22-18 26-4 16 0 18 26 2 30-6 6-14 6-20 4Z" fill="#4f9c4b" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M290 206c4-4 10-4 12 0" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2.5" stroke-linecap="round"/>
<path d="M238 290Q330 262 420 284T510 278V322H238Z" fill="#6fbf62" ${K} stroke-width="3"/>
<path d="M410 286v-14M434 282v-14M458 278v-14M482 276v-14M404 278h86" ${K} stroke-width="2.5" stroke-linecap="round"/>
${paintSlot("view", VIEW_RECT)}
<g ${moves("den-drift")}>${paintSlot("cloud", CLOUD_RECT)}</g>
<path d="M330 160l5 4 5-4M346 168l4 3 4-3" fill="none" stroke="#3b4656" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M248 152l40 40M248 172l20 20M384 152l34 34" stroke="#fff" stroke-width="5" opacity=".5" stroke-linecap="round"/>
${bake(
  "window",
  `<rect x="369" y="144" width="10" height="178" fill="${PAPER}" ${K} stroke-width="3"/><rect x="238" y="228" width="272" height="10" fill="${PAPER}" ${K} stroke-width="3"/>
<path d="M222 128h304v208h-304ZM238 144v178h272v-178Z" fill="${PAPER}" fill-rule="evenodd" ${K} stroke-width="5" stroke-linejoin="round"/>
<path d="M238 144h272l-8 6h-256v166l-8 6Z" fill="${INK}" opacity=".14"/><path d="M227 133h294" stroke="#fff" stroke-width="3" opacity=".8"/>
<rect x="208" y="322" width="332" height="16" rx="3" fill="${PAPER}" ${K} stroke-width="4"/><path d="M214 327h320" stroke="#fff" stroke-width="3"/>
<path d="M318 322l-4-22h28l-4 22Z" fill="#d9774a" ${K} stroke-width="3" stroke-linejoin="round"/><rect x="312" y="296" width="32" height="7" rx="2" fill="#d9774a" ${K} stroke-width="3"/>
<path d="M322 296v-26a6 6 0 0 1 12 0v26Z" fill="${MINT}" ${K} stroke-width="3"/><path d="M334 284h6v-10a4 4 0 0 1 8 0v8a6 6 0 0 1-6 6h-8M322 288h-4a5 5 0 0 1-5-5v-6a4 4 0 0 1 8 0v4" fill="${MINT}" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M326 274v18" stroke="#fff" stroke-opacity=".45" stroke-width="2.5" stroke-linecap="round"/><circle cx="328" cy="266" r="3.5" fill="#ff8fb1" ${K} stroke-width="1.5"/>
<path d="M418 322v-22h22v22Z" fill="${SKY}" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M440 304h4a5 5 0 0 1 0 10h-4" fill="none" ${K} stroke-width="3"/><path d="M422 310h14" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M424 306l3 3 6-6" fill="none" ${K} stroke-width="1.8"/>`,
)}
${curtain(false, 0)}${curtain(true, -2.1)}
${bake(
  "rod",
  `<path d="M190 112H558" ${K} stroke-width="7" stroke-linecap="round"/><path d="M194 110H554" stroke="${GOLD}" stroke-width="2.5"/>
${[206, 224, 244, 262, 486, 504, 524, 542].map((x) => `<circle cx="${x}" cy="114" r="5" fill="none" ${K} stroke-width="2.5"/>`).join("")}
<circle cx="186" cy="112" r="9" fill="${GOLD}" ${K} stroke-width="3"/><circle cx="562" cy="112" r="9" fill="${GOLD}" ${K} stroke-width="3"/><circle cx="183" cy="109" r="3" fill="#fff" opacity=".7"/><circle cx="559" cy="109" r="3" fill="#fff" opacity=".7"/>`,
)}`;

  const lamp = `${shadow(122, 522, 44, 8)}<path d="M118 262V512" ${K} stroke-width="7" stroke-linecap="round"/><path d="M116 270V506" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>
<path d="M84 520a34 9 0 0 1 68 0Z" fill="${INK}"/><path d="M96 514h20" stroke="#fff" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round"/>
<path d="M150 518C178 522 186 500 178 472S176 444 172 442" fill="none" ${K} stroke-width="3" stroke-linecap="round"/>
<path d="M80 198h76l16 64H64Z" fill="${PAPER}" ${K} stroke-width="5" stroke-linejoin="round"/><path d="M98 200l-8 60M118 200v60M138 200l8 60" ${K} stroke-opacity=".14" stroke-width="2"/><path d="M84 204l-12 52" stroke="#fff" stroke-width="5" opacity=".7"/><path d="M134 200h20l14 58h-22Z" fill="${INK}" opacity=".1"/>
<path d="M66 252h104l2 10H64Z" fill="${GOLD}" ${K} stroke-width="3" stroke-linejoin="round"/>
<path d="M146 262v28" ${K} stroke-width="1.5"/><circle cx="146" cy="292" r="3.5" fill="${GOLD}" ${K} stroke-width="1.5"/>`;

  const socket = `<rect x="160" y="400" width="24" height="30" rx="4" fill="${PAPER}" ${K} stroke-width="3"/><circle cx="168" cy="410" r="1.8" fill="${INK}"/><circle cx="176" cy="410" r="1.8" fill="${INK}"/><rect x="164" y="416" width="16" height="12" rx="2" fill="${INK}"/><path d="M172 428v14" ${K} stroke-width="3"/>`;

  const board = `<rect x="1040" y="166" width="250" height="166" rx="3" class="wo2" ${K} stroke-width="5"/><path d="M1045 171h240" stroke="#fff" stroke-opacity=".28" stroke-width="3"/>
<rect x="1052" y="178" width="226" height="142" fill="${CORK}" ${K} stroke-width="2.5"/><rect x="1052" y="178" width="226" height="142" fill="url(#den-ck)"/><path d="M1054 180h222l-6 5h-211v133l-5 2Z" fill="${INK}" opacity=".16"/>
${[
  [1046, 172],
  [1284, 172],
  [1046, 326],
  [1284, 326],
]
  .map(
    ([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="2.6" fill="${STEEL}" ${K} stroke-width="1.2"/>`,
  )
  .join("")}
`;

  const notes = `${polaroid(
    1064,
    190,
    -6,
    `<rect width="50" height="44" fill="${SKY}"/><circle cx="38" cy="12" r="6" fill="${GOLD}" ${K} stroke-width="1.5"/><path d="M0 32l14-14 10 10 8-6 18 14v8H0Z" fill="#6fbf62" ${K} stroke-width="1.5" stroke-linejoin="round"/>`,
    HOT,
  )}
${polaroid(
  1136,
  184,
  4,
  `<rect width="50" height="44" fill="${GOLD}"/><circle cx="25" cy="25" r="13" fill="${PAPER}" ${K} stroke-width="2"/><circle cx="20" cy="23" r="2" fill="${INK}"/><circle cx="30" cy="23" r="2" fill="${INK}"/><path d="M20 29q5 5 10 0" fill="none" ${K} stroke-width="2" stroke-linecap="round"/><path d="M6 8l3 3M44 8l-3 3M6 38l3-3" ${K} stroke-width="2" stroke-linecap="round"/>`,
  GOLD,
)}
${polaroid(
  1206,
  196,
  -3,
  `<rect width="50" height="44" fill="#8fd27a"/><path d="M25 36c-12-8-16-14-12-20 3-4 9-4 12 1 3-5 9-5 12-1 4 6 0 12-12 20Z" fill="${HOT}" ${K} stroke-width="2" stroke-linejoin="round"/><path d="M17 19a4 4 0 0 1 4-2" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
  SKY,
)}
<g transform="translate(1066 272) rotate(-4)"><rect x="3" y="4" width="54" height="40" fill="${INK}" opacity=".2"/><path d="M0 0h54v32l-8 8H0Z" fill="${GOLD}" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M46 40v-8h8" fill="#e8b54a" ${K} stroke-width="2" stroke-linejoin="round"/><path d="M8 12c8-3 14 3 22 0s10-2 16 0M8 22c6 3 12-3 18 0" fill="none" ${K} stroke-width="2.2" stroke-linecap="round"/></g>
<g transform="translate(1136 262) rotate(9)"><rect x="3" y="3" width="42" height="22" fill="${INK}" opacity=".2"/><rect width="42" height="22" fill="${HOT}" ${K} stroke-width="2.5"/><path d="M30 2v18" stroke="#fff" stroke-width="2" stroke-dasharray="2 3"/><path d="M8 7l3 4 3-4 3 4 3-4 3 4" fill="none" stroke="${PAPER}" stroke-width="2" stroke-linejoin="round"/><path d="M8 16h14" stroke="${PAPER}" stroke-width="2"/></g>
<g transform="translate(1196 270) rotate(5)"><rect x="3" y="4" width="58" height="42" fill="${INK}" opacity=".2"/><rect width="58" height="42" fill="${MINT}" ${K} stroke-width="2.5"/><rect x="7" y="8" width="9" height="9" fill="#fff" ${K} stroke-width="1.8"/><rect x="7" y="24" width="9" height="9" fill="#fff" ${K} stroke-width="1.8"/><path d="M9 12l3 3 6-7M9 28l3 3 6-7" fill="none" ${K} stroke-width="2" stroke-linecap="round"/><path d="M22 13h28M22 29h22" ${K} stroke-width="2.2" stroke-linecap="round"/><circle cx="29" cy="-1" r="5" fill="${GOLD}" ${K} stroke-width="2"/></g>
<circle cx="1094" cy="270" r="5" fill="${GOLD}" ${K} stroke-width="2"/><circle cx="1156" cy="262" r="5" fill="${MINT}" ${K} stroke-width="2"/>`;

  const shelf = `<path d="M1340 194h22l-22 30Z" class="wo2" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M1520 194h22v30Z" class="wo2" ${K} stroke-width="3" stroke-linejoin="round"/><circle cx="1345" cy="204" r="2" fill="${STEEL}" ${K} stroke-width="1"/><circle cx="1537" cy="204" r="2" fill="${STEEL}" ${K} stroke-width="1"/>
<rect x="1347" y="164" width="48" height="14" fill="#5a3a24" ${K} stroke-width="3"/><path d="M1351 168h22" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>
<path d="M1363 164v-8h16v8Z" fill="${GOLD}" ${K} stroke-width="3"/><path d="M1366 156l2-12h6l2 12Z" fill="${GOLD}" ${K} stroke-width="3" stroke-linejoin="round"/>
<path d="M1352 108h38c0 26-6 36-19 36s-19-10-19-36Z" fill="${GOLD}" ${K} stroke-width="3.5" stroke-linejoin="round"/><path d="M1352 114c-12 0-14 18 4 22M1390 114c12 0 14 18-4 22" fill="none" ${K} stroke-width="3.5" stroke-linecap="round"/>
<path d="M1376 112c0 18-2 26-8 30 12 0 18-10 18-30Z" fill="${INK}" opacity=".16"/><path d="M1359 113c0 12 2 20 6 24" fill="none" stroke="#fff" stroke-width="3.5" opacity=".65" stroke-linecap="round"/>
<path d="M1371 116l2.4 5 5.4.6-4 3.8 1 5.4-4.8-2.6-4.8 2.6 1-5.4-4-3.8 5.4-.6Z" fill="#fff6d8" ${K} stroke-width="1.5" stroke-linejoin="round"/>
<rect x="1414" y="128" width="16" height="50" fill="${HOT}" ${K} stroke-width="3"/><rect x="1430" y="136" width="18" height="42" fill="${PAPER}" ${K} stroke-width="3"/><rect x="1448" y="122" width="15" height="56" fill="${GOLD}" ${K} stroke-width="3"/>
<path d="M1414 138h16M1414 168h16M1430 146h18M1430 170h18M1448 132h15M1448 166h15" ${K} stroke-opacity=".5" stroke-width="2"/><path d="M1418 132v42M1452 128v46" stroke="#fff" stroke-opacity=".4" stroke-width="2.5"/>
<path d="M1466 178l22-48 13 6-22 48Z" fill="${SKY}" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M1478 152l11 5" ${K} stroke-opacity=".5" stroke-width="2"/>
<path d="M1512 178l-4-20h28l-4 20Z" fill="#d9774a" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M1522 158c-10-4-14-14-10-22 8 2 12 10 10 22ZM1522 158c4-10 12-14 18-12 0 8-8 12-18 12ZM1522 158c-2-12 0-20 4-26 6 6 4 16-4 26Z" fill="#7cc46a" ${K} stroke-width="2.5" stroke-linejoin="round"/>
<rect x="1318" y="178" width="236" height="16" class="wo" ${K} stroke-width="4"/><path d="M1322 182h228" stroke="#fff" stroke-opacity=".35" stroke-width="2.5"/><path d="M1360 186c30 3 60-2 100 1M1470 189c24-2 50 1 76-1" fill="none" ${K} stroke-opacity=".25" stroke-width="1.5"/>
<path d="M1506 194l6 26 8-26" fill="none" stroke="${HOT}" stroke-width="5" stroke-linejoin="round"/><path d="M1506 194l6 26 8-26" fill="none" ${K} stroke-width="1.5" stroke-linejoin="round"/><circle cx="1512" cy="228" r="9" fill="${GOLD}" ${K} stroke-width="3"/><circle cx="1512" cy="228" r="4" fill="none" ${K} stroke-opacity=".5" stroke-width="1.5"/>`;

  // The arcade stands against the wall (owner, 5 Dec: it stood out on the
  // floor in front of the party); its left side shows, narrowing to the
  // floor's vanishing point, and it casts its shadow to the right, on the
  // wall from its top to the floor. Drawn with its foot at y 620, it
  // stands back at 500 (placed, below), clear of the shelf and the medal.
  const arcade = `${shadow(1414, 620, 104, 12)}
<path d="M1352 232L1328 238V609L1352 620Z" fill="${CAB_D}" ${K} stroke-width="5" stroke-linejoin="round"/><path d="M1352 232L1328 238V609L1352 620Z" fill="url(#den-cside)"/><path d="M1349 300l-18 4v60l18-4Z" fill="${GOLD}" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M1349 372l-18 4v14l18-4Z" fill="${GOLD}" ${K} stroke-width="2" stroke-linejoin="round"/>
<rect x="1352" y="232" width="140" height="388" fill="${CAB}" ${K} stroke-width="5"/><rect x="1352" y="232" width="140" height="388" fill="url(#den-cshade)"/><path d="M1358 238v376" stroke="#fff" stroke-opacity=".16" stroke-width="5"/><path d="M1486 238v376" ${K} stroke-opacity=".25" stroke-width="4"/>
<circle cx="1422" cy="258" r="70" fill="url(#den-glow)" opacity=".6"/>
<rect x="1360" y="240" width="124" height="38" fill="${GOLD}" ${K} stroke-width="4"/><rect x="1360" y="240" width="124" height="38" fill="url(#den-htl)"/>
<path d="M1384 246l-8 14h6l-4 12 12-16h-6l4-10Z" fill="${HOT}" ${K} stroke-width="1.8" stroke-linejoin="round"/><path d="M1422 247l2.6 5.4 6 .8-4.4 4.2 1 6-5.2-2.8-5.2 2.8 1-6-4.4-4.2 6-.8Z" fill="${GOLD}" ${K} stroke-width="2" stroke-linejoin="round"/><path d="M1462 246l-8 14h6l-4 12 12-16h-6l4-10Z" fill="${HOT}" ${K} stroke-width="1.8" stroke-linejoin="round"/><circle cx="1400" cy="259" r="2.5" fill="#fff"/><circle cx="1444" cy="259" r="2.5" fill="#fff"/><path d="M1364 244h116" stroke="#fff" stroke-opacity=".6" stroke-width="2.5"/>
<path d="M1386 286h72" ${K} stroke-width="3" stroke-dasharray="4 4"/>
<path d="M1362 294h120l-6 92h-108Z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="1374" y="302" width="96" height="74" rx="6" fill="#16213a"/><rect x="1374" y="302" width="96" height="74" rx="6" fill="url(#den-csl)"/>

<path d="M1384 364h76" stroke="${MINT}" stroke-width="3" stroke-dasharray="6 6"/><circle cx="1386" cy="312" r="2" fill="#fff" opacity=".7"/><circle cx="1458" cy="316" r="1.6" fill="#fff" opacity=".6"/><circle cx="1396" cy="350" r="1.6" fill="#fff" opacity=".5"/>
<path d="M1380 306l22 0-18 22Z" fill="#fff" opacity=".12"/>
<path d="M1342 388H1502L1494 424H1350Z" fill="${PAPER}" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M1348 392h148" stroke="#fff" stroke-width="2.5"/><path d="M1350 418h144" ${K} stroke-opacity=".2" stroke-width="4"/>
<ellipse cx="1384" cy="404" rx="10" ry="4" fill="${INK}"/><path d="M1384 404l-4-18" ${K} stroke-width="4" stroke-linecap="round"/><circle cx="1379" cy="383" r="8" fill="${HOT}" ${K} stroke-width="3"/><circle cx="1376" cy="380" r="2.5" fill="#fff" opacity=".8"/>
${[
  [1428, GOLD],
  [1450, MINT],
  [1472, SKY],
]
  .map(
    ([x, c]) =>
      `<ellipse cx="${x}" cy="407" rx="7" ry="5" fill="${INK}"/><ellipse cx="${x}" cy="404" rx="7" ry="5" fill="${c}" ${K} stroke-width="2.5"/><circle cx="${Number(x) - 2}" cy="402.5" r="1.6" fill="#fff" opacity=".8"/>`,
  )
  .join("")}
<rect x="1392" y="456" width="60" height="72" rx="4" fill="${STEEL}" ${K} stroke-width="3.5"/><path d="M1396 460h52" stroke="#fff" stroke-width="2.5" opacity=".7"/>

<path d="M1400 496h44M1400 504h44" ${K} stroke-opacity=".3" stroke-width="2"/><rect x="1426" y="510" width="18" height="12" rx="2" fill="${INK}" fill-opacity=".75"/>
<path d="M1370 548h104M1370 558h104M1370 568h104" ${K} stroke-opacity=".35" stroke-width="2.5"/>
<rect x="1352" y="594" width="140" height="26" fill="${INK}"/><path d="M1360 600h124" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>`;

  // What blinks on the arcade, over its picture.
  const arcadeBlink = `<g ${moves("den-blink")}><path d="M1406 322h4v4h4v-4h12v4h4v-4h4v8h4v12h-4v4h-4v-4h-20v4h-4v-4h-4v-12h4Z" fill="${GOLD}"/></g><rect x="1412" y="332" width="4" height="4" fill="#16213a"/><rect x="1428" y="332" width="4" height="4" fill="#16213a"/><rect x="1400" y="466" width="44" height="18" rx="3" fill="${GOLD}" ${K} stroke-width="2.5" ${moves("den-blink", -0.8)}/><path d="M1413 469v12M1431 469v12" ${K} stroke-width="3" stroke-linecap="round"/>`;

  // Leaning on the rail, wheels on the floor.
  const board2 = `${shadow(1252, 478, 30, 5)}
<g transform="translate(1272 404) rotate(17)"><circle cx="-17" cy="-62" r="6" fill="${PAPER}" ${K} stroke-width="2.5"/><circle cx="17" cy="-62" r="6" fill="${PAPER}" ${K} stroke-width="2.5"/><circle cx="-17" cy="62" r="6" fill="${PAPER}" ${K} stroke-width="2.5"/><circle cx="17" cy="62" r="6" fill="${PAPER}" ${K} stroke-width="2.5"/><rect x="-14" y="-66" width="28" height="8" fill="${STEEL}" ${K} stroke-width="2"/><rect x="-14" y="58" width="28" height="8" fill="${STEEL}" ${K} stroke-width="2"/>
<rect x="-16" y="-84" width="32" height="168" rx="16" fill="${HOT}" ${K} stroke-width="4"/><path d="M-16 -18h32v14h-32ZM-16 10h32v8h-32Z" fill="${GOLD}"/><path d="M0 -50l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z" fill="${GOLD}" ${K} stroke-width="2" stroke-linejoin="round"/><path d="M-10 -70v140" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/><rect x="-16" y="-84" width="32" height="168" rx="16" fill="none" ${K} stroke-width="4"/></g>`;

  // The stage: wide enough for a party of four and their pets, alone or
  // with friends (owner, 6 Dec: the lineup stands on the rug).
  const rugShadow = `<ellipse cx="800" cy="618" rx="691" ry="111" fill="${INK}" opacity=".14"/>`;
  const rug = `<ellipse cx="800" cy="610" rx="684" ry="108" fill="${RUST}" ${K} stroke-width="5"/>
<ellipse cx="800" cy="610" rx="619" ry="91" fill="${SAND}" ${K} stroke-opacity=".3" stroke-width="2"/><ellipse cx="800" cy="610" rx="540" ry="77" fill="#d9a35a" ${K} stroke-opacity=".3" stroke-width="2"/><ellipse cx="800" cy="610" rx="414" ry="57" fill="${SAND}" ${K} stroke-opacity=".3" stroke-width="2"/>
<ellipse cx="800" cy="610" rx="652" ry="99" fill="none" stroke="${PAPER}" stroke-opacity=".7" stroke-width="2" stroke-dasharray="10 9"/><ellipse cx="800" cy="610" rx="477" ry="66" fill="none" stroke="${RUST}" stroke-opacity=".45" stroke-width="2" stroke-dasharray="10 9"/><ellipse cx="800" cy="610" rx="270" ry="34" fill="none" stroke="#d9a35a" stroke-width="3"/>
<path d="M200 584C400 548 640 530 880 530" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="5" stroke-linecap="round"/>`;

  const beanbag = `${shadow(364, 676, 116, 13)}<path d="M258 662C238 604 278 550 338 542C402 534 454 562 464 612C472 652 444 676 362 678C300 680 266 674 258 662Z" fill="${GOLD}" ${K} stroke-width="5" stroke-linejoin="round"/><path d="M258 662C238 604 278 550 338 542C402 534 454 562 464 612C472 652 444 676 362 678C300 680 266 674 258 662Z" fill="url(#den-cround)"/>
<path d="M430 568C456 590 470 630 452 660 436 674 400 678 362 678 420 664 448 630 430 568Z" fill="${INK}" opacity=".2"/><path d="M268 640C258 604 284 566 324 556" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="7" stroke-linecap="round"/>
<path d="M296 590Q350 608 420 584M300 648C330 640 370 646 400 670M362 544C352 570 354 594 360 604" fill="none" ${K} stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round"/>
<g transform="translate(352 588) rotate(-10)"><path d="M-30 -8C-30 -18 -18 -18 -10 -14H10C18 -18 30 -18 30 -8 34 8 30 18 22 18 16 18 14 10 8 8H-8C-14 10 -16 18 -22 18 -30 18 -34 8 -30 -8Z" fill="#2a2a33" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M-22 -4h10M-17 -9v10" stroke="${PAPER}" stroke-width="3"/><circle cx="14" cy="-7" r="3" fill="${HOT}"/><circle cx="20" cy="-1" r="3" fill="${MINT}"/><path d="M-6 -11h12" stroke="#fff" stroke-opacity=".3" stroke-width="2"/></g>`;

  const can = `${shadow(492, 672, 18, 4)}<path d="M480 642h24v28a12 3 0 0 1-24 0Z" fill="${HOT}" ${K} stroke-width="3"/><ellipse cx="492" cy="642" rx="12" ry="3.5" fill="${STEEL}" ${K} stroke-width="2.5"/><path d="M480 652h24M480 660h24" stroke="${PAPER}" stroke-width="3"/><path d="M485 646v22" stroke="#fff" stroke-opacity=".5" stroke-width="2.5"/>`;

  const comic = `${shadow(214, 694, 56, 6)}<g transform="translate(214 684) rotate(-6)"><path d="M-52 -10L0 -18 52 -10 48 12 0 6-48 12Z" fill="${PAPER}" ${K} stroke-width="3.5" stroke-linejoin="round"/><path d="M0 -18V6" ${K} stroke-width="2"/><path d="M-44 -6l18-3v8l-18 3ZM-22 -10l18-3v8l-18 3ZM-42 4l36-6v4l-36 6ZM6 -13l18 3v8l-18-3ZM28 -9l18 3v8l-18-3ZM6 -1l38 6v4l-38-6Z" fill="${SKY}" ${K} stroke-width="1.2"/><path d="M-22 -10l18-3v8l-18 3Z" fill="${GOLD}"/><path d="M28 -9l18 3v8l-18-3Z" fill="#ff8fb1"/></g>`;

  // Past the old box's left edge (the camera shows it with a party): a
  // framed pennant over the beanbag's corner.
  const frame = `<rect x="-300" y="160" width="150" height="118" rx="3" class="wo2" ${K} stroke-width="5"/><rect x="-288" y="172" width="126" height="94" fill="${SKY}" ${K} stroke-width="2.5"/><path d="M-270 190L-178 214L-270 246Z" fill="${HOT}" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M-262 204l40 10" stroke="${PAPER}" stroke-width="5" stroke-linecap="round"/><path d="M-284 176h118" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><circle cx="-225" cy="150" r="4" fill="${INK}"/><path d="M-225 150L-290 160M-225 150L-160 160" ${K} stroke-width="2"/>`;

  // The flags run from a nail right of the curtain rod to a nail left of the
  // shelf, above the clock and the board; nothing hangs in front of them.
  return svg(
    `${defs}
<rect class="w" ${WIDE} y="${Y0}" height="${460 - Y0}"/><rect ${WIDE} y="${Y0}" height="${340 - Y0}" fill="url(#den-cw)"/><rect ${WIDE} y="${Y0}" height="${340 - Y0}" fill="url(#den-ht)" opacity=".35"/>
${bake("wainscot", wainscot(), 0.75)}${paintSlot("oak", { ...WALL_RECT, y: 338, h: 122 })}${paintSlot("wall", WALL_RECT)}${placed(bake("socket", socket), [0, 0], [-78, -24])}
${wallShade}
${window_}
${bunting(578, 1302, 102, 7, 11)}
${wallClock(800, 226, 44)}
${bake("board", board)}${bake("notes", notes)}${placed(bake("shelf", shelf), [0, 0], [196, 0])}
${ground(`<rect class="wo" ${WIDE} y="460" height="${Y1 - 460}"/>${paintSlot("floor", FLOOR_RECT)}<rect ${WIDE} y="460" height="${Y1 - 460}" fill="url(#den-floor)"/><path d="M${X0} 460H${X1}" stroke="#3a2416" stroke-opacity=".5" stroke-width="3"/>`)}
${ground(`${rugShadow}<ellipse class="den-rug" cx="800" cy="610" rx="684" ry="108" fill="none"/>${bake("rug", rug, 0.75)}${paintSlot("light", FLOOR_RECT)}`)}${dust}
${placed(prop("lamp", lamp), [118, 522], [40, 498])}${placed(prop("skateboard", board2), [1252, 478], [1766, 478])}${placed(prop("arcade", arcade) + arcadeBlink, [1414, 620], [1610, 500], 0.72)}
${bake("frame", frame)}${pottedPlant(1900, 500, 0.8, HOT, -1.3)}
${placed(prop("comic", comic), [214, 694], [-290, 497], 0.8)}${placed(prop("beanbag", beanbag), [364, 678], [-130, 496], 0.8)}${placed(prop("can", can), [492, 672], [-28, 494], 0.85)}`,
    {
      w: "#efe2c6",
      wd: "#b8875a",
      wh: "#fff4dc",
      wo: "#9a6440",
      wo2: "#6e4229",
    },
  );
}
