/**
 * Treehouse (free): a cabin of grained planks (knots, nails, a top beam and
 * a skirting board) built round the tree's own trunk, which comes up
 * through the floor boards and out through the ceiling, roots, moss,
 * mushrooms and a carved heart on its bark, a sleepy owl in its knot hole
 * and a leafy branch reaching into the room. A round window with a bolted
 * frame looks out on hills, a cloud and a bluebird on a branch; its light
 * falls across the floor. A rope ladder hangs from the beam on two rings,
 * string lights hang in two swags from brass hooks on it (the ceiling above
 * stays plain: the top bar stands over it), a crayon drawing of the
 * treehouse is taped up high in the middle, and a shelf holds firefly jars,
 * a toadstool and books, with binoculars and a backpack on pegs under it.
 * On the floor boards: a braided rug in the middle; back by the wall
 * (behind the party, owner 4 Dec) a cushion with a book tented on it, a
 * paper plane and a crate of apples; a potted plant in the far corner. Moves
 * a little: leaves sway, the bulbs and the fireflies glow,
 * the cloud drifts; the owl and the bird sit still (owner, 8 Dec).
 */
import {
  GOLD,
  HOT,
  INK,
  K,
  LIT,
  PAPER,
  bulbs,
  floorShade,
  ground,
  placed,
  leaf,
  moves,
  n,
  plant,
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

const LEAF = ["#4f9c4b", "#5fae5a", "#7cc46a", "#8fd27a"];
const BARK = "#8b5e3c";
const SKY_GLASS = "#bfe6f5";
/** Many small dots as one path (nails, bolts), so the page stays light. */
const dots = (pts: number[][], r: number) =>
  pts
    .map(
      ([x, y]) =>
        `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`,
    )
    .join("");

/** The round window's view and its drifting cloud, painted (paint/tree.ts). */
export const TREE_VIEW: PaintRect = { x: 324, y: 194, w: 212, h: 212 };
export const TREE_CLOUD: PaintRect = { x: 404, y: 196, w: 100, h: 52 };

/**
 * The branch outside the window (a cubic: start, two handles, end), and the
 * bluebird standing on it. The bird is placed from the branch, never by its
 * own numbers (owner, 8 Dec: it hung off the branch, its legs down past
 * it): its feet end on the branch's top, where it is painted thinnest
 * (the painted pen is about 4 wide), so they grip it in ink and in paint.
 */
export const TREE_BRANCH = [
  [540, 330],
  [510, 334],
  [484, 344],
  [456, 364],
] as const;
/** A point on the branch's middle line, t from its start (0) to its end (1). */
export function branchAt(t: number) {
  const [a, b, c, d] = TREE_BRANCH,
    u = 1 - t;
  const at = (i: 0 | 1) =>
    u * u * u * a[i] +
    3 * u * u * t * b[i] +
    3 * u * t * t * c[i] +
    t * t * t * d[i];
  return { x: at(0), y: at(1) };
}
/** How far above the branch's middle line the bird's feet end. */
export const PERCH_LIFT = 1.5;
/** Where the bird's feet meet the branch. */
export const TREE_PERCH = (() => {
  const p = branchAt(0.5);
  return { x: n(p.x), y: n(p.y - PERCH_LIFT) };
})();
/** The painted bird (scenery.ts perched): its anchor and size. Its legs are
 * at x 0 to 3 and end at y 9 of its own units, so their middle lands on the
 * perch. */
export const TREE_BIRD_AT = {
  s: 1.1,
  x: n(TREE_PERCH.x - 1.5 * 1.1),
  y: n(TREE_PERCH.y - 9 * 1.1),
};
export const TREE_BIRD: PaintRect = {
  x: Math.floor(TREE_BIRD_AT.x - 22),
  y: Math.floor(TREE_BIRD_AT.y - 17),
  w: 58,
  h: 30,
};

/** The owl's knot hole in the trunk: the owl is drawn from its middle and
 * clipped to it, so it always sits inside the rim. */
export const TREE_HOLLOW = { cx: 1426, cy: 302, rx: 27, ry: 37 } as const;

export default function tree() {
  const r = rng(3);

  // The back wall: planks of uneven widths, a few darker or lighter, grain
  // that wanders, knots, a nail top and bottom on each side.
  const edges = [0];
  while (edges[edges.length - 1] < 1600)
    edges.push(
      Math.min(1600, edges[edges.length - 1] + 58 + Math.round(r() * 24)),
    );
  let dark = "",
    light = "",
    seams = "",
    grain = "",
    hi = "",
    knots = "",
    cores = "";
  const nails: number[][] = [];
  const planks = (r: () => number, edges: number[]) => {
    for (let i = 0; i < edges.length - 1; i++) {
      const a = edges[i],
        b = edges[i + 1],
        w = b - a,
        tone = r();
      if (tone < 0.3) dark += `M${a} 118h${w}v318h${-w}Z`;
      else if (tone > 0.72) light += `M${a} 118h${w}v318h${-w}Z`;
      seams += `M${a} 118V436`;
      hi += `M${a + 5} 124V430`;
      for (const f of [0.3, 0.7]) {
        const wob = 3 + r() * 5;
        grain += `M${n(a + w * f)} 118c${n(wob)} 60 ${n(-wob)} 120 0 160s${n(wob)} 100 0 158`;
      }
      nails.push([a + 9, 130], [b - 9, 130], [a + 9, 424], [b - 9, 424]);
      if (r() > 0.5) {
        const kx = a + w * (0.35 + r() * 0.3),
          ky = 170 + r() * 220;
        cores += `M${n(kx - 5)} ${n(ky)}a5 8 0 1 0 10 0a5 8 0 1 0 -10 0`;
        knots += `M${n(kx - 11)} ${n(ky)}a11 17 0 1 0 22 0a11 17 0 1 0 -22 0`;
      }
    }
  };
  planks(r, edges);
  // More planks past the old box's edges (the camera shows them with a
  // party), from their own run so the planks inside stay as they were.
  const r2 = rng(31);
  const run = (from: number, to: number) => {
    const e = [from];
    while (e[e.length - 1] < to)
      e.push(Math.min(to, e[e.length - 1] + 58 + Math.round(r2() * 24)));
    return e;
  };
  planks(r2, run(X0, 0));
  planks(r2, run(1600, X1));
  const wall = `<rect class="wo" ${WIDE} y="110" height="330"/><rect class="w" ${WIDE} y="110" height="330" opacity=".22"/>
<path d="${dark}" fill="${INK}" opacity=".1"/><path d="${light}" fill="#fff" opacity=".08"/>
<path d="${grain}" fill="none" ${K} stroke-opacity=".14" stroke-width="2"/><path d="${knots}" fill="none" ${K} stroke-opacity=".28" stroke-width="2.5"/><path d="${cores}" fill="${INK}" opacity=".32"/>
<path d="${hi}" stroke="#fff" stroke-opacity=".13" stroke-width="3"/><path d="${seams}" ${K} stroke-opacity=".5" stroke-width="3"/><path d="${dots(nails, 2.6)}" fill="${INK}" opacity=".5"/>`;

  // The ceiling: boards running toward you (plain: the top bar stands over
  // it), then the top beam the lights, the vines and the ladder hang from.
  let boards = "";
  for (let i = -12; i <= 12; i++)
    boards += `M${800 + i * 70} 92L${800 + i * 76} 0`;
  // The same boards on up to Y0, and more of them to the sides.
  const up = -Y0 / 92;
  for (let i = -18; i <= 18; i++) {
    if (Math.abs(i) > 12) boards += `M${800 + i * 70} 92L${800 + i * 76} 0`;
    boards += `M${800 + i * 76} 0L${n(800 + i * (76 + 6 * up))} ${Y0}`;
  }
  /** A twig or vine: an ink line with a colour inside. */
  const stem = (d: string, c: string) =>
    `<path d="${d}" fill="none" ${K} stroke-width="8" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
  const leafAt = ([x, y, s, c]: number[]) => leaf(x - 32 * s, y, s, LEAF[c]);
  const ceiling = `<rect class="wo2" ${WIDE} y="${Y0}" height="${110 - Y0}"/><rect ${WIDE} y="${Y0}" height="${92 - Y0}" fill="${INK}" opacity=".3"/><path d="${boards}" ${K} stroke-opacity=".4" stroke-width="3"/>
<rect ${WIDE} y="92" height="26" class="wo2" ${K} stroke-width="5"/><path d="M${X0} 98H${X1}" stroke="#fff" stroke-opacity=".2" stroke-width="3"/>${[0, -1600, 1600].map((dx) => `<path${dx ? ` transform="translate(${dx} 0)"` : ""} d="M0 108c200 3 400-3 600 0s400 3 600 0 300-2 400 0" fill="none" ${K} stroke-opacity=".25" stroke-width="2"/>`).join("")}
<rect ${WIDE} y="118" height="12" fill="${INK}" opacity=".16"/><path d="${dots(
    [-340, 60, 460, 860, 1260, 1660].map((x) => [x, 105]),
    5,
  )}" fill="#c9a46a" ${K} stroke-width="2"/>`;

  // The rope ladder, on two rings under the beam, down to the floor.
  const rungY = [150, 196, 242, 288, 334, 380, 426];
  const rope = (d: string) =>
    `<path d="${d}" fill="none" ${K} stroke-width="8" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#dcbb7e" stroke-width="4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#9a6f3a" stroke-width="4" stroke-dasharray="3 7"/>`;
  const ladder = `${shadow(206, 482, 70, 7)}${rope("M172 122C170 240 168 350 166 470")}${rope("M242 122C244 240 246 350 248 470")}<path d="M172 128a7 7 0 1 1 0-12M242 128a7 7 0 1 0 0-12" fill="none" stroke="#c9a46a" stroke-width="4"/><path d="M172 128a7 7 0 1 1 0-12M242 128a7 7 0 1 0 0-12" fill="none" ${K} stroke-width="1.5"/>
${rungY.map((y) => `<rect x="156" y="${y}" width="102" height="13" rx="3" class="wo" ${K} stroke-width="3"/>`).join("")}<path d="${rungY.map((y) => `M162 ${y + 3}h90`).join("")}" stroke="#fff" stroke-opacity=".3" stroke-width="2.5"/>
<path d="${rungY.map((y) => `M162 ${y - 4}l12 20M174 ${y - 4}l-12 20M238 ${y - 4}l12 20M250 ${y - 4}l-12 20`).join("")}" stroke="#9a6f3a" stroke-width="3"/>
<path d="M166 470c-14 2-22 8-10 12s26 0 22-6M248 470c14 2 22 8 10 12s-26 0-22-6" fill="none" ${K} stroke-width="3"/>
`;

  // The round window: a bolted frame, a cross, hills, a cloud and a bird.
  const cx = 430,
    cy = 300;
  const [b0, b1, b2, b3] = TREE_BRANCH;
  const branchD = `M${b0}C${b1} ${b2} ${b3}`;
  const view = `<clipPath id="den-tw"><circle cx="${cx}" cy="${cy}" r="104"/></clipPath><g clip-path="url(#den-tw)">
<rect x="${cx - 106}" y="${cy - 106}" width="212" height="212" fill="url(#den-sky)"/>${paintSlot("view", TREE_VIEW)}${fallback("view", `<circle cx="378" cy="236" r="46" fill="url(#den-glow)"/><circle cx="378" cy="236" r="16" fill="${GOLD}" ${K} stroke-width="3"/>`)}
<g ${moves("den-drift", -4)}>${fallback("cloud", `<path d="M420 232c-2-14 14-20 22-10 4-14 26-14 30 0 12-4 22 6 16 16h-62c-8 0-10-4-6-6Z" fill="#fff" ${K} stroke-width="3" stroke-linejoin="round"/>`)}${paintSlot("cloud", TREE_CLOUD)}</g>
${fallback(
  "view",
  `<path d="M320 334c34-26 66-24 96-12s62 8 86-6 30-8 40-2V410H320Z" fill="#a9dcb5" ${K} stroke-width="3"/><path d="M340 330c20-10 40-10 60-2" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3"/>
