import { hash, mix } from "../fx-timing";
import {
  aloft,
  blend,
  circle,
  cutAt,
  glint,
  glow,
  laid,
  layerAt,
  line,
  loop,
  nearness,
  passing,
  put,
  shape,
  spot,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";
import { still, stillThing } from "./still-part";

/**
 * Nebula (Mythical): a small spiral galaxy turns on the floor, two arms of
 * glowing cloud with bright rims winding out of a warm heart through star
 * dust, and a ringed planet and a blue moon sail round over it.
 */
const SPACE = { deep: 0x1b1548, edge: 0x3a2a8c };
const CLOUD = {
  rim: 0xffe9ff,
  rose: 0xff8fd8,
  violet: 0x9a62ff,
  blue: 0x55b8ff,
  heart: 0xfff1c4,
};
const PLANET = {
  ink: 0x6b3510,
  shade: 0xcf7a2e,
  base: 0xffb955,
  lit: 0xffe6a6,
  band: 0xe89640,
  ring: 0xffeec2,
  ringShade: 0xc99a5c,
};
const MOON = {
  ink: 0x18406e,
  shade: 0x3f86cc,
  base: 0x7cc4ff,
  lit: 0xd9f3ff,
};

const DISC = 60;
const space = still((g, s) => {
  shape(
    g,
    loop(s, () => 46.5, 20),
    SPACE.deep,
    0.9,
  );
  const ring = (r: number) => line((a) => spot(s, a, r), 0, TAU, 20);
  blend(g, [
    [ring(46), [SPACE.deep, 0.9]],
    [ring(DISC), [SPACE.edge, 0]],
  ]);
});

/** An arm winds from near the middle to the edge, this far round. */
const WIND = 1.5 * Math.PI,
  STEPS = 18;
/** The arm's lines, laid flat: its bright rim, then how far inward and
 *  outward of it its cloud reaches. */
const armLine = (across: number, flip: number) =>
  Array.from({ length: STEPS + 1 }, (_, i) => {
    const k = i / STEPS,
      // Billows along the cloud, none on the rim itself.
      puff =
        1 + 0.26 * Math.sin(k * 24 + across) * Math.min(1, Math.abs(across)),
      // The cloud is broadest half way and runs out to a point.
      wide = 20 * Math.sin(Math.PI * Math.min(1, 0.16 + k * 0.84)) ** 0.8,
      r = mix(13, 55, k ** 0.85) + across * wide * puff;
    return cutAt(flip - k * WIND, Math.max(4, r));
  });
const ARMS = [0, Math.PI].map((flip) => ({
  rim: armLine(0, flip),
  rose: armLine(-0.28, flip),
  violet: armLine(-0.62, flip),
  inner: armLine(-1, flip),
  outer: armLine(0.36, flip),
}));
function galaxy(s: AuraStage, turn: number) {
  const g = s.back,
    down = laid(s, turn, 1);
  for (const arm of ARMS) {
    const rim = arm.rim.map(down);
    blend(g, [
      [rim, [CLOUD.rim, 0.95]],
      [arm.rose.map(down), [CLOUD.rose, 0.9]],
      [arm.violet.map(down), [CLOUD.violet, 0.85]],
      [arm.inner.map(down), [CLOUD.violet, 0]],
    ]);
    blend(g, [
      [rim, [CLOUD.rim, 0.95]],
      [arm.outer.map(down), [CLOUD.blue, 0]],
    ]);
  }
}
const heart = still((g, s) => {
  const ring = (r: number) => line((a) => spot(s, a, r, 1), 0, TAU, 14);
  shape(
    g,
    loop(s, () => 9.5, 14, 1),
    CLOUD.heart,
  );
  blend(g, [
    [ring(9), [CLOUD.heart, 1]],
    [ring(24), [CLOUD.rose, 0]],
  ]);
});

/** Puffs of cloud along the arms, laid flat: where, how big, which color. */
const PUFFS = [0, Math.PI].flatMap((flip) =>
  [
    { k: 0.22, r: 11, color: CLOUD.rose },
    { k: 0.4, r: 14, color: CLOUD.violet },
    { k: 0.56, r: 12, color: CLOUD.rose },
    { k: 0.72, r: 13, color: CLOUD.blue },
    { k: 0.88, r: 9, color: CLOUD.violet },
  ].map(({ k, r, color }, i) => ({
    at: cutAt(flip - k * WIND, mix(13, 55, k ** 0.85) - (i % 2 ? 8 : 4)),
    r,
    color,
  })),
);
function puffs(s: AuraStage, turn: number) {
  const down = laid(s, turn, 1);
  PUFFS.forEach(({ at, r, color }, i) =>
    glow(
      s.back,
      down(at),
      r * (1 + 0.08 * swing(s, 4500, i * 0.3)),
      color,
      0.75,
      s.flat,
    ),
  );
}

/** Star dust on the disc and over it. */
const DUST = Array.from({ length: 24 }, (_, i) => ({
  a: i * 2.4,
  r: 24 + 33 * hash(i + 2),
  size: 1.1 + 1.5 * hash(i + 7),
  color: [0xffffff, 0xbfe6ff, 0xffe3a6][i % 3],
  /** Every third one floats. */
  up: i % 3 ? 1 : 30 * hash(i + 11),
}));
function dust(s: AuraStage, turn: number) {
  for (const [i, d] of DUST.entries()) {
    const a = d.a + turn,
      behind = (1 - nearness(a)) / 2,
      p = spot(s, a, d.r, 1.5 + d.up * mix(0.3, 1.2, behind));
    shape(
      d.up > 1 ? layerAt(s, a) : s.back,
      put(p, [
        [-d.size, 0],
        [0, -d.size],
        [d.size, 0],
        [0, d.size],
      ]),
      d.color,
      0.62 + 0.38 * swing(s, 2600, hash(i)),
    );
  }
}

const BALL = circle(14);
const disc = (g: G, p: Pt, r: number, color: number) =>
  shape(
    g,
    BALL.map((c) => ({ x: p.x + c.x * r, y: p.y + c.y * r })),
    color,
  );
/** A ball's side away from the light, or a sliver on the light's own side:
 *  between its edge and the same edge moved toward the light. */
const crescent = (
  g: G,
  p: Pt,
  r: number,
  side: 1 | -1,
  k: number,
  color: number,
) => {
  const at = (squeeze: number) =>
    line(
      (b) => {
        const [x, y] = [Math.cos(b) * r * squeeze * side, Math.sin(b) * r],
          turn = 0.75;
        return {
          x: p.x + x * Math.cos(turn) - y * Math.sin(turn),
          y: p.y + x * Math.sin(turn) + y * Math.cos(turn),
        };
      },
      -Math.PI / 2,
      Math.PI / 2,
      7,
    );
  strip(g, at(1), at(k), color);
};

const TILT = -0.34;
/** Half of the planet's ring: `from` a turn, in its own tilted plane. */
const hoop = (p: Pt, r: number, from: number): Pt[] =>
  line(
    (b) => {
      const [x, y] = [Math.cos(b) * r, Math.sin(b) * r * 0.3];
      return {
        x: p.x + x * Math.cos(TILT) - y * Math.sin(TILT),
        y: p.y + x * Math.sin(TILT) + y * Math.cos(TILT),
      };
    },
    from,
    from + Math.PI,
    9,
  );
const planet = stillThing((g, p) => {
  const ring = (from: number) => {
    strip(g, hoop(p, 10.4, from), hoop(p, 17.2, from), PLANET.ink);
    strip(g, hoop(p, 11.4, from), hoop(p, 13.4, from), PLANET.ringShade);
    strip(g, hoop(p, 13.2, from), hoop(p, 16.2, from), PLANET.ring);
  };
  ring(Math.PI);
  disc(g, p, 9.6, PLANET.ink);
  disc(g, p, 8.4, PLANET.base);
  crescent(g, p, 8.4, 1, 0.35, PLANET.shade);
  crescent(g, p, 7.6, -1, 0.5, PLANET.lit);
  ring(0);
});
const moon = stillThing((g, p) => {
  disc(g, p, 7.2, MOON.ink);
  disc(g, p, 6, MOON.base);
  crescent(g, p, 6, 1, 0.3, MOON.shade);
  crescent(g, p, 5.4, -1, 0.45, MOON.lit);
  for (const [x, y, r] of [
    [-0.4, 1.4, 1.3],
    [1.8, -1.8, 0.9],
  ])
    shape(
      g,
      put(p, [
        [x - r, y],
        [x, y - r],
        [x + r, y],
        [x, y + r],
      ]),
      MOON.shade,
    );
});

export function drawNebula(s: AuraStage) {
  const turn = turnAt(s);
  space(s.back, s);
  if (s.lavish) puffs(s, turn);
  galaxy(s, turn);
  heart(s.back, s);
  if (s.lavish) dust(s, turn);
  // Their paths tilt: low in front, higher behind, still under every snout.
  const sail = (a: number, low: number, high: number) =>
    aloft(s, a, 54, mix(high, low, (nearness(a) + 1) / 2));
  const [far, near] = [
    { a: turn + 0.35, draw: planet, low: 13, high: 20 },
    { a: turn + 0.35 + Math.PI, draw: moon, low: 10, high: 24 },
  ].sort((p, q) => nearness(p.a) - nearness(q.a));
  for (const { a, draw, low, high } of [far, near])
    draw(layerAt(s, a), s, sail(a, low, high));
  if (s.lavish && !s.reduced)
    for (let i = 0; i < 3; i++) {
      const a = turn + i * 2.1 + 1.2;
      glint(
        s.back,
        spot(s, a, 50 - i * 6, 2),
        9,
        passing(s.t / 3000 + i / 3, 0.2),
      );
    }
}
