/**
 * The crab king's idol: Tidelotl (`tidewyrm`) in its sandcastle, carved in
 * the ruins' weathered stone and half buried in the sand. One drawing for
 * whoever needs the carving: the raid's lagoon, and the story's pictures of
 * the same place. Its marks, in shares of `s`, are in
 * docs/bosses-own-design/tidelotl-pictures.md.
 */
import {
  type Ctx,
  type RGB,
  blob,
  css,
  ellipse,
  moss,
  poly,
  ramp,
} from "./brush";
import {
  barnacle,
  CORALS,
  MOSS,
  type Pt,
  RUIN,
  SAND_LT,
  staghorn,
} from "./lagoon-parts";

/** The carving is drawn at 100 units to `s`: y up from the sand is negative. */
const UNITS = 100;

/** What the carving is cut in, and how it stands. */
export interface Carving {
  /** The stone from its deepest shade to its light. */
  stone?: RGB[];
  /** The ground it is half buried in; `null`: it stands free. */
  sand?: RGB | null;
  /** What the sea grew on it: moss, a coral, barnacles. */
  growth?: boolean;
  /** Cut from one block: no gap between its claws and its shell. */
  solid?: boolean;
  /** Its lines' width, 1 as the lagoon has them. */
  line?: number;
}
/** The canvas, the stone and the pen every piece is carved with. */
type Mason = { c: Ctx } & Required<Pick<Carving, "stone" | "line">>;

/** A chiselled line's dark, and the light that catches its lower lip. */
const cutOf = ({ stone }: Mason) => ramp(stone, 0.03);
const lipOf = ({ stone }: Mason) => ramp(stone, 1);

/** Stone lit from the upper left, over the path last drawn. */
function carve(
  { c, stone, line }: Mason,
  [x, y]: Pt,
  reach: number,
  tones: Pt = [0.95, 0.2],
) {
  const g = c.createRadialGradient(
    x - reach * 0.4,
    y - reach * 0.5,
    reach * 0.08,
    x,
    y,
    reach * 1.25,
  );
  g.addColorStop(0, css(ramp(stone, tones[0])));
  g.addColorStop(0.5, css(ramp(stone, (tones[0] + tones[1]) / 2)));
  g.addColorStop(1, css(ramp(stone, tones[1])));
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = css(ramp(stone, 0.06), 0.55);
  c.lineWidth = 1.9 * line;
  c.stroke();
}

/** A line cut into the stone, with a lit lip under it. */
function chisel(m: Mason, wide: number, path: () => void) {
  const { c } = m,
    width = wide * m.line;
  c.save();
  c.translate(1, width * 0.7);
  c.beginPath();
  path();
  c.strokeStyle = css(lipOf(m), 0.5);
  c.lineWidth = width * 0.7;
  c.stroke();
  c.restore();
  c.beginPath();
  path();
  c.strokeStyle = css(cutOf(m), 0.8);
  c.lineWidth = width;
  c.stroke();
}

/** A tower that narrows upward, its battlements worn; `gone` is broken off. */
function tower(
  m: Mason,
  at: { x: number; foot: number; top: number; half: number },
  teeth: number,
  gone: number,
) {
  const { c, stone } = m;
  const { x, foot, top, half } = at,
    head = half * 0.86,
    step = (head * 2) / (teeth * 2 - 1),
    rise = step * 0.95;
  const pts: Pt[] = [
    [x - half, foot],
    [x - head, top],
  ];
  for (let i = 0; i < teeth; i++) {
    const left = x - head + i * step * 2,
      up = i === gone ? rise * 0.15 : rise;
    pts.push([left, top - up], [left + step, top - up * 0.9]);
    if (i < teeth - 1) pts.push([left + step, top], [left + step * 2, top]);
  }
  pts.push([x + head, top], [x + half, foot]);
  poly(c, pts);
  carve(m, [x, (foot + top) / 2], (foot - top) * 0.8, [0.98, 0.26]);
  // Its shaded side, and the courses it is built of.
  poly(c, [
    [x + head * 0.45, top + 2],
    [x + head, top + 2],
    [x + half, foot],
    [x + half * 0.5, foot],
  ]);
  c.fillStyle = css(ramp(stone, 0.05), 0.3);
  c.fill();
  for (let y = top + 13, i = 0; y < foot - 5; y += 14, i++) {
    chisel(m, 1.5, () => {
      c.moveTo(x - head * 0.95, y);
      c.lineTo(x + head * 0.95, y + 1);
    });
    chisel(m, 1.3, () => {
      const seam = x + head * (i % 2 ? 0.4 : -0.35);
      c.moveTo(seam, y - 11);
      c.lineTo(seam, y - 2);
    });
  }
}

