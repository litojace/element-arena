/**
 * Dojo (level 8): a training hall under a board ceiling and a heavy lintel
 * with brass nail covers, a carved wave transom over glowing shoji screens
 * (wooden kick plates, bamboo shadows) between dark pillars. In the middle
 * a plaster alcove with a natural post holds a hanging scroll: an ensō
 * circle and a red seal on a gold mount, an ikebana of cherry in a
 * two-glaze vase on a lacquered board on its raised floor. Red lanterns
 * hang from the lintel; on
 * the left a floor rack of bokken with two staffs leaning on the pillar, on
 * the right a bonsai on a low stand with an incense burner, and one screen
 * slid open on the garden: a stone lantern with a bird, a blossom tree and
 * the veranda, a wind chime in the opening. Tatami underfoot with dark
 * cloth borders; back by the wall on the right (behind the party, owner
 * 4 Dec), a tea set on a cushion and a taiko drum on its stand. More moves than a free den: the lanterns swing and glow, petals
 * fall from the top of the den, incense and tea steam curl up, the chime sways,
 * the screens glow as if the sun moved behind them.
 */
import {
  GOLD,
  HOT,
  INK,
  K,
  PAPER,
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

const BLOSSOM = "#ffb7c9";
const PAPER_LIT = "#fbf3df";
const blossom = (x: number, y: number, s = 1) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-8" rx="6" ry="9" fill="${BLOSSOM}" ${K} stroke-width="2" transform="rotate(${a})"/>`).join("")}<circle r="3.5" fill="${GOLD}" ${K} stroke-width="1.5"/></g>`;
/**
 * A cherry petal (owner, 8 Dec: one petal, like a real one, everywhere in
 * the dojo): an oval with the notch at its tip, near white at its base to
 * the blossom's pink, a fine deeper edge, no ink outline. Drawn about its
 * middle, painted (paint/dojo.ts), pale or pink.
 */
const PETAL = "M0 9C-6.5 5-7.5-3.5-3.2-8.6L0-6 3.2-8.6C7.5-3.5 6.5 5 0 9Z";
export const DOJO_PETAL: PaintRect = { x: -9, y: -10, w: 18, h: 20 };
const petalArt = (pale: boolean) =>
  `${fallback(pale ? "petal-pale" : "petal", `<path d="${PETAL}" fill="${pale ? "#fde3ea" : "#f6b8cb"}" stroke="#e98fae" stroke-width=".8"/><path d="M0 7.5V-3" stroke="#e98fae" stroke-opacity=".5" stroke-width=".7"/>`)}${paintSlot(pale ? "petal-pale" : "petal", DOJO_PETAL)}`;
/** A petal lying on the floor: flat, so seen foreshortened. */
const petal = (x: number, y: number, a: number, s = 2, pale = false) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${s} ${n(s * 0.55)}) rotate(${n(a)})">${petalArt(pale)}</g>`;
/** Many small dots as one path (studs, nail heads). */
const dots = (pts: number[][], r: number) =>
  pts
    .map(
      ([x, y]) =>
        `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`,
    )
    .join("");
/** A shape twice: once in a colour, once as its ink outline over it. */
const inked = (d: string, fill: string, w = 4) =>
  `<path d="${d}" fill="${fill}" ${K} stroke-width="${w}" stroke-linejoin="round"/>`;

/** One shoji panel: paper, its lattice, a wooden kick plate and frame. */
function shoji(x: number, w: number) {
  let lat = "";
  for (let g = 1; g < 4; g++) lat += `M${n(x + (w * g) / 4)} 196V396`;
  for (let g = 1; g < 5; g++) lat += `M${x} ${196 + g * 40}H${x + w}`;
  return `<rect x="${x}" y="192" width="${w}" height="244" fill="${PAPER_LIT}"/><path d="${lat}" stroke="var(--den-wo)" stroke-width="4"/><path d="${lat}" ${K} stroke-opacity=".35" stroke-width="1.5"/>
<rect x="${x}" y="396" width="${w}" height="40" class="wo" ${K} stroke-width="3"/><path d="M${x + 8} 404h${w - 16}v24h${-(w - 16)}Z" fill="none" ${K} stroke-opacity=".3" stroke-width="2"/>
<rect x="${x + 4}" y="196" width="${w - 8}" height="236" fill="none" stroke="var(--den-wo)" stroke-width="8"/><rect x="${x}" y="192" width="${w}" height="244" fill="none" ${K} stroke-width="3"/>`;
}

/**
 * The stone lantern in the garden: where its foot stands (`x`, `y`) and its
 * roof, a low gable from eave to eave (`half` either side) rising from y
 * `eave` to its apex at `apex`, the finial on top (the lantern's own units,
 * from its foot). The bird stands on the roof and is placed from it, never
 * by its own numbers (owner, 9 Dec: it stood floating off the lantern), so
 * it stays on it if the lantern moves.
 */
export const DOJO_LANTERN = {
  x: 1216,
  y: 400,
  half: 26,
  eave: -58,
  apex: -74,
} as const;
/** The roof's line (its ink's middle) at `dx` from the lantern's middle. */
export function lanternRoofAt(dx: number) {
  const L = DOJO_LANTERN;
  return L.apex + ((L.eave - L.apex) * Math.min(L.half, Math.abs(dx))) / L.half;
}
/** Where the bird's feet meet the roof: on its right slope, the bird's
 * beak clear of the finial, its feet on the roof's ink. */
export const DOJO_PERCH = (() => {
  const x = 19;
  return { x, y: n(lanternRoofAt(x) - 0.5) };
})();
/** The painted bird (scenery.ts perched): its legs are at x 0 to 3 and end
 * at y 9 of its own units, so their middle lands on the perch. */
export const DOJO_BIRD_AT = {
  s: 0.65,
  x: n(DOJO_PERCH.x - 1.5 * 0.65),
  y: n(DOJO_PERCH.y - 9 * 0.65),
};
/** The painted bird's picture, in the lantern's units (paint/dojo.ts). */
export const DOJO_BIRD: PaintRect = {
  x: Math.floor(DOJO_BIRD_AT.x - 14),
  y: Math.floor(DOJO_BIRD_AT.y - 11),
  w: 34,
  h: 20,
};
/**
 * How a falling petal keeps clear of the party, whose bodies stand from
 * --den-lane-l to --den-lane-r across the den (lobby-screen.ts measures
 * them, camera.ts denView): a petal on the left starts `before` short of
 * them (its sway and size), one on the right `after` past them (it also
 * drifts up to 90 left as it falls), so none crosses a champion (owner,
 * 8 Dec). `edge`: how far inside the den's left edge, as seen, the
 * leftmost starts (it drifts off it as it falls).
 */
