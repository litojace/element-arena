/**
 * The premiere's sheep, drawn: its pieces as SVG, each round its own joint.
 * It is of the cast, so it has the cast's line and eyes, not the painted
 * scenery's look. Side on, its chest to the right; sheep-rig.ts poses it.
 *
 * Units: a sheep is about 70 tall, its feet on 0, up is less than 0.
 */
import { outlined, PET_LINE_MAX } from "../../../art-outline";

/** Which way a head is turned: to its own side, or to us. */
export const HEAD_VIEWS = ["side", "front"] as const;
export type HeadView = (typeof HEAD_VIEWS)[number];
/** What a face does. `shut` is a blink; `sings` has its eyes shut too. */
export const SHEEP_FACES = ["calm", "shut", "happy", "sings", "wide"] as const;
export type SheepFace = (typeof SHEEP_FACES)[number];

/** A piece's drawing, and its box round its joint, which is (0, 0). */
export interface SheepPiece {
  svg: string;
  x: number;
  y: number;
  w: number;
  h: number;
}
export type PieceName =
  "legs" | "body" | "neck" | `${HeadView}-${SheepFace}` | `${HeadView}-pupils`;

const INK = "#3b2c40",
  WOOL = "url(#sheep-wool)",
  CURL = "#cdb9bb",
  SKIN = "url(#sheep-skin)",
  SKIN_FAR = "#b98d78",
  MUZZLE = "#fbe3cd",
  HOOF = "#4a3744",
  BLUSH = "#f39a8c";
/** A line of the art's own weight, before art-outline.ts thins it. */
const LINE = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;

const DEFS = `<defs>
<linearGradient id="sheep-wool" x1="0" y1="0" x2=".15" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset=".55" stop-color="#fbf0e2"/><stop offset="1" stop-color="#dcc8cf"/></linearGradient>
<linearGradient id="sheep-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2b796"/><stop offset="1" stop-color="#cb9a7e"/></linearGradient>
</defs>`;

const n = (v: number) => +v.toFixed(2);
const at = (cx: number, cy: number, rx: number, ry: number, turn: number) =>
  [cx + rx * Math.cos(turn), cy + ry * Math.sin(turn)] as const;

/** A cloud of wool: `puffs` round an ellipse, each a bulge of its own. */
function cloud(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  puffs: number,
  phase = 0,
) {
  const points = Array.from({ length: puffs }, (_, i) =>
    at(cx, cy, rx, ry, phase + (i / puffs) * Math.PI * 2),
  );
  const arcs = points.map(([x, y], i) => {
    const [x0, y0] = points[(i + puffs - 1) % puffs];
    const r = n(Math.hypot(x - x0, y - y0) * 0.56);
    return `A${r} ${r} 0 0 1 ${n(x)} ${n(y)}`;
  });
  const [x, y] = points[puffs - 1];
  return `<path d="M${n(x)} ${n(y)}${arcs.join("")}Z" fill="${WOOL}" ${LINE}/>`;
}
/** A curl in the wool: a small open hook. */
const curl = (x: number, y: number, r: number, turn = 0) =>
  `<path d="M${-r} 0A${r} ${r} 0 0 1 ${r} 0A${n(r * 0.55)} ${n(r * 0.55)} 0 0 1 0 ${n(r * 0.15)}" transform="translate(${x} ${y}) rotate(${turn})" fill="none" stroke="${CURL}" stroke-width="1.7" stroke-linecap="round"/>`;
