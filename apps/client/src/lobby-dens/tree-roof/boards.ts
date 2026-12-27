/**
 * The Treehouse's roof, direction A: planks laid across big squared rafters
 * that run toward us and rest on the wall's top beam, a carved wooden ring
 * round the trunk's opening, a peg through each joint.
 */
import {
  css,
  hash01,
  hex,
  mix,
  rng,
  softShade,
  type Ctx,
  type RGB,
} from "../paint-kit";
import { X0, X1 } from "../kit";
import {
  at,
  BEAM,
  BEAM_TOP,
  EYE,
  OPENING,
  RAFTER,
  RAFTERS,
  ROOF,
  TIE,
} from "./geometry";
import { opening, openingShade, oval } from "./opening";
import {
  DARK,
  inked,
  inside,
  levelGrain,
  LIGHT,
  longFace,
  roofLight,
  shape,
  tieBeam,
  topBeam,
} from "./timber";

const PLANK = hex("#74492d"),
  TIMBER = hex("#94603a"),
  BEAM_WOOD = hex("#8a5735");
/** The rows of planks: each 60 deep, from the wall to past the drawing. */
const ROW = 0.05,
  FAR = 1.05,
  ROWS = 13;

function planks(c: Ctx) {
  for (let row = 0; row < ROWS; row++) {
    const far = FAR - row * ROW,
      near = far - ROW,
      yFar = at(0, ROOF, far)[1],
      yNear = at(0, ROOF, near)[1];
    // A plank spans two bays; its ends meet over a rafter, turn about.
    for (let k = -1; k < RAFTERS.length; k++) {
      if ((k + row) % 2 === 0) continue;
      const Xa = RAFTERS[k] ?? RAFTERS[0] - 335,
        Xb = RAFTERS[k + 2] ?? RAFTERS[RAFTERS.length - 1] + 335;
      const pts = [
        at(Xa, ROOF, far),
        at(Xb, ROOF, far),
        at(Xb, ROOF, near),
        at(Xa, ROOF, near),
      ];
      if (Math.max(...pts.map((p) => p[0])) < X0) continue;
      if (Math.min(...pts.map((p) => p[0])) > X1) continue;
      const v = hash01(row, k) - 0.5;
      const tone: RGB = mix(PLANK, v > 0 ? LIGHT : DARK, Math.abs(v) * 0.24);
      shape(c, pts);
      c.fillStyle = css(tone);
      c.fill();
      inside(c, pts, () => {
        const [a, b] = [pts[3][0], pts[2][0]];
        for (let x = a, i = 0; x < b; x += 330, i++)
          levelGrain(
            c,
            x,
            x + 380,
            yNear + 1,
            yFar - 1,
            1000 + row * 97 + k * 13 + i,
            Math.max(2, Math.round((yFar - yNear) / 7)),
            0.8,
          );
        knot(c, a, b, yNear, yFar, row * 31 + k);
        // The plank's far edge turns into the seam; its near one is lit.
        c.fillStyle = css(DARK, 0.26);
        c.fillRect(a, yFar - 3, b - a, 3);
        c.fillStyle = css(LIGHT, 0.1);
        c.fillRect(a, yNear + 0.8, b - a, 1.6);
      });
      shape(c, pts);
      inked(c, 1.3, 0.85);
    }
  }
}
function knot(
  c: Ctx,
  a: number,
  b: number,
  y0: number,
  y1: number,
  seed: number,
) {
  const r = rng(900 + seed);
  if (r() < 0.5) return;
  const x = a + (b - a) * (0.15 + r() * 0.7),
    y = (y0 + y1) / 2,
    s = (y1 - y0) * 0.26;
  for (const [k, alpha] of [
    [1.5, 0.35],
    [1, 0.5],
  ]) {
    c.beginPath();
    c.ellipse(x, y, s * 1.9 * k, s * k, 0, 0, Math.PI * 2);
    inked(c, 0.9, alpha);
  }
  c.beginPath();
  c.ellipse(x, y, s, s * 0.5, 0, 0, Math.PI * 2);
  c.fillStyle = css(DARK, 0.5);
  c.fill();
}