export const DOJO_PETAL_LANE = { before: 55, after: 140, edge: 70 } as const;
/** The garden through the open panel, painted (paint/dojo.ts). */
export const DOJO_VIEW: PaintRect = { x: 1180, y: 192, w: 106, h: 244 };

export default function dojo() {
  // Ceiling boards, the transom's carved waves, the shoji rail.
  let boards = "";
  for (let i = -12; i <= 12; i++)
    boards += `M${800 + i * 70} 112L${800 + i * 76} 0`;
  // The same boards on up to Y0, and more of them to the sides.
  const up = -Y0 / 112;
  for (let i = -18; i <= 18; i++) {
    if (Math.abs(i) > 12) boards += `M${800 + i * 70} 112L${800 + i * 76} 0`;
    boards += `M${800 + i * 76} 0L${n(800 + i * (76 + 6 * up))} ${Y0}`;
  }
  let waves = "";
  for (let row = 0; row < 3; row++)
    for (let x = -30 - 14 * 30 + (row % 2) * 15; x < X1; x += 30) {
      const y = 184 - row * 15;
      waves += `M${x} ${y}a15 15 0 0 1 30 0M${x + 7} ${y}a8 8 0 0 1 16 0`;
    }
  const top = `${fallback("ceiling", `<rect class="wo2" ${WIDE} y="${Y0}" height="${140 - Y0}"/><rect ${WIDE} y="${Y0}" height="${112 - Y0}" fill="${INK}" opacity=".16"/><path d="${boards}" ${K} stroke-opacity=".35" stroke-width="3"/>`)}${paintSlot("ceiling", ceilingRect("dojo"))}
<rect ${WIDE} y="140" height="46" fill="${PAPER_LIT}"/><path d="${waves}" fill="none" ${K} stroke-width="6"/><path d="${waves}" fill="none" stroke="var(--den-wo)" stroke-width="3"/>
<rect ${WIDE} y="184" height="10" class="wo2" ${K} stroke-width="3"/>`;

  // The screens: four bays, one panel slid open on the garden.
  const bays = [
    [15, 270],
    [315, 230],
    [1055, 230],
    [1315, 270],
  ];
  let screens = "";
  bays.forEach(([x, w]) => {
    const half = w / 2;
    if (x === 1055) {
      screens +=
        shoji(x, half + 8) +
        `<rect x="${x + 6}" y="192" width="${half + 8}" height="244" fill="${INK}" opacity=".12"/>` +
        shoji(x + 10, half + 8);
      return;
    }
    screens += shoji(x, half) + shoji(x + half, half);
  });
  // More bays past the old box's edges (the camera shows them with a
  // party), between the pillars at -300 and 1900.
  const sideBays = [
    [-585, 270],
    [-285, 270],
    [1615, 270],
    [1915, 270],
  ];
  sideBays.forEach(
    ([x, w]) => (screens += shoji(x, w / 2) + shoji(x + w / 2, w / 2)),
  );
  const glow = [...bays, ...sideBays]
    .map(
      ([x, w], i) =>
        `<rect ${moves("den-glow", -i * 1.3)} x="${x}" y="192" width="${x === 1055 ? 135 : w}" height="204" fill="url(#den-glow)" opacity=".55"/>`,
    )
    .join("");
  // Bamboo and a plum twig, their shadows on the paper.
  const bambooAt = (x: number, h: number) =>
    `<path d="M${x} 436V${436 - h}M${x + 26} 436V${436 - h + 40}" stroke="${INK}" stroke-width="9"/><path d="M${x - 6} ${406 - h * 0.3}h12M${x - 6} ${406 - h * 0.6}h12M${x + 20} ${396 - h * 0.45}h12M${x + 20} ${396 - h * 0.75}h12" stroke="${INK}" stroke-width="5"/><path d="M${x} ${436 - h * 0.7}c20-8 34-20 44-36l-30 26ZM${x} ${436 - h * 0.5}c-22-4-38-16-48-30l32 22ZM${x + 26} ${436 - h * 0.85}c18-10 30-24 36-40l-26 32ZM${x + 26} ${436 - h * 0.35}c18-2 34-12 44-26l-32 18Z" fill="${INK}"/>`;
  const shadows = `<g opacity=".12">${bambooAt(80, 230)}${bambooAt(362, 200)}${bambooAt(1400, 220)}${bambooAt(-200, 210)}${bambooAt(1720, 230)}</g><g opacity=".1" ${moves("den-sway-slow", -1.4)}><path d="M1060 210c30 10 50 30 60 60M1090 222c8-12 20-18 30-18M1104 252c14-4 26 0 34 8" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="${dots(
    [
      [1122, 204],
      [1140, 262],
      [1120, 276],
    ],
    7,
  )}" fill="${INK}"/></g>`;

  // The garden through the open panel.
  const garden = `<clipPath id="den-gd"><rect x="1180" y="192" width="106" height="244"/></clipPath><g clip-path="url(#den-gd)">
<rect x="1180" y="192" width="106" height="244" fill="url(#den-sky)"/>${paintSlot("view", DOJO_VIEW)}${fallback(
    "view",
    `<path d="M1172 324C1196 304 1220 276 1236 262C1252 276 1276 304 1300 324Z" fill="#a9c0dc" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M1224 273C1230 268 1233 265 1236 262C1239 265 1243 268 1248 273L1243 279L1238 273L1231 280Z" fill="#fff" ${K} stroke-width="1.5" stroke-linejoin="round"/>
<path d="M1180 330c30-10 70-12 106-4V436H1180Z" fill="#7cc46a" ${K} stroke-width="3"/><path d="M1180 350h106M1180 366h106" stroke="#d8c48a" stroke-width="10"/><path d="M1180 350h106M1180 366h106" ${K} stroke-opacity=".3" stroke-width="2"/><path d="M1180 344V376M1196 344V376M1212 344V376M1228 344V376M1244 344V376M1260 344V376M1276 344V376" ${K} stroke-opacity=".35" stroke-width="2"/>
<path d="M1270 436c4-60-2-120 6-180" fill="none" ${K} stroke-width="14"/><path d="M1270 436c4-60-2-120 6-180" fill="none" stroke="#6b4a2e" stroke-width="9"/>
<path d="M1230 236c-8-26 20-40 36-24 10-20 44-16 46 8 22 6 18 40-6 40-10 14-40 16-50 2-20 6-36-12-26-26Z" fill="${BLOSSOM}" ${K} stroke-width="3"/><path d="M1246 230c10-8 22-10 34-6" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/><path d="${dots(
      [
        [1252, 248],
        [1278, 240],
        [1294, 256],
        [1240, 226],
      ],
      3,
    )}" fill="#e07a98"/>`,
  )}
