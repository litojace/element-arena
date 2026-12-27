/**
 * The Treehouse's roof, direction B: straw thatch in courses on split
 * laths, held by round poles that run toward us and are lashed with rope to
 * the wall's top beam; a woven ring round the trunk's opening.
 */
import { css, hash01, hex, mix, rng, softShade, type Ctx } from "../paint-kit";
import { X0, X1 } from "../kit";
import {
  at,
  BEAM,
  BEAM_BOTTOM,
  BEAM_TOP,
  EYE,
  OPENING,
  RAFTERS,
  ROOF,
  TIE,
  type Point,
} from "./geometry";
import { opening, openingShade, oval } from "./opening";
import {
  DARK,
  inked,
  LIGHT,
  PEN,
  roofLight,
  shape,
  tieBeam,
  topBeam,
} from "./timber";

const STRAW = ["#5f3a1e", "#7d5129", "#986a37", "#b48a50"].map(hex);
const POLE = hex("#8a5a38"),
  BEAM_WOOD = hex("#83532f"),
  ROPE = "#c7a266";
/** The laths' places, from the wall toward us. */
const LATHS = [1.12, 0.94, 0.85, 0.765, 0.685, 0.61, 0.54, 0.475, 0.415, 0.36];
const POLE_R = 21,
  POLE_H = BEAM.top + POLE_R;

/** One course of straw between two laths, its cut ends over the nearer. */
function course(c: Ctx, far: number, near: number, seed: number) {
  const r = rng(seed);
  const yFar = at(0, ROOF, far)[1],
    yNear = at(0, ROOF, near)[1];
  const g = c.createLinearGradient(0, yNear, 0, yFar);
  g.addColorStop(0, css(mix(STRAW[1], DARK, 0.45)));
  g.addColorStop(1, css(mix(STRAW[1], DARK, 0.05)));
  c.fillStyle = g;
  c.fillRect(X0, yNear - 1, X1 - X0, yFar - yNear + 2);
  c.lineCap = "round";
  const reach = 1210;
  for (let X = -reach; X < reach; X += 1.1 + r() * 1.1) {
    const lean = (r() - 0.5) * 6,
      a = far + 0.006 - r() * (far - near) * 0.3,
      b = near + r() * (far - near) * 0.35;
    const p = at(X, ROOF, a),
      q = at(X + lean, ROOF, b);
    if (Math.max(p[0], q[0]) < X0 || Math.min(p[0], q[0]) > X1) continue;
    c.beginPath();
    c.moveTo(...p);
    c.lineTo(...q);
    c.strokeStyle = css(
      STRAW[Math.min(3, Math.floor(r() * 4))],
      0.3 + r() * 0.32,
    );
    c.lineWidth = (0.7 + r() * 0.8) / near ** 0.4;
    c.stroke();
  }
}
/** A split lath across the poles, with the straw's shade under it. */
function lath(c: Ctx, z: number, i: number) {
  const y = at(0, ROOF - 3, z)[1],
    w = 4.4 / z;
  softShade(c, (s) => s.fillRect(X0, y - w, X1 - X0, w * 2.4), 0.5, 7);
  c.beginPath();
  for (let x = X0; x <= X1; x += 40)
    c.lineTo(x, y + (hash01(x, i) - 0.5) * 1.8);
  c.strokeStyle = PEN;
  c.lineWidth = w + 2;
  c.stroke();
  c.strokeStyle = css(mix(POLE, DARK, 0.18));
  c.lineWidth = w;
  c.stroke();
  c.save();
  c.translate(0, -w * 0.2);
  c.strokeStyle = css(LIGHT, 0.16);
  c.lineWidth = w * 0.3;
  c.stroke();
  c.restore();
}

/**
 * A round pole along z, as it is seen: `u` runs across the side turned to
 * us, -1 to 1 between the two lines from the eye that touch its round; `z`
 * is how far away that point of its skin is.
 */