/** The castle on its back: two towers, the keep before them, its gate. */
function castle(m: Mason) {
  const { c } = m;
  tower(m, { x: -58, foot: -58, top: -104, half: 19 }, 3, 2);
  tower(m, { x: 58, foot: -58, top: -90, half: 19 }, 3, 0);
  tower(m, { x: 0, foot: -66, top: -138, half: 34 }, 4, 3);
  // A gate, dark inside, under the pearl.
  c.beginPath();
  c.moveTo(-10, -112);
  c.lineTo(-10, -121);
  c.arc(0, -121, 10, Math.PI, 0);
  c.lineTo(10, -112);
  c.closePath();
  c.fillStyle = css(cutOf(m), 0.85);
  c.fill();
}

/** A claw held up beside its face: the arm, the palm and an open pincer. */
function claw(m: Mason, side: number, big: number) {
  const { c } = m;
  c.save();
  c.scale(side, 1);
  c.beginPath();
  c.moveTo(66, -14);
  c.quadraticCurveTo(104, -8, 104, -36);
  c.lineTo(86, -40);
  c.quadraticCurveTo(82, -30, 64, -34);
  c.closePath();
  carve(m, [88, -28], 30, [0.7, 0.14]);
  c.translate(98, -40);
  c.rotate(0.1);
  c.scale(big, big);
  c.beginPath();
  c.moveTo(-14, 4);
  c.bezierCurveTo(-34, -14, -28, -46, -4, -56);
  c.quadraticCurveTo(-10, -38, 1, -27);
  c.quadraticCurveTo(9, -38, 16, -48);
  c.bezierCurveTo(32, -32, 28, -4, 10, 6);
  c.closePath();
  // Mirrored, the light would come from the right: its far side is darker.
  carve(m, [0, -24], 36, side < 0 ? [1, 0.3] : [0.8, 0.14]);
  chisel(m, 1.8, () => {
    c.moveTo(-15, -6);
    c.quadraticCurveTo(-1, 0, 13, -5);
  });
  c.restore();
}

/** Its body: a wide low shell, the eyes, the brows and the smug mouth. */
function body(m: Mason) {
  const { c } = m;
  c.beginPath();
  c.moveTo(-86, 0);
  c.bezierCurveTo(-98, -46, -60, -80, 0, -80);
  c.bezierCurveTo(60, -80, 98, -46, 86, 0);
  c.quadraticCurveTo(0, 26, -86, 0);
  carve(m, [0, -40], 86);
  // Where the castle sits on it.
  c.beginPath();
  c.moveTo(-72, -60);
  c.quadraticCurveTo(0, -92, 72, -60);
  c.strokeStyle = css(ramp(m.stone, 0.06), 0.4);
  c.lineWidth = 5 * m.line;
  c.stroke();
  for (const side of [-1, 1]) {
    const x = side * 33,
      y = -41;
    ellipse(c, x, y, 16, 17);
    c.fillStyle = css(ramp(m.stone, 0.9));
    c.fill();
    c.strokeStyle = css(cutOf(m), 0.75);
    c.lineWidth = 2.4 * m.line;
    c.stroke();
    ellipse(c, x, y + 2, 9.5, 11);
    c.fillStyle = css(cutOf(m), 0.92);
    c.fill();
    ellipse(c, x - 3.4, y - 2.6, 3, 3.4);
    c.fillStyle = css(lipOf(m), 0.85);
    c.fill();
    chisel(m, 4, () => {
      c.moveTo(x - side * 14, y - 18);
      c.quadraticCurveTo(x, y - 25, x + side * 16, y - 20);
    });
  }
  chisel(m, 3, () => {
    c.moveTo(-17, -15);
    c.quadraticCurveTo(2, -4, 20, -19);
  });
}