<path d="M320 360c10-20 36-22 48-6 12-20 40-20 52-2 12-18 38-18 50 2 12-14 32-12 42 4 8-8 18-8 30-2V410H320Z" fill="#6fb86a" ${K} stroke-width="3"/>`,
)}
<path d="${branchD}" fill="none" ${K} stroke-width="12" stroke-linecap="round"/><path d="${branchD}" fill="none" stroke="#7a5233" stroke-width="7" stroke-linecap="round"/>
${leaf(500, 354, 0.55, LEAF[2])}${leaf(458, 376, 0.5, LEAF[1])}${leaf(514, 326, 0.45, LEAF[3])}
<g><g transform="translate(${n(TREE_PERCH.x - 486)} ${n(TREE_PERCH.y - 326)})">${fallback("bird", `<path d="M466 308c0-14 10-22 22-20 12 2 16 12 14 20-2 8-12 12-24 12-8 0-12-4-12-12Z" fill="#5aa9e6" ${K} stroke-width="3"/><path d="M472 312c4 6 16 8 24 2" fill="${PAPER}" ${K} stroke-width="2"/><path d="M466 304l-8 3 8 3" fill="${GOLD}" ${K} stroke-width="2" stroke-linejoin="round"/><circle cx="474" cy="300" r="2.6" fill="${INK}"/><path d="M496 302c6-2 12 0 14 4" fill="none" ${K} stroke-width="2.5"/><path d="M482 320v6M490 320v6" ${K} stroke-width="2"/>`)}</g>${paintSlot("bird", TREE_BIRD)}</g>
<path ${LIT} d="M456 270l44-38M480 282l26-23" stroke="#fff" stroke-opacity=".34" stroke-width="7" stroke-linecap="round"/></g>`;
  const bolts = Array.from({ length: 8 }, (_, i) => [
    cx + Math.cos((i / 8) * 6.283 + 0.39) * 117,
    cy + Math.sin((i / 8) * 6.283 + 0.39) * 117,
  ]);
  const windowArt = `<circle cx="${cx + 8}" cy="${cy + 10}" r="130" fill="${INK}" opacity=".18"/><circle cx="${cx}" cy="${cy}" r="128" class="wo2" ${K} stroke-width="6"/>
<path d="M${cx - 100} ${cy - 66}A120 120 0 0 1 ${cx + 40} ${cy - 114}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/><path d="M${cx + 112} ${cy + 30}A116 116 0 0 1 ${cx - 20} ${cy + 116}" fill="none" ${K} stroke-opacity=".25" stroke-width="5" stroke-linecap="round"/>
<circle cx="${cx}" cy="${cy}" r="117" fill="none" ${K} stroke-opacity=".22" stroke-width="2"/><path d="${dots(bolts, 4.5)}" fill="#c9a46a" ${K} stroke-width="2"/>
${view}<path d="M${cx} ${cy - 106}V${cy + 106}M${cx - 106} ${cy}H${cx + 106}" ${K} stroke-width="15"/><path d="M${cx} ${cy - 106}V${cy + 106}M${cx - 106} ${cy}H${cx + 106}" stroke="var(--den-wo)" stroke-width="9"/><circle cx="${cx}" cy="${cy}" r="11" class="wo2" ${K} stroke-width="3"/>
<circle cx="${cx}" cy="${cy}" r="104" fill="none" ${K} stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="100" fill="none" stroke="${PAPER}" stroke-opacity=".5" stroke-width="3"/>`;

  // String lights in two swags between brass hooks on the beam.
  const cols = [GOLD, "#ff9d8a", PAPER, "#9fe3a8", "#ffd2a0"];
  const hooks = [330, 695, 1060];
  const lights = `${bulbs(330, 695, 122, 16, 5, cols, true)}${bulbs(695, 1060, 122, 16, 5, cols.slice(2).concat(cols.slice(0, 2)), true)}<path d="${hooks.map((x) => `M${x} 116v6a4 4 0 0 0 8 0`).join("")}" fill="none" stroke="#c9a46a" stroke-width="3"/><path d="${dots(
    hooks.map((x) => [x, 122]),
    4,
  )}" fill="${INK}"/>`;

  // A crayon drawing of the treehouse, taped up high in the middle.
  const drawing = `<g transform="rotate(-3 800 222)"><rect x="752" y="184" width="104" height="80" fill="${INK}" opacity=".18" transform="translate(5 6)"/><rect x="752" y="184" width="104" height="80" fill="${PAPER}" ${K} stroke-width="3.5"/>
<path d="M786 254c2-18 0-34 2-50" fill="none" stroke="#8b5e3c" stroke-width="6" stroke-linecap="round"/><path d="M770 214c-8-14 6-24 16-18 4-12 22-10 24 2 12-2 16 14 6 20-6 8-40 8-46-4Z" fill="#7cc46a" stroke="#4f9c4b" stroke-width="3" stroke-linejoin="round"/>
<path d="M778 224h22v14h-22Z" fill="none" stroke="${GOLD}" stroke-width="3"/><path d="M774 225l15-11 15 11" fill="none" stroke="${HOT}" stroke-width="3" stroke-linejoin="round"/>
<circle cx="834" cy="204" r="9" fill="${GOLD}" stroke="#e8a33a" stroke-width="2.5"/><path d="M834 188v-4M848 196l4-3M850 208h5M820 196l-4-3" stroke="#e8a33a" stroke-width="2.5" stroke-linecap="round"/>
<path d="M826 244c-4-6 4-10 7-4 3-6 11-2 7 4l-7 7Z" fill="${HOT}"/><path d="M760 256c30-4 60 2 88-2" fill="none" stroke="#5fae5a" stroke-width="3" stroke-linecap="round"/>
<rect x="744" y="178" width="26" height="11" fill="#f3e3a0" fill-opacity=".85" transform="rotate(-24 757 183)"/><rect x="838" y="178" width="26" height="11" fill="#f3e3a0" fill-opacity=".85" transform="rotate(22 851 183)"/></g>`;

  // The shelf: firefly jars, a toadstool, books and a pinecone; binoculars
  // and a backpack on pegs under it.
  let jars = "";
  [1094, 1146, 1198].forEach((x, k) => {
    let flies = "";
    for (let f = 0; f < 3; f++)
      flies += `<circle ${moves("den-twinkle", -(k * 3 + f) * 0.55)} cx="${n(x + 9 + r() * 26)}" cy="${n(244 + r() * 36)}" r="3.6" fill="${GOLD}"/>`;
    jars += `<circle ${moves("den-glow", -k * 0.9)} cx="${x + 22}" cy="262" r="44" fill="url(#den-glow)"/><path d="M${x} 236c0-6 4-8 8-8h28c4 0 8 2 8 8v46c0 6-4 8-8 8h-28c-4 0-8-2-8-8Z" fill="#d8f1ee" fill-opacity=".5" ${K} stroke-width="4"/>${flies}<path d="M${x + 7} 240v40" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/><rect x="${x + 3}" y="218" width="38" height="12" rx="2" class="wo2" ${K} stroke-width="3"/><path d="M${x + 2} 233h40" stroke="#c9a46a" stroke-width="3"/>`;
  });
  const shelf = `${jars}
<g transform="translate(1262 290)"><path d="M-8 0v-18h16V0Z" fill="${PAPER}" ${K} stroke-width="3"/><path d="M-24 -16c0-18 12-26 24-26s24 8 24 26Z" fill="${HOT}" ${K} stroke-width="3.5"/><path d="${dots(
    [
      [-11, -26],
      [5, -32],
      [12, -22],
    ],
    3.4,
  )}" fill="${PAPER}"/></g>
<rect x="1278" y="270" width="24" height="20" fill="#5aa9e6" ${K} stroke-width="3"/><rect x="1282" y="254" width="20" height="16" fill="${GOLD}" ${K} stroke-width="3"/><path d="M1284 262h16M1282 280h18" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>
<rect x="1076" y="290" width="230" height="14" class="wo" ${K} stroke-width="4"/><path d="M1080 294h222" stroke="#fff" stroke-opacity=".3" stroke-width="2.5"/><rect x="1084" y="304" width="214" height="7" fill="${INK}" opacity=".15"/>
<path d="M1098 304h22l-22 34ZM1262 304h22v34Z" class="wo2" ${K} stroke-width="3" stroke-linejoin="round"/><path d="${dots(
    [
      [1104, 310],
      [1278, 310],
    ],
    2.4,
  )}" fill="${INK}" opacity=".6"/>
<path d="${dots(
    [
      [1140, 352],
      [1236, 350],
    ],
    6,
  )}" class="wo2" ${K} stroke-width="3"/>
<path d="M1140 352l-18 46M1140 352l18 46" fill="none" ${K} stroke-width="3"/><g transform="translate(1140 412)"><rect x="-24" y="-18" width="20" height="34" rx="6" fill="#3a3d52" ${K} stroke-width="3"/><rect x="4" y="-18" width="20" height="34" rx="6" fill="#3a3d52" ${K} stroke-width="3"/><rect x="-6" y="-10" width="12" height="12" fill="#3a3d52" ${K} stroke-width="2.5"/><circle cx="-14" cy="12" r="6" fill="${SKY_GLASS}" ${K} stroke-width="2"/><circle cx="14" cy="12" r="6" fill="${SKY_GLASS}" ${K} stroke-width="2"/><path d="M-19 -12v16M9 -12v16" stroke="#fff" stroke-opacity=".3" stroke-width="3"/></g>
<g transform="translate(1236 362)"><path d="M-8 -2C-8 -16 8 -16 8 -2" fill="none" ${K} stroke-width="4"/><path d="M-28 26C-28 6-16-4 0-4S28 6 28 26V60C28 68 22 70 14 70H-14C-22 70-28 68-28 60Z" fill="${GOLD}" ${K} stroke-width="4"/><path d="M14 2C22 8 28 16 28 26V60C28 68 22 70 14 70H6C16 66 18 50 18 26 18 14 16 6 14 2Z" fill="${INK}" opacity=".18"/>
<path d="M-28 26C-28 6-16-4 0-4S28 6 28 26C28 36 18 40 0 40S-28 36-28 26Z" fill="${GOLD}" ${K} stroke-width="3.5"/><path d="M-28 26C-28 6-16-4 0-4S28 6 28 26C28 36 18 40 0 40S-28 36-28 26Z" fill="${INK}" opacity=".12"/><path d="M-20 10C-14 2-6 0 2 0" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/>
<path d="M-4 36h8v14h-8Z" fill="${INK}" opacity=".5"/><rect x="-7" y="44" width="14" height="10" rx="2" fill="${GOLD}" ${K} stroke-width="2"/><path d="M-18 56h36v8c0 4-2 6-6 6h-24c-4 0-6-2-6-6Z" fill="none" ${K} stroke-width="3"/><path d="M-14 60h28" ${K} stroke-opacity=".4" stroke-width="1.5" stroke-dasharray="3 3"/></g>`;

  // The trunk: through the floor and the ceiling, roots, moss, mushrooms, a
  // carved heart, a sleepy owl in the knot hole and a branch into the room.
  let fiss = "",
    plates = "";
  for (let i = 0; i < 6; i++) {
    const x = 1366 + i * 22 + r() * 8;
    fiss += `M${n(x)} ${Y0}V0c${n(-6 + r() * 12)} 90 ${n(6 - r() * 12)} 170 ${n(-3 + r() * 6)} 250s${n(4 - r() * 8)} 140 ${n(-2 + r() * 4)} 205`;
  }
  for (let i = 0; i < 14; i++) {
    const x = 1364 + r() * 120,
      y = 20 + r() * 420;
    if (Math.abs(x - 1424) < 44 && Math.abs(y - 300) < 56) continue;
    plates += `M${n(x)} ${n(y)}h${n(8 + r() * 10)}`;
  }
  const trunkD = `M1352 ${Y0}V0C1346 120 1356 300 1348 420C1344 450 1318 474 1262 490C1300 500 1346 496 1380 478C1390 486 1386 494 1378 500C1410 504 1440 498 1452 482C1460 478 1468 476 1476 476C1504 490 1540 494 1584 488C1532 476 1504 456 1502 420C1494 300 1504 120 1498 0V${Y0}Z`;
  const H = TREE_HOLLOW;
  const trunk = `${shadow(1428, 484, 160, 14)}<path d="${trunkD}" fill="${BARK}" ${K} stroke-width="6" stroke-linejoin="round"/>
<path d="M1468 ${Y0}V0C1474 120 1466 300 1472 420C1476 452 1500 474 1530 486C1550 490 1570 490 1584 488C1532 476 1504 456 1502 420C1494 300 1504 120 1498 0V${Y0}Z" fill="${INK}" opacity=".22"/><path d="M1368 ${Y0}V0C1364 120 1372 300 1366 430" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="12"/>
<path d="${fiss}" fill="none" ${K} stroke-opacity=".38" stroke-width="3" stroke-linecap="round"/><path d="${plates}" ${K} stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round"/>
<path d="M1386 476C1392 462 1398 450 1400 436M1456 480C1468 468 1476 452 1478 436" fill="none" ${K} stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/><path d="M1350 456c-14 14-36 24-66 30M1416 478c-2 8-8 14-16 20" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="3" stroke-linecap="round"/><path d="M1344 462c-6-14 8-24 20-16 6-8 20-4 20 6 4 10-4 14-14 14h-22c-2 0-4-2-4-4ZM1478 420c-2-12 10-18 18-12 4 8 2 18-6 20-6 2-12-2-12-8ZM1520 478c2-8 12-10 18-4 6-2 12 4 8 10Z" fill="#6fae5a" ${K} stroke-width="2.5"/>
<g transform="translate(1546 484)"><path d="M-3 0v-14h6V0Z" fill="${PAPER}" ${K} stroke-width="2"/><path d="M-14 -12c0-10 6-15 14-15s14 5 14 15Z" fill="${HOT}" ${K} stroke-width="2.5"/><circle cx="-4" cy="-19" r="2.4" fill="${PAPER}"/></g><g transform="translate(1566 488)"><path d="M-2 0v-10h5V0Z" fill="${PAPER}" ${K} stroke-width="2"/><path d="M-10 -8c0-8 4-11 10-11s10 3 10 11Z" fill="#e8b27a" ${K} stroke-width="2.5"/></g>
<path d="M1394 398c-6-10 6-18 12-8 6-10 18-2 12 8l-12 12Z" fill="none" stroke="#c9945f" stroke-width="4" stroke-linejoin="round"/><path d="M1394 398c-6-10 6-18 12-8 6-10 18-2 12 8l-12 12Z" fill="none" ${K} stroke-opacity=".5" stroke-width="1.5" stroke-linejoin="round"/>
<g transform="translate(${H.cx} ${H.cy})"><ellipse cy="-2" rx="${H.rx + 9}" ry="${H.ry + 9}" fill="#6b4528" ${K} stroke-width="4"/><ellipse rx="${H.rx}" ry="${H.ry}" fill="#24160d"/>
<clipPath id="den-th"><ellipse rx="${H.rx}" ry="${H.ry}"/></clipPath><g clip-path="url(#den-th)"><path d="M-26 38c-2-30 8-48 26-48s28 18 26 48Z" fill="#a7845f" ${K} stroke-width="3"/><path d="M-22 -6l4-12 8 8M22 -6l-4-12-8 8" fill="#a7845f" ${K} stroke-width="2.5" stroke-linejoin="round"/>
<circle cx="-10" cy="6" r="9" fill="${PAPER}" ${K} stroke-width="2"/><circle cx="10" cy="6" r="9" fill="${PAPER}" ${K} stroke-width="2"/><path d="M-15 7q5 4 10 0M5 7q5 4 10 0" fill="none" ${K} stroke-width="2.4" stroke-linecap="round"/><path d="M-4 12l4 7 4-7Z" fill="${GOLD}" ${K} stroke-width="1.8" stroke-linejoin="round"/><path d="M-12 28c4 3 8 3 12 0 4 3 8 3 12 0" fill="none" ${K} stroke-opacity=".4" stroke-width="2"/></g></g>
<path d="M1398 268a36 46 0 0 1 40-12" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"/>
<circle cx="1462" cy="262" r="6" fill="#fff" ${K} stroke-width="2"/><circle cx="1476" cy="240" r="4" fill="#fff" ${K} stroke-width="2"/>
<path d="M1352 196c-40-4-80-22-110-50" fill="none" ${K} stroke-width="20" stroke-linecap="round"/><path d="M1352 196c-40-4-80-22-110-50" fill="none" stroke="${BARK}" stroke-width="13" stroke-linecap="round"/><path d="M1300 182c-10-14-12-26-8-40" fill="none" ${K} stroke-width="11" stroke-linecap="round"/><path d="M1300 182c-10-14-12-26-8-40" fill="none" stroke="${BARK}" stroke-width="5" stroke-linecap="round"/><path d="M1340 186c-30-4-56-16-80-32" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="3"/>
<g ${moves("den-sway-slow", -1.9)}>${leaf(1196, 152, 0.95, LEAF[2])}${leaf(1214, 128, 0.8, LEAF[3])}${leaf(1236, 170, 0.7, LEAF[1])}</g><g ${moves("den-sway-slow", -3.2)}>${leaf(1262, 134, 0.7, LEAF[2])}${leaf(1278, 158, 0.6, LEAF[0])}</g>
<g ${moves("den-sway-slow", -2.6)}>${stem("M1498 136C1520 142 1540 156 1560 188", BARK)}${leaf(1530, 152, 0.9, LEAF[2])}${leaf(1560, 188, 0.8, LEAF[0])}</g>`;

  // Ivy down the far left corner: it comes in over the beam, never out of
  // the bare planks.
  const ivy = `<g ${moves("den-sway-slow", -1.3)}>${stem("M36 108c8 4 8 10 8 16c10 50-10 100 4 150s-6 80 2 110", "#4f9c4b")}${[
    [48, 150, 0.6, 2],
    [26, 196, 0.55, 1],
    [54, 236, 0.6, 3],
    [30, 290, 0.5, 2],
    [52, 340, 0.55, 1],
  ]
    .map(leafAt)
    .join("")}</g>`;

  // The floor: boards running to the middle, end joints, nails, a few
  // knots, the window's light, a braided rug.
  const X = (i: number, y: number) => 800 + i * (60 + (172 * (y - 460)) / 260);
  let fseams = "",
    joints = "",
    fgrain = "";
  const fnails: number[][] = [];
  for (let i = -14; i <= 14; i++)
    fseams += `M${n(X(i, 460))} 460L${n(X(i, 720))} 720`;
  // The boards on down to Y1 and out to the sides (the camera's view).
  for (let i = -20; i <= 20; i++)
    fseams += `M${n(X(i, Math.abs(i) > 14 ? 460 : 720))} ${Math.abs(i) > 14 ? 460 : 720}L${n(X(i, Y1))} ${Y1}`;
  for (let i = -14; i < 14; i++) {
    for (let k = 0; k < 2; k++) {
      const y = 474 + r() * 236,
        xa = X(i, y),
        xb = X(i + 1, y);
      if (xb < 0 || xa > 1600) continue;
      joints += `M${n(xa)} ${n(y)}H${n(xb)}`;
      const s = 1.6 + ((y - 460) / 260) * 1.6;
      fnails.push(
        [xa + (xb - xa) * 0.25, y + 3 + s],
        [xa + (xb - xa) * 0.75, y + 3 + s],
      );
    }
    const y = 480 + r() * 190;
    fgrain += `M${n(X(i + 0.35, y))} ${n(y)}L${n(X(i + 0.35, y + 34))} ${n(y + 34)}M${n(X(i + 0.65, y + 50))} ${n(y + 50)}L${n(X(i + 0.65, y + 70))} ${n(y + 70)}`;
  }
  const r3 = rng(37);
  for (let i = -20; i < 20; i++) {
    for (let k = 0; k < 3; k++) {
      const y = 474 + r3() * (Y1 - 490),
        xa = X(i, y),
        xb = X(i + 1, y);
      // Only where the old run drew none.
      if (y < 720 && i >= -14 && i < 14 && xb >= 0 && xa <= 1600) continue;
      if (xb < X0 || xa > X1) continue;
      joints += `M${n(xa)} ${n(y)}H${n(xb)}`;
      const s = 1.6 + ((y - 460) / 260) * 1.6;
      fnails.push(
        [xa + (xb - xa) * 0.25, y + 3 + s],
        [xa + (xb - xa) * 0.75, y + 3 + s],
      );
    }
    const y = 720 + r3() * (Y1 - 790);
    fgrain += `M${n(X(i + 0.35, y))} ${n(y)}L${n(X(i + 0.35, y + 34))} ${n(y + 34)}M${n(X(i + 0.65, y + 50))} ${n(y + 50)}L${n(X(i + 0.65, y + 70))} ${n(y + 70)}`;
  }
  const rings: [number, number, string][] = [
    [300, 64, GOLD],
    [262, 55, PAPER],
    [222, 46, "#e58b5a"],
    [180, 37, GOLD],
    [134, 27, PAPER],
    [88, 18, "#e58b5a"],
    [42, 9, GOLD],
  ];
  // The braided rug the party stands on (owner, 6 Dec): grown from the
  // old one round its middle, so it covers x 120 to 1480 at y 600 and
  // y 505 to 695 at x 800, its back edge clear of the props at the wall.
  const SX = 680 / 300,
    SY = 95 / 64;
  const rug = `<ellipse cx="806" cy="610" rx="${n(304 * SX)}" ry="${n(68 * SY)}" fill="${INK}" opacity=".2"/>${rings
    .map(
      ([rx, ry, c], i) =>
        `<ellipse${i ? "" : ` class="den-rug"`} cx="800" cy="600" rx="${n(rx * SX)}" ry="${n(ry * SY)}" fill="${c}" ${K} stroke-width="${i ? 2 : 5}"${i ? ` stroke-opacity=".35"` : ""}/><ellipse cx="800" cy="600" rx="${n(rx * SX - 12)}" ry="${n(ry * SY - 3)}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-dasharray="7 9"/>`,
    )
    .join(
      "",
    )}<path d="M${n(800 - 280 * SX)} ${n(600 + 10 * SY)}C${n(800 - 240 * SX)} ${n(600 + 40 * SY)} ${n(800 - 120 * SX)} ${n(600 + 62 * SY)} 800 ${n(600 + 62 * SY)}S${n(800 + 240 * SX)} ${n(600 + 40 * SY)} ${n(800 + 280 * SX)} ${n(600 + 10 * SY)}" fill="none" ${K} stroke-opacity=".2" stroke-width="10"/>`;
  // The window's light falls across the rug.
  // The round window's light on the boards, the shadow of its cross in
  // it. The sun stands left in the window, so its light lands a little to
  // the right of it, toward us.
  const sun = `<ellipse ${LIT} cx="500" cy="534" rx="118" ry="25" fill="#ffe9b0" opacity=".3"/><ellipse ${LIT} cx="500" cy="534" rx="96" ry="19" fill="#fff6d8" opacity=".22"/><path ${LIT} d="M500 510V558M384 534H616" stroke="#74472a" stroke-opacity=".3" stroke-width="6"/>`;
  const floor = `<rect class="wo2" ${WIDE} y="460" height="${Y1 - 460}"/><rect ${WIDE} y="460" height="${Y1 - 460}" fill="#fff" opacity=".07"/>