<g transform="translate(${DOJO_LANTERN.x} ${DOJO_LANTERN.y})">${shadow(0, 2, 30, 5)}<path d="M-8 0V-30H8V0Z" fill="#a9a9a0" ${K} stroke-width="3"/><path d="M-20 -30h40l-4 -8h-32Z" fill="#a9a9a0" ${K} stroke-width="3"/><rect x="-12" y="-58" width="24" height="20" fill="#bdbdb2" ${K} stroke-width="3"/><path d="M-6 -52h12v10h-12Z" fill="${GOLD}" opacity=".8"/><path d="M${-DOJO_LANTERN.half} ${DOJO_LANTERN.eave}L0 ${DOJO_LANTERN.apex}L${DOJO_LANTERN.half} ${DOJO_LANTERN.eave}Z" fill="#a9a9a0" ${K} stroke-width="3" stroke-linejoin="round"/><circle cx="0" cy="${DOJO_LANTERN.apex - 4}" r="4" fill="#a9a9a0" ${K} stroke-width="2"/>
<g>${fallback("bird", `<g transform="translate(${n(DOJO_PERCH.x - 16)} ${n(DOJO_PERCH.y + 75)})"><path d="M6 -82c0-10 8-14 15-12 7 2 8 9 6 13-2 4-8 6-15 6-4 0-6-3-6-7Z" fill="#7a5a3a" ${K} stroke-width="2.5"/><path d="M10 -78c3 3 9 4 14 0" fill="${PAPER}"/><circle cx="12" cy="-86" r="1.8" fill="${INK}"/><path d="M6 -86l-5 2 5 2" fill="${GOLD}" ${K} stroke-width="1.5"/></g>`)}${paintSlot("bird", DOJO_BIRD)}</g></g>
<path d="M1180 408H1286V436H1180Z" class="wo" ${K} stroke-width="3"/><path d="M1180 416h106M1180 426h106" ${K} stroke-opacity=".3" stroke-width="2"/></g>
<rect x="1180" y="192" width="106" height="244" fill="none" ${K} stroke-width="3"/>`;

  // The alcove: plaster, a natural post, the scroll, a vase on its floor.
  const alcove = `<rect x="575" y="140" width="450" height="300" fill="#efe2c0"/><rect x="575" y="140" width="450" height="300" fill="url(#den-ht)" opacity=".28"/><path d="M575 166L600 178V424L575 440Z" fill="${INK}" opacity=".12"/><path d="M1025 166L1004 178V424L1025 440Z" fill="${INK}" opacity=".06"/>
