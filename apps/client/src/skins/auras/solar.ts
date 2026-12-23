import { hash, mix } from "../fx-timing";
import {
  blend,
  cutAt,
  dot,
  floorShade,
  flatRing,
  glint,
  glow,
  laid,
  layerAt,
  line,
  nearness,
  passerSize,
  passing,
  shape,
  spot,
  spread,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type Pt,
} from "./aura-kit";
import { still } from "./still-part";

/**
 * Solar (Mythical): a great sun of beaten gold lies under the fighter, its
 * rays straight and curling in turn, and loops of sunfire leap from its rim
 * and fall back into it, high behind the fighter and low in front.
 */
const GOLD = {
  ink: 0x7a3d08,
  deep: 0xa9610f,
  shade: 0xdc8f1e,
  base: 0xffbe3a,
  lit: 0xffe48a,
  gleam: 0xfffbe0,
};
const FIRE = { core: 0xfffbe2, mid: 0xffd45a, rim: 0xffa02e, edge: 0xff8a2a };
const DISC = { r: 43, thick: 5 };
const RAYS = 16;
const TIP = { straight: 67, curl: 62 };
/** Where the light comes from, on the floor. */
const LIGHT = 1.25 * Math.PI;

/** A ray's two halves, its middle line between them, laid flat. */
const ray = (i: number, grow: number) => {
  const curl = i % 2 === 1,
    a = (i / RAYS) * TAU,
    half = (curl ? 0.13 : 0.15) + grow / DISC.r,
    far = (curl ? TIP.curl : TIP.straight) + grow * 1.7,
    n = curl ? 5 : 1,
    at = (k: number, side: number) =>
      cutAt(
        // A curl swings to one side and back again.
        a +
          (curl ? 0.12 * Math.sin(k * Math.PI * 1.5) : 0) +
          side * half * (1 - k) ** (curl ? 0.8 : 1),
        mix(DISC.r - 2, far, k),
      ),
    edge = (side: number) =>
      Array.from({ length: n + 1 }, (_, k) => at(k / n, side));
  return { a, left: edge(-1), middle: edge(0), right: edge(1) };
};
const INK = Array.from({ length: RAYS }, (_, i) => ray(i, 1.5));
const METAL = Array.from({ length: RAYS }, (_, i) => ray(i, 0));

const body = still((g, s) => {
  const { r, thick } = DISC;
  floorShade(s, r + 12, 0.3);
  const side = (h: number, out: number) =>
    line((a) => spot(s, a, out, h), 0, Math.PI, 12);
  strip(g, side(-1, r), side(thick, r), GOLD.deep);
});
const face = still((g, s) => {
  const { r, thick: h } = DISC;
  flatRing(g, s, [r - 2.6, r + 1.2], h, GOLD.ink, { n: 24 });
  flatRing(g, s, [r - 7, r - 0.4], h, GOLD.base, { n: 24 });
  flatRing(g, s, [r - 5.6, r - 1.6], h, GOLD.gleam, {
    from: 0.98 * Math.PI,
    to: 1.62 * Math.PI,
    n: 7,
  });
  flatRing(g, s, [r - 7, r - 0.6], h, GOLD.shade, {
    from: -0.1 * Math.PI,
    to: 0.42 * Math.PI,
    n: 6,
  });
  flatRing(g, s, [r - 8.4, r - 6.8], h, GOLD.deep, { n: 22 });
  // The bowl inside glows toward its middle.
  const at = (out: number) => line((a) => spot(s, a, out, h), 0, TAU, 20);
  shape(g, at(18).slice(1), FIRE.core);
  blend(g, [
    [at(17.6), [FIRE.core, 1]],
    [at(r - 8), [GOLD.base, 1]],
  ]);
});
function rays(s: AuraStage, turn: number) {
  const g = s.back,
    top = laid(s, turn, DISC.thick - 1),
    foot = laid(s, turn, -0.6);
  // Their thickness, then their faces: one half toward the light.
  for (const { left, right } of INK) strip(g, left.map(foot), right.map(foot), GOLD.ink);
  for (const { a, left, middle, right } of METAL) {
    strip(g, left.map(foot), right.map(foot), GOLD.deep);
    const lit = Math.sin(a + turn - LIGHT) > 0;
    strip(g, left.map(top), middle.map(top), lit ? GOLD.lit : GOLD.shade);
    strip(g, middle.map(top), right.map(top), lit ? GOLD.shade : GOLD.lit);
  }
}

const LOOPS = 5;
/** A loop of fire standing on the rim round `a`, `wide` to each side. */
function sunfire(s: AuraStage, i: number, a: number) {
  const g = layerAt(s, a),
    near = (nearness(a) + 1) / 2,
    // It swells and sinks in its own time.
    tall =
      mix(46, 15 * passerSize(s), near) *
      (0.88 + 0.12 * swing(s, 4200, i * 0.37)),
    wide = mix(0.4, 0.34, near) * (0.94 + 0.1 * hash(i + 2)),
    w = mix(6.4, 4.2, near),
    n = 9,
    at = (off: number): Pt[] =>
      Array.from({ length: n + 1 }, (_, j) => {
        const k = j / n,
          b = a + (k - 0.5) * 2 * (wide - (off * 0.6) / 48),
          // Thin where it leaves the sun, full at its crown.
          full = 0.35 + 0.65 * Math.sin(k * Math.PI);
        return spot(
          s,
          b,
          47,
          DISC.thick - 1 +
            Math.sin(k * Math.PI) ** 0.8 * (tall - off * full),
        );
      });
  const [out, upper, lower, inner] = [-w * 0.75, -w * 0.12, w * 0.3, w].map(at);
  blend(g, [
    [upper, [FIRE.mid, 0.95]],
    [out, [FIRE.edge, 0]],
  ]);
  strip(g, upper, lower, FIRE.core);
  blend(g, [
    [lower, [FIRE.mid, 0.95]],
    [inner, [FIRE.edge, 0]],
  ]);
  if (!s.lavish) return;
  // Beads of fire run along it.
  for (let j = 0; j < 2; j++) {
    const k = (s.t / 2600 + j / 2 + i * 0.23) % 1,
      p = spot(
        s,
        a + (k - 0.5) * 2 * wide,
        47,
        DISC.thick + Math.sin(k * Math.PI) ** 0.8 * tall,
      );
    dot(g, p, 2.5 * Math.sin(k * Math.PI), FIRE.core, 0.95);
  }
}

export function drawSolar(s: AuraStage) {
  const turn = turnAt(s);
  if (s.lavish)
    glow(s.back, spot(s, 0, 0), 70, FIRE.mid, 0.4, s.flat);
  body(s.back, s);
  rays(s, turn / 4);
  face(s.back, s);
  for (const { i, a } of spread(LOOPS, turn)) sunfire(s, i, a);
  if (s.lavish && !s.reduced)
    for (const [i, a] of [1.12, 0.86, 1.6].entries())
      glint(
        s.back,
        spot(s, a * Math.PI, 40, DISC.thick),
        9,
        passing(s.t / 4500 + i / 3, 0.16),
      );
}