<path d="${fgrain}" stroke="#fff" stroke-opacity=".13" stroke-width="3" stroke-linecap="round"/><path d="${fseams}" ${K} stroke-opacity=".38" stroke-width="3"/><path d="${joints}" ${K} stroke-opacity=".38" stroke-width="2.5"/><path d="${dots(fnails, 2.2)}" fill="${INK}" opacity=".42"/>
<path d="M260 548a10 6 0 1 0 20 0a10 6 0 1 0 -20 0M1080 650a14 7 0 1 0 28 0a14 7 0 1 0 -28 0" fill="none" ${K} stroke-opacity=".3" stroke-width="2.5"/>
${floorShade}
<rect ${WIDE} y="436" height="24" class="wo2" ${K} stroke-width="4"/><path d="M${X0} 441H${X1}" stroke="#fff" stroke-opacity=".22" stroke-width="3"/>`;

  // A cushion with a book on it and a paper plane, a crate of apples: drawn
  // here at the front, put back by the wall (placed) behind the party; the
  // potted plant in the far corner.
  const cushion = `${shadow(360, 708, 126, 12)}<path d="M240 680C300 692 420 692 480 680C484 694 478 704 470 708C410 718 310 718 250 708C242 704 236 694 240 680Z" fill="${GOLD}" ${K} stroke-width="5" stroke-linejoin="round"/><path d="M240 680C300 692 420 692 480 680C484 694 478 704 470 708C410 718 310 718 250 708C242 704 236 694 240 680Z" fill="${INK}" opacity=".25"/>