<rect x="575" y="150" width="450" height="18" class="wo2" ${K} stroke-width="4"/><path d="M580 154h440" stroke="#fff" stroke-opacity=".2" stroke-width="3"/><rect x="575" y="168" width="450" height="10" fill="${INK}" opacity=".12"/>
<path d="M575 424H1025V440H575Z" class="wo" ${K} stroke-width="3"/><path d="M580 428h440" stroke="#fff" stroke-opacity=".3" stroke-width="3"/><rect x="575" y="440" width="450" height="20" fill="#2b1c14" ${K} stroke-width="4"/><path d="M582 445h436" stroke="#fff" stroke-opacity=".28" stroke-width="3"/>`;
  // The ensō: one brush stroke, heavy where it starts, dry where it ends.
  const arc = (a0: number, a1: number) => {
    const p = (a: number) =>
      `${n(800 + Math.cos(a) * 30)} ${n(288 + Math.sin(a) * 30)}`;
    return `M${p(a0)}A30 30 0 0 1 ${p(a1)}`;
  };
  const steps = [13, 12, 11, 9, 7, 5, 3];
  const enso =
    steps
      .map(
        (w, k) =>
          `<path d="${arc(-1.9 + k * 0.78, -1.9 + (k + 1) * 0.78 + 0.05)}" fill="none" ${K} stroke-width="${w}" stroke-linecap="round"/>`,
      )
      .join("") +
    `<path d="${arc(-1.7, 0.4)}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="7 5"/><path d="${arc(2.4, 3.2)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1" stroke-dasharray="3 3"/>`;
  const scroll = `<path d="M800 172l-40 22M800 172l40 22" ${K} stroke-width="2.5"/><circle cx="800" cy="172" r="4" fill="${GOLD}" ${K} stroke-width="2"/>
<rect x="740" y="202" width="126" height="176" fill="${INK}" opacity=".16" transform="translate(6 6)"/><rect x="734" y="200" width="132" height="174" fill="#c9b98a" ${K} stroke-width="3"/><rect x="734" y="200" width="132" height="30" fill="${GOLD}" ${K} stroke-width="2.5"/><rect x="734" y="344" width="132" height="30" fill="${GOLD}" ${K} stroke-width="2.5"/><path d="M734 200h132v30h-132ZM734 344h132v30h-132Z" fill="${INK}" opacity=".12"/>
<rect x="750" y="230" width="100" height="114" fill="${PAPER}" ${K} stroke-width="2"/><rect x="750" y="230" width="100" height="114" fill="url(#den-ht)" opacity=".3"/><path d="M750 230h100M750 344h100" stroke="${GOLD}" stroke-width="4"/>
<path d="M776 200v28M824 200v28" stroke="#c9b98a" stroke-width="7"/><path d="M772 200v28M780 200v28M820 200v28M828 200v28M772 228h8M820 228h8" ${K} stroke-width="1.5"/>
${enso}<rect x="830" y="318" width="10" height="12" fill="${HOT}"/><rect x="832.5" y="320.5" width="5" height="7" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/>
<rect x="728" y="192" width="144" height="10" rx="3" class="wo2" ${K} stroke-width="3"/><rect x="730" y="372" width="140" height="12" rx="4" class="wo2" ${K} stroke-width="3"/><path d="M718 370h12v16h-12ZM870 370h12v16h-12Z" fill="${INK}"/><path d="M718 372h12M870 372h12" stroke="${GOLD}" stroke-width="2.5"/>`;
  // The alcove's flowers (owner, 9 Dec: "thiết kế chậu hoa đẹp hơn"): an
  // ikebana of cherry in a two-glaze vase, indigo under a celadon glaze run
  // down from the lip, a gold kintsugi seam, a stamped blossom; it stands
  // on a lacquered board. Two branches in the classic asymmetry, one tall
  // and leaning right, one low and reaching left, with open flowers, buds
  // and new leaves, and two petals fallen on the board.
  const bud = (x: number, y: number, a: number) =>
    `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0c-4-3-4-9 0-12 4 3 4 9 0 12Z" fill="#f7a8bf" ${K} stroke-width="1.5"/><path d="M-2.5-1.5 0 2l2.5-3.5" fill="#7cc46a" ${K} stroke-width="1.2" stroke-linejoin="round"/></g>`;
  const leafAt = (x: number, y: number, a: number, s = 1) =>
    `<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0c5-6 14-7 20-3-5 6-14 7-20 3Z" fill="#8fd07a" ${K} stroke-width="1.6"/>`;
  const BRANCH =
    "M0 -64c0-12 4-22 12-32s14-26 14-40M-2 -64c-10-4-22-6-32-4s-20 2-28-4M12 -96c8-2 16-6 20-14";
  const vase = `<g transform="translate(972 424)">${shadow(0, 2, 34, 4)}
<path d="M-32 -2c0-5 4-7 9-7h46c5 0 9 2 9 7v2h-64Z" fill="#5b2a1f" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M-26 -6h52" stroke="#fff" stroke-opacity=".28" stroke-width="2" stroke-linecap="round"/>
${petal(-22, -10, 30, 0.75)}${petal(23, -10, 150, 0.7, true)}
<path d="M-9 -9h18l-1 -4h-16Z" fill="#2b3f66" ${K} stroke-width="2.5" stroke-linejoin="round"/>
<path d="M-8 -13c-12-4-17-14-16-24 1-8 7-13 14-15 2-3 2-6 0-9l-3-4h26l-3 4c-2 3-2 6 0 9 7 2 13 7 14 15 1 10-4 20-16 24Z" fill="#3a5a92" ${K} stroke-width="3" stroke-linejoin="round"/>
<path d="M-11 -65h22l-3 4c-2 3-2 6 0 9 6 2 11 5 13 10-4 5-6-1-9 3-3 5-6-3-9 1s-5 6-8 1c-3-4-5 3-9-1-3-3-6 3-10-1 2-6 7-11 13-13 2-3 2-6 0-9Z" fill="#9fd3bd"/>
<path d="M-11 -65h22l-3 4c-2 3-2 6 0 9 7 2 13 7 14 15 1 10-4 20-16 24h-16c-12-4-17-14-16-24 1-8 7-13 14-15 2-3 2-6 0-9Z" fill="none" ${K} stroke-width="3" stroke-linejoin="round"/>
<path d="M-12 -66h24" ${K} stroke-width="3" stroke-linecap="round"/>
<path d="M-17 -40c-2 7 0 15 5 20" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/><path d="M-4 -60v6" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>
<path d="M12 -45c-3 4 1 7-1 11s2 6 0 11" fill="none" stroke="${GOLD}" stroke-width="1.6" stroke-linecap="round"/>
<g transform="translate(-2 -30) scale(.55)" opacity=".85">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-7" rx="4.5" ry="7" fill="#dfe9f7" transform="rotate(${a})"/>`).join("")}<circle r="3" fill="${GOLD}"/></g>
<path d="${BRANCH}" fill="none" ${K} stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="${BRANCH}" fill="none" stroke="#5a3a24" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
${leafAt(6, -78, -40)}${leafAt(-44, -66, 150, 0.85)}${leafAt(26, -124, -70, 0.8)}
${bud(34, -110, 40)}${bud(-62, -69, -70)}${bud(22, -140, 10)}
${blossom(24, -138, 0.95)}${blossom(14, -100, 0.8)}${blossom(-36, -70, 0.85)}${blossom(-56, -72, 0.6)}${blossom(4, -66, 0.55)}</g>`;

  // Pillars (one natural, by the alcove), the lintel, its brass caps.
  const pillar = (x: number) =>
    `<rect x="${x - 15}" y="112" width="30" height="348" class="wo2" ${K} stroke-width="4"/><rect x="${x + 4}" y="116" width="6" height="340" fill="#fff" opacity=".18"/><rect x="${x - 11}" y="116" width="8" height="340" fill="${INK}" opacity=".18"/>`;
  const post = `<path d="M1028 112c-4 80 4 170-2 260-2 30 2 60 0 88h32c-2-40 4-70 0-110-4-80 4-160 0-238Z" fill="#b98a5e" ${K} stroke-width="4"/><path d="M1048 120c2 80-4 160 2 250" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="5"/><path d="M1036 190c4-6 10-6 12 2M1034 320c6-4 10-2 12 4M1040 250c-2 10-2 20 0 30" fill="none" ${K} stroke-opacity=".4" stroke-width="2.5"/><path d="M1030 130c-2 60 2 120-2 200" fill="none" ${K} stroke-opacity=".18" stroke-width="5"/>`;
  const caps = [-300, 300, 560, 1040, 1300, 1900].map((x) => [x, 126]);
  const lintel = `<rect ${WIDE} y="112" height="28" class="wo" ${K} stroke-width="5"/><path d="M${X0} 118H${X1}" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>${[0, -1600, 1600].map((dx) => `<path${dx ? ` transform="translate(${dx} 0)"` : ""} d="M0 128c260 3 520-3 800 0s540 3 800 0" fill="none" ${K} stroke-opacity=".2" stroke-width="2"/>`).join("")}<rect ${WIDE} y="140" height="8" fill="${INK}" opacity=".18"/>
<path d="${dots(caps, 8)}" fill="${GOLD}" ${K} stroke-width="2.5"/><path d="${dots(caps, 3)}" fill="#c98a2a"/>`;

  // Lanterns on hooks under the lintel; a wind chime in the garden opening.
  const lantern = (x: number, delay: number) =>
    `<path d="M${x - 6} 140h12v6h-12Z" fill="${GOLD}" ${K} stroke-width="2"/><g ${moves("den-sway", delay)}><path d="M${x} 144V180" ${K} stroke-width="3"/><circle ${moves("den-glow", delay)} cx="${x}" cy="236" r="96" fill="url(#den-glow)"/><rect x="${x - 22}" y="178" width="44" height="12" rx="2" fill="${INK}"/><path d="M${x - 18} 182h36" stroke="${GOLD}" stroke-width="2"/>