/** One rafter, the side turned to us and its underside. */
function rafter(c: Ctx, X: number, i: number) {
  const { half, bottom } = RAFTER,
    far = 1.07,
    near = 0.38;
  const side = X > 0 ? X - half : X + half;
  // The side we see is the one turned to the middle; none dead ahead.
  if (Math.abs(X) > half)
    longFace(
      c,
      [side, ROOF],
      [side, bottom],
      far,
      near,
      mix(TIMBER, DARK, 0.36),
      200 + i,
      5,
    );
  longFace(
    c,
    [X - half, bottom],
    [X + half, bottom],
    far,
    near,
    mix(TIMBER, DARK, hash01(i, 5) * 0.1),
    300 + i,
    10,
  );
  // The arris nearest the light.
  c.beginPath();
  c.moveTo(...at(X - half + 2.5, bottom, far));
  c.lineTo(...at(X - half + 2.5, bottom, near));
  c.strokeStyle = css(LIGHT, 0.2);
  c.lineWidth = 1.8;
  c.stroke();
}

/** The carved ring round the opening, in eight pegged pieces. */
function woodenRing(c: Ctx) {
  const { under, rim } = OPENING;
  oval(c, rim);
  c.ellipse(under.cx, under.cy, under.rx, under.ry, 0, 0, Math.PI * 2);
  const g = c.createLinearGradient(0, rim.cy - rim.ry, 0, rim.cy + rim.ry);
  g.addColorStop(0, css(mix(TIMBER, DARK, 0.2)));
  g.addColorStop(1, css(mix(TIMBER, LIGHT, 0.12)));
  c.fillStyle = g;
  c.fill("evenodd");
  oval(c, rim);
  inked(c, 1.5);
  oval(c, under);
  inked(c, 1.5);
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * (Math.PI / 4);
    c.moveTo(
      under.cx + Math.cos(a) * under.rx,
      under.cy + Math.sin(a) * under.ry,
    );
    c.lineTo(rim.cx + Math.cos(a) * rim.rx, rim.cy + Math.sin(a) * rim.ry);
  }
  inked(c, 1.1);
}

/** A peg through the beam under each rafter. */
function pegs(c: Ctx) {
  for (const X of RAFTERS) {
    const x = EYE.x + X / BEAM.z,
      y = BEAM_TOP + 13;
    c.beginPath();
    c.arc(x + 0.8, y + 1.2, 5, 0, Math.PI * 2);
    c.fillStyle = css(DARK, 0.5);
    c.fill();
    c.beginPath();
    c.arc(x, y, 4.4, 0, Math.PI * 2);
    c.fillStyle = "#c39160";
    c.fill();
    inked(c, 1.2);
    c.beginPath();
    c.arc(x, y, 2, 0.4, Math.PI * 1.6);
    inked(c, 0.7, 0.6);
  }
}

export function boardRoof(c: Ctx) {
  planks(c);
  // The corner over the wall, and each side of a rafter, lie in shade.
  const wedge = (s: Ctx, X: number, w: number) => {
    shape(s, [
      at(X - w, ROOF, 1.05),
      at(X + w, ROOF, 1.05),
      at(X + w, ROOF, 0.38),
      at(X - w, ROOF, 0.38),
    ]);
    s.fill();
  };
  softShade(
    c,
    (s) => {
      RAFTERS.forEach((X) => wedge(s, X, RAFTER.half + 8));
      s.fillRect(X0, BEAM_TOP - 14, X1 - X0, 16);
    },
    0.55,
    16,
  );
  openingShade(c);
  opening(c, PLANK);
  woodenRing(c);
  RAFTERS.forEach((X, i) => rafter(c, X, i));
  topBeam(c, BEAM_WOOD);
  pegs(c);
  tieBeam(c, TIMBER);
  nearRafters(c);
  roofLight(c);
}
/** The rafters pass over the tie beam and on toward us. */
function nearRafters(c: Ctx) {
  const top = at(0, BEAM.top, TIE.near)[1];
  c.save();
  c.beginPath();
  c.rect(X0, -400, X1 - X0, 400 + top);
  c.clip();
  RAFTERS.forEach((X, i) => rafter(c, X, i));
  c.restore();
}