<path d="M258 650C300 638 420 638 462 650C476 660 482 672 480 680C420 692 300 692 240 680C238 672 244 660 258 650Z" fill="${GOLD}" ${K} stroke-width="5" stroke-linejoin="round"/><path d="M360 666C340 660 310 654 290 652M360 666C380 660 410 654 430 652M360 666C340 672 300 678 276 680M360 666C380 672 420 678 446 680" fill="none" ${K} stroke-opacity=".25" stroke-width="2.5" stroke-linecap="round"/>
<path d="M270 652C310 644 410 644 450 652" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/><path d="M252 692C310 704 410 704 468 692" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2" stroke-dasharray="5 6"/><circle cx="360" cy="666" r="5" fill="${GOLD}" ${K} stroke-width="2"/>
<path d="M240 680l-12 6 4-12ZM480 680l12 6-4-12Z" fill="${GOLD}" ${K} stroke-width="2" stroke-linejoin="round"/>
<path d="M386 652L446 648L456 670L392 675Z" fill="${PAPER}" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M384 648L444 644L454 666L390 671Z" fill="#4f8fd8" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M418 650l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z" fill="${GOLD}" ${K} stroke-width="1.2" stroke-linejoin="round"/><path d="M392 652l6 14" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>
<path d="M474 702L548 682L508 714Z" fill="#fff" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M548 682L500 706L496 716" fill="none" ${K} stroke-width="2.5" stroke-linejoin="round"/>`;
  const crate = `${shadow(1214, 694, 92, 10)}<path d="M1126 596L1256 596L1290 612L1150 612Z" fill="${INK}" opacity=".55"/>
${[
  [1162, 600, HOT],
  [1194, 596, "#8fd27a"],
  [1226, 600, HOT],
  [1258, 602, HOT],
  [1210, 586, HOT],
]
  .map(
    ([x, y, c]) =>
      `<circle cx="${x}" cy="${y}" r="17" fill="${c}" ${K} stroke-width="3"/><path d="M${x} ${(y as number) - 16}c0-6 2-9 5-11" fill="none" ${K} stroke-width="2.5"/><path d="M${(x as number) - 9} ${(y as number) - 6}a10 10 0 0 1 6-6" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>`,
  )
  .join("")}
<path d="M1126 596L1150 612V692L1126 674Z" class="wo2" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M1126 622L1150 640M1126 648L1150 666" ${K} stroke-opacity=".4" stroke-width="2.5"/>
<rect x="1150" y="612" width="140" height="80" class="wo" ${K} stroke-width="5"/><path d="M1150 638H1290M1150 665H1290" ${K} stroke-opacity=".45" stroke-width="3"/><path d="M1158 618h124M1158 644h124M1158 671h124" stroke="#fff" stroke-opacity=".25" stroke-width="2.5"/><path d="M1180 626c20 2 40-2 60 0M1200 680c20 2 40-2 60 0" fill="none" ${K} stroke-opacity=".18" stroke-width="2"/>
<path d="${dots(
    [
      [1160, 625],
      [1280, 625],
      [1160, 652],
      [1280, 652],
      [1160, 679],
      [1280, 679],
    ],
    2.6,
  )}" fill="${INK}" opacity=".55"/><path d="M1262 690c4-10 18-10 22 0" fill="#4f9c4b" ${K} stroke-width="2"/>`;

  // Fireflies out of their jars, wandering.
  const motes = [
    [1120, 196],
    [1272, 214],
    [566, 388],
    [262, 420],
  ]
    .map(
      ([x, y], i) =>
        `<g ${moves("den-mote", -i * 1.9)}><circle cx="${x}" cy="${y}" r="16" fill="url(#den-glow)"/><circle cx="${x}" cy="${y}" r="3.6" fill="${GOLD}"/></g>`,
    )
    .join("");

  // Past the old box's edges (the camera shows them with a party): a
  // treasure map pinned to the left wall, and a pot of trailing ivy hung
  // from the beam on the right.
  const map = `<g transform="rotate(-4 -230 240)"><path d="M-312 186L-148 180L-142 300L-306 308Z" fill="${INK}" opacity=".16" transform="translate(6 7)"/><path d="M-312 186L-148 180L-142 300L-306 308Z" fill="${PAPER}" ${K} stroke-width="3.5" stroke-linejoin="round"/><path d="M-296 214c18-12 36-8 46 4s30 10 40-4M-290 268c20 4 40-10 56-4" fill="none" stroke="#5fae5a" stroke-width="5" stroke-linecap="round"/><path d="M-200 262c16-6 26 4 34 0" fill="none" stroke="#5aa9e6" stroke-width="6" stroke-linecap="round"/><path d="M-284 290C-262 270-236 286-220 262S-186 226-176 214" fill="none" stroke="${HOT}" stroke-width="3" stroke-dasharray="6 6" stroke-linecap="round"/><path d="M-184 204l14 14M-170 204l-14 14" stroke="${HOT}" stroke-width="5" stroke-linecap="round"/><circle cx="-282" cy="292" r="6" fill="${GOLD}" ${K} stroke-width="2"/><circle cx="-308" cy="190" r="5" fill="${HOT}" ${K} stroke-width="2"/><circle cx="-152" cy="186" r="5" fill="${HOT}" ${K} stroke-width="2"/></g>`;
  const pot = `<path d="M1800 112V196" ${K} stroke-width="3"/><circle cx="1800" cy="110" r="3.5" fill="#c9a46a" ${K} stroke-width="2"/><path d="M1800 196L1770 222M1800 196L1830 222" ${K} stroke-width="2.5"/><path d="M1764 222h72l-10 44h-52Z" fill="#c97a3d" ${K} stroke-width="4" stroke-linejoin="round"/><rect x="1758" y="216" width="84" height="12" fill="#c97a3d" ${K} stroke-width="4"/><path d="M1776 234l4 26" stroke="#fff" stroke-opacity=".35" stroke-width="4"/>
<g ${moves("den-sway-slow", -2.2)}>${stem("M1776 226c-10 40 6 80-6 120", "#4f9c4b")}${stem("M1822 226c12 30 0 60 10 92", "#4f9c4b")}${[
    [1776, 262, 0.55, 2],
    [1764, 300, 0.5, 1],
    [1774, 340, 0.5, 3],
    [1828, 254, 0.5, 1],
    [1832, 300, 0.55, 2],
    [1800, 216, 0.6, 3],
  ]
    .map(leafAt)
    .join("")}</g>`;

  return svg(
    `${ceiling}${wall}${wallShade}${ivy}${map}${pot}${windowArt}${drawing}${shelf}${lights}${ground(floor + rug + sun)}${trunk}${ladder}${placed(cushion, [360, 716], [-20, 497], 0.8)}${placed(crate, [1214, 694], [1672, 497], 0.8)}${plant(1820, 500, 0.66, "#c97a3d", -1.1)}${motes}`,
    {
      w: "#e2cfa2",
      wd: "#8a6a3c",
      wh: "#f4e8c8",
      wo: "#a06b3c",
      wo2: "#74472a",
    },
  );
}