<path d="M${x} 188c34 0 48 22 48 48s-14 48-48 48-48-22-48-48 14-48 48-48Z" fill="${HOT}" ${K} stroke-width="4"/><path d="M${x + 8} 190c30 6 38 26 38 46s-8 40-38 46c18-12 22-30 22-46s-4-34-22-46Z" fill="${INK}" opacity=".18"/>
<path d="M${x - 44} 214h88M${x - 48} 236h96M${x - 44} 258h88" ${K} stroke-opacity=".4" stroke-width="2.5"/><path d="M${x - 12} 190c-14 12-18 30-18 46s4 34 18 46M${x + 12} 190c14 12 18 30 18 46s-4 34-18 46" fill="none" ${K} stroke-opacity=".25" stroke-width="2"/>
<ellipse cx="${x - 22}" cy="216" rx="8" ry="16" fill="#fff" opacity=".4"/><rect x="${x - 18}" y="282" width="36" height="10" rx="2" fill="${INK}"/><path d="M${x} 292v14" ${K} stroke-width="3"/><path d="M${x - 7} 306h14l-3 28h-8Z" fill="${GOLD}" ${K} stroke-width="2"/><path d="M${x - 3} 312v18M${x + 2} 312v18" ${K} stroke-opacity=".35" stroke-width="1.5"/></g>`;
  const chime = `<g ${moves("den-sway", -0.9)}><path d="M1250 140V172" ${K} stroke-width="2"/><path d="M1236 192c0-14 6-20 14-20s14 6 14 20Z" fill="#cdeef0" fill-opacity=".85" ${K} stroke-width="3"/><path d="M1240 186c2-6 6-9 10-10" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/><path d="M1250 192v18" ${K} stroke-width="1.5"/><path d="M1243 210h14v34h-14Z" fill="${PAPER}" ${K} stroke-width="2"/><path d="M1246 218h8M1246 226h8" stroke="${GOLD}" stroke-width="2"/></g>`;

  // Left: a floor rack of bokken, two staffs leaning on the pillar.
  const bokken = (y: number) =>
    `<path d="M336 ${y}c60-6 130-8 200-2" fill="none" ${K} stroke-width="11" stroke-linecap="round"/><path d="M336 ${y}c60-6 130-8 200-2" fill="none" stroke="#d9b27c" stroke-width="6" stroke-linecap="round"/><path d="M344 ${y - 2}c40-4 70-5 100-5" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2"/><ellipse cx="456" cy="${y - 4}" rx="5" ry="10" fill="${INK}"/><path d="M462 ${y - 4}c24 0 50 1 72 2" fill="none" stroke="#3a2a22" stroke-width="7" stroke-linecap="round"/>`;
  const rack = `${shadow(430, 470, 120, 9)}<path d="M296 196L326 470M318 190L346 470" ${K} stroke-width="12" stroke-linecap="round"/><path d="M296 196L326 470" stroke="#c9945f" stroke-width="7" stroke-linecap="round"/><path d="M318 190L346 470" stroke="#a87048" stroke-width="7" stroke-linecap="round"/><path d="M298 214l4 40M320 208l4 40" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
${inked("M356 340h14v124h-14ZM508 340h14v124h-14Z", "var(--den-wo2)", 3.5)}${inked("M340 460h48v10h-48ZM490 460h48v10h-48Z", "var(--den-wo2)", 3)}<path d="M366 344v116M518 344v116" stroke="#fff" stroke-opacity=".22" stroke-width="2.5"/>
${[364, 398, 432].map((y) => `<path d="M352 ${y + 8}h22M504 ${y + 8}h22" ${K} stroke-width="6" stroke-linecap="round"/>`).join("")}${[362, 396, 430].map(bokken).join("")}`;

  // Right: a bonsai on a low stand, an incense burner beside it.
  const bonsai = `${shadow(1112, 470, 76, 8)}${inked("M1048 418h128v12h-128Z", "var(--den-wo)", 3.5)}${inked("M1056 430h10v38h-10ZM1158 430h10v38h-10Z", "var(--den-wo2)", 3)}<path d="M1052 421h120" stroke="#fff" stroke-opacity=".3" stroke-width="2.5"/>
${inked("M1082 400h64l-6 18h-52Z", "#3e5f8a", 3.5)}<path d="M1080 400h68" ${K} stroke-width="4"/><path d="M1090 404l4 10" stroke="#fff" stroke-opacity=".4" stroke-width="3"/>
<path d="M1112 400c-6-16 6-26 0-40s-14-18-26-20M1110 372c12-8 24-8 36-20M1104 350c4-12 14-16 10-28" fill="none" ${K} stroke-width="10" stroke-linecap="round"/><path d="M1112 400c-6-16 6-26 0-40s-14-18-26-20M1110 372c12-8 24-8 36-20M1104 350c4-12 14-16 10-28" fill="none" stroke="#6b4a2e" stroke-width="5" stroke-linecap="round"/>
${inked("M1056 340c-4-12 10-20 22-14 6-10 24-10 28 2 10 0 14 12 6 18h-50c-6 0-8-2-6-6Z", "#4f9c4b", 3.5)}${inked("M1124 352c-2-12 12-18 22-12 8-8 22-4 22 6 8 2 8 14-2 16h-38c-4 0-6-4-4-10Z", "#5fae5a", 3.5)}${inked("M1086 318c-4-14 12-24 24-16 8-10 26-8 28 4 10 2 10 16 0 18h-46c-6 0-8-2-6-6Z", "#7cc46a", 3.5)}
<path d="M1068 330c8-4 18-4 26 0M1098 308c8-4 18-4 26 0M1136 344c6-3 14-3 20 0" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>
<g transform="translate(1160 418)"><path d="M-10 0c-2-8 0-14 10-14s12 6 10 14Z" fill="#3a3a52" ${K} stroke-width="2.5"/><path d="M-12 -14h24" ${K} stroke-width="3"/><path d="M-2 -14v-26M3 -14v-20" ${K} stroke-width="1.8"/><circle cx="-2" cy="-40" r="2.5" fill="${HOT}"/><circle cx="3" cy="-34" r="2.5" fill="${HOT}"/>
<g ${moves("den-smoke")}><path d="M-2 -46c-8-12 6-18-2-30s8-20 0-32" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/></g><g ${moves("den-smoke", -2.2)}><path d="M3 -40c8-10-4-18 3-28s-6-18 2-28" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/></g></g>`;

  // Tatami: mats toward the middle, dark cloth borders, staggered joints.
  const X = (i: number, y: number) => 800 + i * (140 + (340 * (y - 460)) / 260);
  let heri = "",
    trim = "",
    joints = "",
    sheen = "",
    weave = "";
  for (let i = -6; i <= 6; i++) {
    const a0 = X(i, 460),
      a1 = X(i, 720);
    heri += `M${n(a0 - 3)} 460L${n(a0 + 3)} 460L${n(a1 + 9)} 720L${n(a1 - 9)} 720Z`;
    trim += `M${n(a0)} 460L${n(a1)} 720`;
  }
  // The mats on down to Y1 and out to the sides (the camera's view).
  const wY = 3 + (6 * (Y1 - 460)) / 260;
  for (let i = -9; i <= 9; i++) {
    const out = Math.abs(i) > 6,
      y0 = out ? 460 : 720,
      a0 = X(i, y0),
      w0 = out ? 3 : 9,
      a1 = X(i, Y1);
    heri += `M${n(a0 - w0)} ${y0}L${n(a0 + w0)} ${y0}L${n(a1 + wY)} ${Y1}L${n(a1 - wY)} ${Y1}Z`;
    trim += `M${n(a0)} ${y0}L${n(a1)} ${Y1}`;
  }
  for (let i = -9; i < 9; i++) {
    const out = i < -6 || i >= 6;
    const ys = (i % 2 ? [585, 790, 960] : [532, 650, 860]).filter(
      (y) => out || y > 720,
    );
    ys.forEach((y) => (joints += `M${n(X(i, y))} ${y}L${n(X(i + 1, y))} ${y}`));
    if (!out) continue;
    const [y0, y1] = i % 2 ? [585, 790] : [532, 650];
    sheen += `M${n(X(i, y0))} ${y0}L${n(X(i + 1, y0))} ${y0}L${n(X(i + 1, y1))} ${y1}L${n(X(i, y1))} ${y1}Z`;
  }
  for (let i = -6; i < 6; i++) {
    const ys = i % 2 ? [585] : [532, 650];
    ys.forEach((y) => (joints += `M${n(X(i, y))} ${y}L${n(X(i + 1, y))} ${y}`));
    const [y0, y1] = i % 2 ? [585, 720] : [532, 650];
    sheen += `M${n(X(i, y0))} ${y0}L${n(X(i + 1, y0))} ${y0}L${n(X(i + 1, y1))} ${y1}L${n(X(i, y1))} ${y1}Z`;
  }
  // The training mat the party stands on (owner, 6 Dec): fresh tatami
  // inside an indigo cloth border with a gold trim, from y 505 (clear of
  // the props at the wall) to 705, x 130 to 1470 at y 600.
  const mx = (t: number, y: number) =>
    n(800 + t * (580 + ((y - 505) / 200) * 190));
  const quad = (t: number, ya: number, yb: number) =>
    `M${mx(-t, ya)} ${ya}H${mx(t, ya)}L${mx(t, yb)} ${yb}H${mx(-t, yb)}Z`;
  let mweave = "",
    mseams = "";
  for (let y = 530; y < 684; y += 8)
    mweave += `M${mx(-0.92, y)} ${y}H${mx(0.92, y)}`;
  for (const t of [-0.46, 0, 0.46])
    mseams += `M${mx(t, 524)} 524L${mx(t, 686)} 686`;
  mseams += `M${mx(-0.92, 605)} 605H${mx(0.92, 605)}`;
  const mat = `<path d="${quad(1, 505, 705)}" fill="${INK}" opacity=".18" transform="translate(6 8)"/><path class="den-rug" d="${quad(1, 505, 705)}" fill="#2f3d6e" ${K} stroke-width="5" stroke-linejoin="round"/><path d="${quad(0.97, 512, 698)}" fill="none" stroke="${GOLD}" stroke-opacity=".7" stroke-width="2" stroke-dasharray="6 6"/><path d="${quad(0.92, 524, 686)}" fill="#d8cf94" ${K} stroke-width="3" stroke-linejoin="round"/><path d="${mweave}" stroke="#8a7a3a" stroke-opacity=".2" stroke-width="1.5"/><path d="${mseams}" ${K} stroke-opacity=".35" stroke-width="3"/><path d="M${mx(-0.9, 528)} 528H${mx(0.9, 528)}" stroke="#fff" stroke-opacity=".4" stroke-width="3"/>`;
  for (let y = 468; y < Y1; y += 8) weave += `M${X0} ${y}H${X1}`;
  const floor = `<rect ${WIDE} y="460" height="${Y1 - 460}" fill="#cfc48a"/><rect ${WIDE} y="460" height="${Y1 - 460}" class="w" opacity=".16"/><path d="${weave}" stroke="#8a7a3a" stroke-opacity=".16" stroke-width="1.5"/><path d="${sheen}" fill="#fff" opacity=".1"/>
<path d="${joints}" ${K} stroke-opacity=".4" stroke-width="3"/><path d="${heri}" fill="#2c3a2c"/><path d="${trim}" stroke="${GOLD}" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="4 6"/>${floorShade}${mat}`;

  // Tea on a cushion and the taiko on its stand: drawn at the front, put
  // back by the wall on the right (placed), behind the party.
  const tea = `${shadow(306, 690, 120, 12)}${inked("M206 676C280 684 340 684 414 676C416 684 414 690 408 694C340 702 280 702 212 694C206 690 204 684 206 676Z", "#2f3d6e", 4)}${inked("M226 632C290 626 330 626 390 632C402 648 410 662 414 676C340 684 280 684 206 676C210 662 216 648 226 632Z", "#3d4f8a", 4.5)}<path d="M234 640C290 634 330 634 384 640C394 652 400 662 402 670C340 676 280 676 218 670C222 660 226 650 234 640Z" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-dasharray="5 6"/><path d="M234 635C290 630 330 630 384 635" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/><path d="M206 676l-12 5 5-11ZM414 676l12 5-5-11Z" fill="${GOLD}" ${K} stroke-width="2" stroke-linejoin="round"/>
${inked("M238 662L376 662V668H238Z", "var(--den-wo2)", 3)}${inked("M246 640L366 640L376 662L238 662Z", "var(--den-wo)", 3)}<path d="M250 644h112" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><path d="M262 654c30-2 60 2 96 0" fill="none" ${K} stroke-opacity=".18" stroke-width="1.5"/>
<g transform="translate(278 650)"><path d="M-18 0c-4-18 6-28 18-28s22 10 18 28Z" fill="#3a3a4a" ${K} stroke-width="3"/><path d="M16 -14l14-6" ${K} stroke-width="6" stroke-linecap="round"/><path d="M-18 -16l-10-6" ${K} stroke-width="4" stroke-linecap="round"/><path d="M-10 -28h20" ${K} stroke-width="3"/><circle cx="0" cy="-31" r="3" fill="#3a3a4a" ${K} stroke-width="2"/><path d="M-10 -20c-2 6-2 12 0 16" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/><path d="M-12 -8h24" stroke="${GOLD}" stroke-opacity=".7" stroke-width="2"/></g>
${[322, 350]
  .map(
    (x, i) =>
      `<path d="M${x - 9} 642l2 14h14l2-14Z" fill="${PAPER}" ${K} stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="${x}" cy="642" rx="9" ry="3" fill="#8fbf5a" ${K} stroke-width="2"/><g ${moves("den-steam", -i * 1.3)}><path d="M${x - 2} 634c-6-8 6-12 0-20" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>`,
  )
  .join("")}`;
  const studs = (y: number, rx: number) =>
    Array.from({ length: 11 }, (_, i) => [
      1470 + Math.cos(Math.PI * (0.08 + (0.84 * i) / 10)) * rx,
      y + Math.sin(Math.PI * (0.08 + (0.84 * i) / 10)) * rx * 0.25,
    ]);
  const taiko = `${shadow(1470, 704, 120, 14)}${inked("M1396 640L1372 706M1544 640L1568 706M1410 646L1416 706M1530 646L1524 706", "none", 9)}<path d="M1396 640L1372 706M1544 640L1568 706" stroke="var(--den-wo2)" stroke-width="5"/><path d="M1410 646L1416 706M1530 646L1524 706" stroke="var(--den-wo)" stroke-width="5"/>
<path d="M1386 566c-12 28-12 56 4 84h160c16-28 16-56 4-84Z" fill="${HOT}" ${K} stroke-width="5" stroke-linejoin="round"/><path d="M1500 566c14 28 14 56 0 84h50c16-28 16-56 4-84Z" fill="${INK}" opacity=".2"/><path d="M1400 576c-6 22-6 44 2 64" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="6" stroke-linecap="round"/>
<path d="M1376 608c40 10 148 10 188 0" fill="none" ${K} stroke-opacity=".35" stroke-width="2.5"/><path d="M1420 568c-4 28-4 58 2 82M1470 568v82M1520 568c4 28 4 58-2 82" fill="none" ${K} stroke-opacity=".2" stroke-width="2"/>
<path d="M1456 612c0-8 28-8 28 0v14c0 8-28 8-28 0Z" fill="${GOLD}" ${K} stroke-width="3"/><path d="M1462 618h16" ${K} stroke-opacity=".4" stroke-width="2"/>
<ellipse cx="1470" cy="650" rx="80" ry="20" fill="none" ${K} stroke-width="4"/><path d="${dots(studs(650, 78), 3)}" fill="${INK}"/>
<ellipse cx="1470" cy="566" rx="86" ry="22" fill="${PAPER}" ${K} stroke-width="5"/><ellipse cx="1470" cy="566" rx="64" ry="15" fill="none" ${K} stroke-opacity=".18" stroke-width="2"/><path d="M1462 560c4-6 14-6 16 0s-6 10-12 8M1484 566c-4 6-12 8-18 4" fill="none" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/><path d="${dots(studs(566, 84), 3)}" fill="${INK}"/>
<path d="M1420 540l92 40M1430 528l96 36" ${K} stroke-width="10" stroke-linecap="round"/><path d="M1420 540l92 40M1430 528l96 36" stroke="#d9b27c" stroke-width="5" stroke-linecap="round"/>`;

  // Far left: a chest of drawers with a folded gi, its belt and a daruma;
  // sandals on the mat. Far right: a paper floor lamp.
  const handles = [
    [118, 374],
    [202, 374],
    [160, 430],
  ];
  const tansu = `${shadow(160, 468, 100, 8)}${inked("M70 340H250V464H70Z", "var(--den-wo2)", 5)}${inked("M62 330H258V342H62Z", "var(--den-wo)", 4)}<path d="M66 334h188" stroke="#fff" stroke-opacity=".3" stroke-width="2.5"/>
<path d="M80 350h76v44h-76ZM164 350h76v44h-76ZM80 402h160v52h-160Z" fill="#fff" fill-opacity=".06" ${K} stroke-width="3"/><path d="M84 354h68M168 354h68M84 406h152" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>
<path d="M70 352h10v-10M250 352h-10v-10M70 452h10v12M250 452h-10v12" fill="none" ${K} stroke-width="4"/>
<path d="${dots(handles, 6)}" fill="${INK}" opacity=".85"/><path d="${handles.map(([x, y]) => `M${x - 8} ${y + 2}a8 8 0 0 0 16 0`).join("")}" fill="none" stroke="${GOLD}" stroke-width="3"/>
<path d="M92 330c0-12 4-16 14-16h84c10 0 14 4 14 16Z" fill="${PAPER}" ${K} stroke-width="3"/><path d="M98 322h100" ${K} stroke-opacity=".25" stroke-width="2"/><path d="M136 314h14v16h-14Z" fill="${GOLD}" ${K} stroke-width="2.5"/><path d="M138 330l-6 26M148 330l6 22" ${K} stroke-width="7" stroke-linecap="round"/><path d="M138 330l-6 26M148 330l6 22" stroke="${GOLD}" stroke-width="3.5" stroke-linecap="round"/>
<g transform="translate(228 330)"><path d="M-16 0c-6-8-6-22 0-30 8-10 24-10 32 0 6 8 6 22 0 30Z" fill="${HOT}" ${K} stroke-width="3"/><path d="M-9 -24c0-6 4-8 9-8s9 2 9 8-4 10-9 10-9-4-9-10Z" fill="${PAPER}" ${K} stroke-width="2"/><circle cx="-4" cy="-24" r="2.4" fill="${INK}"/><circle cx="4" cy="-24" r="2.4" fill="none" ${K} stroke-width="1.5"/><path d="M-12 -8c6 4 18 4 24 0" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/><path d="M-12 -18c-2 6-2 10 0 14" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" stroke-linecap="round"/></g>
${[
  [124, 490, -8],
  [168, 496, 6],
]
  .map(
    ([x, y, a]) =>
      `<g transform="rotate(${a} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="15" ry="7" fill="#d9b27c" ${K} stroke-width="3"/><path d="M${x - 9} ${y + 1}c4-8 14-8 18 0M${x} ${y - 6}v4" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/></g>`,
  )
  .join("")}`;
  const andon = `${shadow(1440, 468, 52, 6)}<circle ${moves("den-glow", -0.7)} cx="1440" cy="396" r="80" fill="url(#den-glow)"/>