const oval = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  more = "",
) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const line = (d: string, width = 2) =>
  `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** One short leg, its hoof flat on the ground. */
const leg = (x: number, skin: string) =>
  `<path d="M${x - 3.6} -22L${x - 3.2} -4H${x + 3.2}L${x + 3.6} -22Z" fill="${skin}" ${LINE}/><path d="M${x - 3.9} -5.5H${x + 3.9}L${x + 4.4} -1Q${x + 4.4} 0 ${x + 3.4} 0H${x - 3.4}Q${x - 4.4} 0 ${x - 4.4} -1Z" fill="${HOOF}" ${LINE}/>`;

const LEGS =
  leg(-13, SKIN_FAR) + leg(18, SKIN_FAR) + leg(-20, SKIN) + leg(11, SKIN);

const BODY =
  cloud(-30, -38, 5.5, 5, 6) +
  cloud(0, -35, 27, 17.5, 15, 0.1) +
  curl(-16, -42, 4, -12) +
  curl(-3, -46, 3.6, 8) +
  curl(-10, -30, 4.2, 4) +
  curl(6, -34, 3.8, -6) +
  curl(-21, -32, 3.2, 10) +
  curl(14, -27, 3.2, 12);

const NECK = cloud(0, 0, 10, 10, 9, 0.2);

/** An ear from its root at (x, y), `side` -1 to the left; `up` in degrees. */
const ear = (x: number, y: number, side: number, up: number, far = false) =>
  `<g transform="translate(${x} ${y}) scale(${side} 1) rotate(${-up})"><path d="M0 -3.2Q8 -6.5 14 -1.5Q16.5 2 12 4Q5 6 0 3.2Z" fill="${far ? SKIN_FAR : SKIN}" ${LINE}/><path d="M3.5 -.6Q8 -2.6 11.6 .4Q8 2.4 3.5 1.6Z" fill="#f0b6a4"/></g>`;

/** How far apart a view's eyes are, and where they lie. */
const EYES: Record<HeadView, { x: number; rx: number }[]> = {
  side: [
    { x: 2.4, rx: 4.5 },
    { x: 14.2, rx: 3.8 },
  ],
  front: [
    { x: -6.6, rx: 4.5 },
    { x: 6.6, rx: 4.5 },
  ],
};
const EYE_Y = -13.5,
  EYE_TALL = 5.6;

const WHITE = `fill="#fffdfa" ${LINE}`;
function eyes(view: HeadView, face: SheepFace) {
  return EYES[view]
    .map(({ x, rx }) => {
      const wide = face === "wide" ? 1.18 : 1;
      if (face === "calm" || face === "wide")
        return `<ellipse cx="${x}" cy="${EYE_Y}" rx="${n(rx * wide)}" ry="${n(EYE_TALL * wide)}" ${WHITE}/>`;
      // Shut: a smile's arch, or a lid come down.
      const bend = face === "happy" ? -4.6 : 3.4;
      return line(
        `M${x - rx} ${EYE_Y + 0.6}Q${x} ${n(EYE_Y + 0.6 + bend)} ${x + rx} ${EYE_Y + 0.6}`,
        2.1,
      );
    })
    .join("");
}
/** Its pupils, apart: they look about. */
const pupils = (view: HeadView) =>
  EYES[view]
    .map(
      ({ x, rx }) =>
        oval(x, EYE_Y + 0.5, rx * 0.68, 3.9, INK) +
        oval(x + 1, EYE_Y - 1.1, 1.25, 1.5, "#fff") +
        oval(x - 1, EYE_Y + 2.3, 0.6, 0.7, "#fff"),
    )
    .join("");

function mouth(x: number, face: SheepFace) {
  const nose = `<path d="M${x - 2.6} -6.6Q${x} -8 ${x + 2.6} -6.6Q${x + 1.4} -4.2 ${x} -4.1Q${x - 1.4} -4.2 ${x - 2.6} -6.6Z" fill="#a4625f"/>`;
  if (face === "sings")
    return (
      nose +
      `<ellipse cx="${x}" cy="1.3" rx="3.7" ry="4.4" fill="#7c3646" ${LINE}/>` +
      oval(x, 3.4, 2.3, 1.7, "#f28d8d")
    );
  if (face === "wide")
    return (
      nose +
      `<ellipse cx="${x}" cy=".4" rx="1.9" ry="2.1" fill="#7c3646" ${LINE}/>`
    );
  const smile = face === "happy" ? 3.6 : 2.2;
  return (
    nose +
    line(
      `M${x} -4V-2.4M${x - 4} -2.6Q${x - 2} ${smile - 2} ${x} -2.4Q${x + 2} ${smile - 2} ${x + 4} -2.6`,
      1.7,
    )
  );
}

function head(view: HeadView, face: SheepFace) {
  const side = view === "side";
  // Up when it pricks them, out when it sings, a little down at rest.
  const up = face === "wide" ? 32 : face === "sings" ? 8 : -14;
  const m = side ? 11.5 : 0;
  return (
    (side ? ear(11, -21, 1, up + 16, true) : ear(12, -19, 1, up)) +
    ear(side ? -9 : -12, -19, -1, up) +
    `<path d="${
      side
        ? "M-12 -17Q-12 -29 3 -29Q17 -29 18 -17Q21 -9 22 -4Q22 7 11 7Q-1 7 -6 0Q-12 -7 -12 -17Z"
        : "M-14 -17Q-14 -29 0 -29Q14 -29 14 -17Q14 -9 11 -3Q9 7 0 7Q-9 7 -11 -3Q-14 -9 -14 -17Z"
    }" fill="${SKIN}" ${LINE}/>` +
    oval(m, -1.6, side ? 9 : 8.6, 7.2, MUZZLE) +
    eyes(view, face) +
    oval(side ? -5.4 : -10.2, -6, 3.2, 2, BLUSH, 'opacity=".55"') +
    (side ? "" : oval(10.2, -6, 3.2, 2, BLUSH, 'opacity=".55"')) +
    mouth(m, face) +
    // Its woolly cap, over the brow and the ears' roots.
    cloud(side ? 1.5 : 0, -28, side ? 11.5 : 12, 6.2, 9, 0.35) +
    curl(side ? -2 : -4, -28.5, 3, -8) +
    curl(side ? 6 : 5, -29, 2.6, 12)
  );
}

/** Its head is big for its body, as the whole cast's are. */
const HEAD_SIZE = 1.24;
const HEAD_BOX = { x: -40, y: -56, w: 82, h: 72 };
/** How far its pupils may go from ahead, before they leave the whites. */
export const PUPIL_REACH = { x: 1.7 * HEAD_SIZE, y: 1.5 * HEAD_SIZE };
const big = (svg: string) => `<g transform="scale(${HEAD_SIZE})">${svg}</g>`;

/** Every piece, as it is painted. */
export function sheepPieces(): Record<PieceName, SheepPiece> {
  const pieces = {
    legs: { svg: LEGS, x: -28, y: -26, w: 56, h: 28 },
    body: { svg: BODY, x: -42, y: -60, w: 78, h: 50 },
    neck: { svg: NECK, x: -17, y: -17, w: 34, h: 34 },
    ...Object.fromEntries(
      HEAD_VIEWS.flatMap((view) => [
        [`${view}-pupils`, { svg: big(pupils(view)), ...HEAD_BOX }],
        ...SHEEP_FACES.map((face) => [
          `${view}-${face}`,
          { svg: big(head(view, face)), ...HEAD_BOX },
        ]),
      ]),
    ),
  } as Record<PieceName, SheepPiece>;
  for (const piece of Object.values(pieces))
    piece.svg = outlined(piece.svg, PET_LINE_MAX);
  return pieces;
}

/** A piece as a picture of its own, `q` px a unit. */
export const pieceSvg = ({ svg, x, y, w, h }: SheepPiece, q: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w * q}" height="${h * q}" viewBox="${x} ${y} ${w} ${h}">${DEFS}${svg}</svg>`;
