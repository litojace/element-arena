/**
 * What the Lantern Yard's gate does (chapter 3, "The Scary One"), laid on the
 * modeled gate's flagstones line on line (scripts/comic-blender/lantern_yard/gate.py):
 *
 * - `gardens-gate-dark`: every other flagstone gone to ink, as in the
 *   raid's attack (raid-gloomshade-art.ts, "hands"): wet, with a lit edge,
 *   so it isn't told by its colour alone;
 * - `gardens-gate-hands`: the hands coming up out of those.
 */
import { creaturePalette } from "../../../../creature-palette";
import { FRAME } from "../vale-frame";
import {
  bloom,
  clamp01,
  css,
  fbm,
  hash01,
  hex,
  mix,
  texture,
  type Ctx,
} from "./brush";
import { rod, type Pt } from "./gardens-build";
import { GARDEN } from "./gardens-palette";
import { DEEP, EYE, FLAG, FOOT } from "./gardens-yard";
import { DEN_SCALE, type ScenePicture } from "./scene-picture";

const { w: W, h: H } = FRAME;

/** The flagstone under a point of the picture: which, and where on it. */
function flagAt(px: number, py: number) {
  const z = 250 / (py - EYE);
  const u = ((px - W / 2) * z) / FLAG + 0.5,
    v = (z * DEEP) / FLAG;
  const i = Math.floor(u),
    j = Math.floor(v);
  return { i, j, u: u - i, v: v - j, z };
}
const isDark = (i: number, j: number) => (i + j + 20) % 2 === 1;
/** The middle of a flagstone, on the picture, and its size there. */
const flagMiddle = (i: number, j: number) => {
  const z = ((j + 0.5) * FLAG) / DEEP;
  return { x: W / 2 + (i * FLAG) / z, y: EYE + 250 / z, wide: FLAG / z };
};

const SHADE = creaturePalette.shadopus;
const PITCH = mix(hex(SHADE.dark), [6, 3, 16], 0.72),
  WET = mix(hex(SHADE.dark), hex(SHADE.mid), 0.35),
  SHINE = hex(SHADE.glow);

/** Where the squares start: not inside the gate, whose floor is its own. */
const FROM = FOOT + 34;

/** Every other flagstone, filled to its brim with ink. */
function darkSquares(c: Ctx) {
  texture(c, 0, FROM, W, H - FROM, 1, (px, py) => {
    const { i, j, u, v, z } = flagAt(px, py);
    if (!isDark(i, j)) return [0, 0, 0, 0];
    const x = (px - W / 2) * z,
      d = z * DEEP;
    const wob = (fbm(x / 46, d / 46, 63, 3) - 0.5) * 0.12;
    // How far in from its edge, in parts of a flagstone, for a wet rim.
    const inside = Math.min(u, 1 - u, v, 1 - v) - 0.035 - wob * 0.5;
    if (inside <= 0) return [0, 0, 0, 0];
    const lip = clamp01(1 - Math.abs(inside - 0.03) / 0.03);
    const swirl = clamp01((fbm(x / 80, d / 34, 71, 4) - 0.55) * 4);
    const col = mix(mix(PITCH, WET, swirl * 0.6), SHINE, lip * 0.75);
    return [...col, 255 * clamp01(inside / 0.014) * 0.95];
  });
}

/** Along a curve, thick at `r0` and thin at `r1`: a finger, an arm. */
function limb(
  c: Ctx,
  from: Pt,
  bend: Pt,
  to: Pt,
  r0: number,
  r1: number,
  grow = 0,
) {
  const n = 26;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      k = 1 - t;
    const x = k * k * from[0] + 2 * k * t * bend[0] + t * t * to[0],
      y = k * k * from[1] + 2 * k * t * bend[1] + t * t * to[1];
    c.moveTo(x + r0, y);
    c.arc(x, y, r0 + (r1 - r0) * t + grow, 0, Math.PI * 2);
  }
}

/** A hand reaching up out of the ink, `s` its size, leaning `lean`. */
function hand(c: Ctx, x: number, y: number, s: number, lean: number) {
  const P = (px: number, py: number): Pt => [
    x + (px + lean * -py * 0.35) * s,
    y + py * s,
  ];
  const shape = (grow: number) => {
    c.beginPath();
    limb(c, P(0, 6), P(-6, -40), P(0, -78), 17 * s, 12 * s, grow);
    limb(c, P(0, -78), P(0, -90), P(0, -102), 19 * s, 21 * s, grow);
    // Four long fingers and a thumb, each hooked at its end.
    for (const [bx, by, mx, my, tx, ty] of [
      [-15, -108, -34, -142, -30, -170],
      [-5, -114, -13, -162, -6, -190],
      [7, -114, 14, -160, 22, -184],
      [16, -106, 34, -136, 40, -158],
      [17, -92, 46, -100, 52, -122],
    ])
      limb(c, P(bx, by), P(mx, my), P(tx, ty), 8.5 * s, 4.2 * s, grow);
  };
  // Where it broke the ink: a ring standing up round it.
  c.save();
  c.translate(x, y + 5 * s);
  c.scale(1, 0.3);
  for (const [r, a] of [
    [44, 0.4],
    [30, 0.8],
  ] as const) {
    c.beginPath();
    c.arc(0, 0, r * s, 0, Math.PI * 2);
    rod(c, 5 * s, css(SHINE, a));
  }
  c.restore();
  shape(3.2 * s);
  c.fillStyle = css(mix(SHINE, GARDEN.moonGlow, 0.4), 0.85);
  c.fill();
  shape(0);
  const body = c.createLinearGradient(0, y - 190 * s, 0, y + 6 * s);
  body.addColorStop(0, css(mix(WET, SHINE, 0.22)));
  body.addColorStop(0.5, css(WET));
  body.addColorStop(1, css(PITCH));
  c.fillStyle = body;
  c.fill();
  c.save();
  shape(0);
  c.clip();
  // The light on its wet side.
  bloom(c, ...P(-10, -104), 8 * s, 26 * s, SHINE, 0.7);
  bloom(c, ...P(-10, -46), 5 * s, 38 * s, SHINE, 0.55);
  bloom(c, ...P(-12, -112), 4 * s, 8 * s, [255, 255, 255], 0.75);
  c.restore();
}

/** Two hands to a flagstone, of those in front of the gate. */
function hands(c: Ctx) {
  for (const j of [3, 2])
    for (let i = -8; i <= 8; i++) {
      if (!isDark(i, j)) continue;
      const { x, y, wide } = flagMiddle(i, j);
      if (x < 40 || x > W - 40) continue;
      for (const side of [-1, 1]) {
        const seed = hash01(i * 3 + side, j);
        hand(
          c,
          x + side * wide * 0.22 + (seed - 0.5) * wide * 0.1,
          y + (hash01(i, j + side) - 0.5) * wide * 0.1,
          (wide / 280) * (0.62 + seed * 0.24),
          -side * 0.3 + (seed - 0.5) * 0.7,
        );
      }
    }
}
const whole = (paint: ScenePicture["paint"]): ScenePicture => ({
  w: W,
  h: H,
  scale: DEN_SCALE,
  paint,
});

export const GATE_PICTURES: Record<string, ScenePicture> = {
  "gardens-gate-dark": whole(darkSquares),
  "gardens-gate-hands": whole(hands),
};