<path d="M1406 452l-6 16M1474 452l6 16" ${K} stroke-width="6" stroke-linecap="round"/><rect x="1406" y="346" width="68" height="104" fill="#fff4d6" ${K} stroke-width="4"/><path d="M1406 380h68M1406 414h68M1440 346v104" stroke="var(--den-wo)" stroke-width="3"/><path d="M1406 380h68M1406 414h68M1440 346v104" ${K} stroke-opacity=".35" stroke-width="1.2"/>
<path d="M1458 350h12v96h-12Z" fill="${INK}" opacity=".1"/><rect x="1400" y="338" width="80" height="10" class="wo2" ${K} stroke-width="3"/><rect x="1400" y="448" width="80" height="10" class="wo2" ${K} stroke-width="3"/><path d="M1420 338v-18h40v18" fill="none" ${K} stroke-width="4"/><path d="M1420 338v-18h40v18" fill="none" stroke="var(--den-wo)" stroke-width="1.5"/>`;

  // Petals fall from the very top of the den as seen, across its width
  // (owner, 9 Dec: "cho những cánh đào rơi từ trên cùng của den xuống"),
  // fluttering (sway, a slow turn, the flip of a petal showing its edge),
  // land on the floor by the wall, lie there about 5 s, fade, and fall
  // again (owner, 8 Dec: "vừa chạm đất, nằm đó khoảng 5s xong tự biến
  // mất"). What the stage shows of the den changes with the screen and the
  // party (a party of four pulls the camera back, camera.ts), so a petal
  // starts from what it shows (--den-left, --den-width, --den-top, set on
  // .den-petals by index.ts), not from fixed numbers: --x0 where it starts
  // across, --fl where it lands. Five fall either side of the party
  // (DOJO_PETAL_LANE: where it stands, as the Lobby lays it out), out to
  // the den's edges as seen, so none crosses a champion (owner, 8 Dec);
  // each lands at y 478 to 556, behind where the fighters stand (their
  // feet at 600). Under Reduce motion, Low
  // graphics or in a thumbnail none falls: only those on the floor show.
  let petals = "";
  {
    const q = rng(31);
    const L = DOJO_PETAL_LANE;
    // Slots across each side, shuffled, so neighbours don't fall in turn.
    const slots = [2, 0, 4, 1, 3];
    for (let i = 0; i < 10; i++) {
      const f = Math.round((slots[i >> 1] + 0.2 + q() * 0.6) * 200) / 1000,
        fx = -(30 + q() * 60),
        fl = 478 + q() * 78,
        t = 15 + q() * 2,
        s = 1.7 + q() * 0.8,
        d = n(-i * 1.6);
      // Left of the party from just inside the den's left edge, right of
      // it out to the right edge. Where a side has no room (a party wide
      // across a phone), its petals fall past the edge, out of sight,
      // never over a fighter.
      const x0 =
        i % 2 === 0
          ? `min(calc(var(--den-lane-l) - ${L.before}), calc(var(--den-left) + ${L.edge} + ${f} * (var(--den-lane-l) - ${L.before + L.edge} - var(--den-left))))`
          : `max(calc(var(--den-lane-r) + ${L.after}), calc(var(--den-lane-r) + ${L.after} + ${f} * (var(--den-left) + var(--den-width) - 10 - ${L.after} - var(--den-lane-r))))`;
      petals += `<g class="den-petal" style="--x0:${x0};--fl:${n(fl)}"><g class="den-m den-sakura" style="--t:${n(t)}s;--d:${d}s;--fx:${n(fx)}px"><g class="den-m den-sakura-turn" style="--t:${n(t)}s;--d:${d}s;--sw:${n(0.6 + q() * 0.8)};--ra:${n(q() * 360)}deg"><g transform="scale(${n(s)})">${petalArt(i % 3 === 0)}</g></g></g></g>`;
    }
  }

  return svg(
    `${top}<rect class="wo2" ${WIDE} y="194" height="266"/>${screens}${glow}${shadows}${garden}${alcove}${scroll}${vase}${[-300, 0, 300, 560, 1300, 1600, 1900].map(pillar).join("")}${post}${lintel}${wallShade}