/** The pearl over its brow, the one thing still smooth. */
function pearl(m: Mason) {
  const { c } = m;
  ellipse(c, 0, -87, 14, 14);
  carve(m, [0, -87], 14, [1, 0.45]);
  ellipse(c, -4.5, -92, 3.8, 3);
  c.fillStyle = "rgba(235,250,246,0.8)";
  c.fill();
}

const CRACKS: Pt[][] = [
  [
    [16, -130],
    [22, -116],
    [15, -105],
    [21, -94],
  ],
  [
    [66, -56],
    [58, -46],
    [64, -35],
  ],
];
/** What the sea did to it: cracks, moss, a coral and barnacles. */
function weather(c: Ctx, r: () => number, x: number, y: number, s: number) {
  moss(c, r, x - s * 0.72, y - s * 0.52, s * 0.22, MOSS);
  moss(c, r, x - s * 0.2, y - s * 1.34, s * 0.26, MOSS);
  moss(c, r, x + s * 0.44, y - s * 0.74, s * 0.2, MOSS);
  staghorn(c, r, x + s * 0.8, y + s * 0.06, s * 0.27, CORALS[0]);
  for (let i = 0; i < 6; i++)
    barnacle(
      c,
      x - s * 0.76 + r() * s * 0.34,
      y - s * 0.04 - r() * s * 0.2,
      1.8 + r(),
    );
}

/** Sand banked over its feet: it has stood here a long time. */
function bank(c: Ctx, sand: RGB) {
  c.beginPath();
  c.moveTo(-122, 10);
  c.bezierCurveTo(-104, -10, -84, -12, -62, -2);
  c.bezierCurveTo(-34, 9, -6, 6, 22, 5);
  c.bezierCurveTo(52, 3, 66, -9, 90, -7);
  c.bezierCurveTo(108, -5, 118, 4, 128, 12);
  c.bezierCurveTo(70, 32, -70, 32, -122, 10);
  const g = c.createLinearGradient(0, -12, 0, 28);
  g.addColorStop(0, css(sand));
  g.addColorStop(0.72, css(sand));
  g.addColorStop(1, css(sand, 0));
  c.fillStyle = g;
  c.fill();
}

/**
 * The carved crab king, `s` its half width without the claws (64 in the
 * lagoon), its middle on the ground at (x, y). `r` places what grows on it.
 * As it is, it lies in the lagoon's stone and sand; `Carving` says otherwise.
 */
export function crabIdol(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  {
    stone = RUIN,
    sand = SAND_LT,
    growth = true,
    solid = false,
    line = 1,
  }: Readonly<Carving> = {},
) {
  const m: Mason = { c, stone, line };
  if (sand) blob(c, x, y + 4, s * 1.5, s * 0.6, sand, 0.5);
  c.save();
  c.translate(x, y);
  c.scale(s / UNITS, s / UNITS);
  c.lineCap = "round";
  c.lineJoin = "round";
  if (solid)
    for (const side of [-1, 1]) {
      ellipse(c, side * 80, -54, 15, 18);
      c.fillStyle = css(ramp(stone, 0.2));
      c.fill();
    }
  castle(m);
  claw(m, -1, 1.12);
  claw(m, 1, 0.92);
  body(m);
  pearl(m);
  for (const crack of CRACKS)
    chisel(m, 1.8, () =>
      crack.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))),
    );
  if (sand) bank(c, sand);
  c.restore();
  if (growth) weather(c, r, x, y, s);
}