function poleSkin(X: number) {
  const d = Math.hypot(X, POLE_H),
    mid = Math.atan2(POLE_H, X),
    open = Math.asin(POLE_R / d);
  return (u: number, z: number): Point => {
    const off = u * open,
      reach =
        d * Math.cos(off) -
        Math.sqrt(Math.max(0, POLE_R ** 2 - (d * Math.sin(off)) ** 2));
    return at(Math.cos(mid - off) * reach, Math.sin(mid - off) * reach, z);
  };
}
function pole(c: Ctx, X: number, i: number) {
  const skin = poleSkin(X),
    far = 1.1,
    near = 0.38;
  const slice = (u0: number, u1: number) =>
    shape(c, [skin(u0, far), skin(u1, far), skin(u1, near), skin(u0, near)]);
  const N = 14;
  for (let k = 0; k < N; k++) {
    const u = -1 + ((k + 0.5) * 2) / N;
    // Lit from the window's side, round to the shade.
    const lit = Math.max(0, 1 - Math.abs(u + 0.3) * 1.5),
      dim = Math.max(0, Math.abs(u) - 0.3) * (u > 0 ? 0.75 : 0.5);
    slice(-1 + (k * 2) / N, -1 + ((k + 1) * 2) / N + (k < N - 1 ? 0.03 : 0));
    c.fillStyle = css(mix(mix(POLE, DARK, dim), LIGHT, lit * 0.16));
    c.fill();
  }
  const r = rng(700 + i);
  for (let k = 0; k < 26; k++) {
    const u = -0.85 + r() * 1.7,
      z = far - r() * 0.55,
      len = 0.02 + r() * 0.08;
    c.beginPath();
    c.moveTo(...skin(u, z));
    c.lineTo(...skin(u + (r() - 0.5) * 0.12, z - len));
    inked(c, 1, 0.38);
  }
  slice(-1, 1);
  inked(c, 1.5);
}

/** A rope along `pts`, with its twist. */
function rope(c: Ctx, pts: readonly Point[], w = 3.6) {
  c.lineCap = c.lineJoin = "round";
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  c.strokeStyle = PEN;
  c.lineWidth = w + 1.7;
  c.stroke();
  c.strokeStyle = ROPE;
  c.lineWidth = w;
  c.stroke();
  c.save();
  c.setLineDash([1.4, 3]);
  c.lineCap = "butt";
  c.strokeStyle = "rgba(94,62,28,.75)";
  c.stroke();
  c.restore();
}
/** A pole's lashing: turns round the pole, and down the beam's face. */
function lashing(c: Ctx, X: number) {
  const skin = poleSkin(X);
  for (let k = 0; k < 3; k++) {
    const z = 0.905 + k * 0.014;
    rope(
      c,
      Array.from({ length: 13 }, (_, i) => skin(-0.96 + i * 0.16, z)),
    );
  }
  for (const side of [-1, 1])
    for (let k = 0; k < 3; k++) {
      const x = EYE.x + (X + side * POLE_R) / BEAM.z + side * (k * 4.6 - 3);
      rope(c, [
        [x, BEAM_TOP + 1],
        [x - side * 0.8, BEAM_BOTTOM - 1],
      ]);
    }
}

/** The ring round the opening: a thick rope of vine, laid in a twist. */
function wovenRing(c: Ctx) {
  const { under, rim } = OPENING;
  const band = () => {
    oval(c, rim);
    c.ellipse(under.cx, under.cy, under.rx, under.ry, 0, 0, Math.PI * 2);
  };
  c.save();
  band();
  c.clip("evenodd");
  const g = c.createLinearGradient(0, rim.cy - rim.ry, 0, rim.cy + rim.ry);
  g.addColorStop(0, "#7a5230");
  g.addColorStop(1, "#ad7f4b");
  c.fillStyle = g;
  c.fillRect(rim.cx - 140, rim.cy - 60, 280, 120);
  const N = 46;
  c.beginPath();
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    c.moveTo(rim.cx + Math.cos(a) * rim.rx, rim.cy + Math.sin(a) * rim.ry);
    c.lineTo(
      under.cx + Math.cos(a + 0.13) * under.rx,
      under.cy + Math.sin(a + 0.13) * under.ry,
    );
  }
  inked(c, 1.3, 0.9);
  c.restore();
  oval(c, rim);
  inked(c, 1.5);
  oval(c, under);
  inked(c, 1.5);
}

export function thatchRoof(c: Ctx) {
  for (let i = 0; i < LATHS.length - 1; i++)
    course(c, LATHS[i], LATHS[i + 1], 40 + i);
  LATHS.slice(1).forEach((z, i) => lath(c, z, i));
  softShade(
    c,
    (s) => {
      for (const X of RAFTERS) {
        const skin = poleSkin(X);
        shape(s, [
          skin(-1.5, 1),
          skin(1.5, 1),
          skin(1.5, 0.38),
          skin(-1.5, 0.38),
        ]);
        s.fill();
      }
      s.fillRect(X0, BEAM_TOP - 14, X1 - X0, 16);
    },
    0.55,
    14,
  );
  openingShade(c);
  opening(c, STRAW[2]);
  wovenRing(c);
  RAFTERS.forEach((X, i) => pole(c, X, i));
  topBeam(c, BEAM_WOOD);
  RAFTERS.forEach((X) => lashing(c, X));
  tieBeam(c, POLE);
  c.save();
  c.beginPath();
  c.rect(X0, -400, X1 - X0, 400 + at(0, BEAM.top, TIE.near)[1]);
  c.clip();
  RAFTERS.forEach((X, i) => pole(c, X, i));
  c.restore();
  roofLight(c);
}