<path d="M${X0 - 4} 436H575V460H${X0 - 4}ZM1025 436H${X1 + 4}V460H1025Z" class="wo" ${K} stroke-width="4"/><path d="M${X0} 441H571M1029 441H${X1}" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>
${lantern(430, 0)}${lantern(1170, -1.6)}${lantern(-160, -0.8)}${lantern(1750, -2.3)}${chime}${ground(
      `${floor}${[
        [300, 612, 30, 2.1],
        [462, 548, 120, 1.8],
        [1210, 566, 160, 1.9],
        [1132, 646, 70, 2.3],
        [1384, 598, 10, 1.9],
      ]
        .map(([x, y, a, sz], i) => petal(x, y, a, sz, i % 2 === 1))
        .join("")}`,
    )}${placed(tansu, [0, 0], [-86, 0])}${placed(andon, [0, 0], [54, 0])}${placed(rack, [0, 0], [-600, 0])}${placed(bonsai, [0, 0], [512, 0])}${placed(tea, [306, 700], [1900, 497], 0.72)}${placed(taiko, [1470, 704], [1760, 497], 0.62)}<g class="den-petals">${petals}</g>`,
    {
      w: "#efe4c8",
      wd: "#7d3a2a",
      wh: "#fbf6e8",
      wo: "#a8744a",
      wo2: "#6e4229",
    },
  );
}
