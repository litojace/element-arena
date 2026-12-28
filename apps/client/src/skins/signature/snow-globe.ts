import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import {
  contactShadow,
  disc,
  limb,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import { aboveFloor, faded } from "./pens";
import type { DrawnVictory } from "./victory";

/**
 * Snow-globe (Winter's finale): the winner stands in a snow globe: a turned
 * wooden foot, a glass ball, a snowy hill with firs and a cottage whose
 * window is lit. It is shaken twice and the snow whirls up, then settles on
 * the hill and the roof.
 *
 * Seconds: the foot in at 0.2, the glass whole at 0.42, shaken 0.45–1.15,
 * snow settling until 2.4; the glass goes first, the rest folds down by 2.92.
 */
const LENGTH = 3;
/** The ball, its middle over the floor. */
const BALL = { y: -43, r: 67 };

const WOOD = { ink: 0x3c1d14, base: 0x9a5530, lit: 0xd08a52, shade: 0x693420 };
const BRASS = { ink: 0x5a320c, base: 0xe2a23a, lit: 0xffe39a };
const SNOW = { ink: 0x5b7fae, base: 0xf6fbff, shade: 0xb9d3ee };
const FIR = { ink: 0x123f3c, base: 0x2c8a68, lit: 0x5fc08c };
const HOUSE = {
  ink: 0x3c1d14,
  wall: 0xc9713f,
  shade: 0x8f452c,
  window: 0xffdf7a,
};
const SKY = { top: 0x2f5fa8, low: 0x9ed4f5 };

/** How far under the floor its foot waits. */
const DEEP = 38;

type Place = (x: number, y: number) => Pt;

/** The rock of a hand's shake, both ways twice, dying away. */
const tiltAt = (t: number) => {
  const k = span(t, 0.45, 1.15);
  return 0.085 * Math.sin(k * Math.PI * 4) * (1 - k * 0.6);
};

/** A band across the ball between two heights, cut to its outline. */
function slice(at: Place, y0: number, y1: number, n = 7): Pt[] {
  const half = (y: number) =>
      Math.sqrt(Math.max(0, BALL.r ** 2 - (y - BALL.y) ** 2)),
    side = (way: number) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const y = mix(y0, y1, i / n);
        return at(way * half(y), y);
      });
  return [...side(-1), ...side(1).reverse()];
}
/** The hill's top at `x`. */
const hillAt = (x: number) =>
  -13 - 11 * Math.cos(x / 34 + 0.5) ** 2 - 0.09 * Math.abs(x);

function glassBack(g: G, at: Place, a: number, plain: boolean) {
  const top = BALL.y - BALL.r,
    low = 5,
    n = plain ? 5 : 10;
  g.fillStyle(SKY.low, 0.85 * a).fillPoints(
    slice(at, top, low, plain ? 10 : 16),
    true,
  );
  // Evening air, darker toward the top: each layer lies over the last, since
  // bands side by side would show a line where they meet.
  for (let i = 1; i <= n; i++)
    g.fillStyle(SKY.top, (1.7 / n) * a).fillPoints(
      slice(at, top, mix(top, low - 12, i / n), plain ? 5 : 8),
      true,
    );
}

function hill(g: G, s: Stage, at: Place, up: number, plain: boolean) {
  const n = plain ? 10 : 18,
    edge = 58,
    line = Array.from({ length: n + 1 }, (_, i) => {
      const x = mix(-edge, edge, i / n);
      return at(x, mix(7, hillAt(x), up));
    }),
    foot = [at(47, 7), at(-47, 7)];
  g.fillStyle(SNOW.base).fillPoints([...line, ...foot], true);
  g.lineStyle(1.6 * s.u, SNOW.ink).strokePoints(line);
  // The hill's far right side is in shade.
  const shade = line.filter((_, i) => i >= n * 0.62);
  g.fillStyle(SNOW.shade).fillPoints(
    [...shade, at(47, 7), at(24, 7), at(30, -6)],
    true,
  );
}

function fir(
  g: G,
  s: Stage,
  at: Place,
  x: number,
  tall: number,
  snow: number,
  plain: boolean,
) {
  if (tall < 2) return;
  const y = hillAt(x) + 3,
    p = (dx: number, up: number) => at(x + dx * tall, y - up * tall);
  solidShape(
    g,
    [p(-0.06, 0), p(-0.06, 0.2), p(0.06, 0.2), p(0.06, 0)],
    WOOD.shade,
    WOOD.ink,
    1.1 * s.u,
  );
  for (const [half, low, top] of [
    [0.36, 0.13, 0.6],
    [0.29, 0.38, 0.82],
    [0.2, 0.62, 1.05],
  ]) {
    solidShape(
      g,
      [p(-half, low), p(0, top), p(half, low), p(0, low - 0.05)],
      FIR.base,
      FIR.ink,
      1.3 * s.u,
    );
    if (!plain)
      g.fillStyle(FIR.lit).fillPoints(
        [p(-half * 0.86, low + 0.02), p(0, top - 0.05), p(-0.05, low)],
        true,
      );
    // Snow lies on its left boughs, more as it settles.
    if (snow > 0.05)
      g.fillStyle(SNOW.base, 0.95 * Math.min(1, snow * 2)).fillPoints(
        [
          p(0, top),
          p(-half * 0.62 * snow, low + (top - low) * (1 - 0.62 * snow)),
          p(-half * 0.3 * snow, low + (top - low) * 0.55),
          p(half * 0.34 * snow, low + (top - low) * (1 - 0.34 * snow)),
        ],
        true,
      );
  }
}

function cottage(
  g: G,
  s: Stage,
  at: Place,
  up: number,
  snow: number,
  t: number,
  plain: boolean,
) {
  if (up < 0.1) return;
  const x = 41,
    y = hillAt(x) + 4,
    p = (dx: number, dy: number) => at(x + dx * up, y - dy * up);
  solidShape(
    g,
    [p(5, 20), p(5, 33), p(9.5, 33), p(9.5, 20)],
    HOUSE.shade,
    HOUSE.ink,
    1.3 * s.u,
  );
  solidShape(
    g,
    [p(-11, 0), p(-11, 15), p(0, 27), p(11, 15), p(11, 0)],
    HOUSE.wall,
    HOUSE.ink,
    1.5 * s.u,
  );
  g.fillStyle(HOUSE.shade).fillPoints(
    [p(5, 0), p(5, 21), p(11, 15), p(11, 0)],
    true,
  );
  solidShape(
    g,
    [p(-4.4, 5), p(-4.4, 12.5), p(3, 12.5), p(3, 5)],
    mixColour(HOUSE.window, 0xffffff, 0.2 + 0.2 * Math.sin(t * 5)),
    HOUSE.ink,
    1.2 * s.u,
  );
  if (!plain)
    g.lineStyle(1 * s.u, HOUSE.ink).strokePoints([p(-0.7, 5), p(-0.7, 12.5)]);
  // Its roof, thick with snow.
  const deep = mix(2.6, 5, snow);
  solidShape(
    g,
    [
      p(-15, 12),
      p(0, 27.5),
      p(15, 12),
      p(15, 12 + deep),
      p(0, 28 + deep * 1.2),
      p(-15, 12 + deep),
    ],
    SNOW.base,
    SNOW.ink,
    1.3 * s.u,
  );
  g.fillStyle(SNOW.shade).fillPoints(
    [p(0, 27.5), p(15, 12), p(15, 12 + deep * 0.5), p(0, 28 + deep * 0.4)],
    true,
  );
}

/** Flakes flung up by each shake, then sinking to the hill. */
function flakes(
  g: G,
  s: Stage,
  at: Place,
  t: number,
  a: number,
  plain: boolean,
) {
  const whirl = smoothstep(0.42, 0.7, t),
    fall = span(t, 0.95, 2.5);
  for (let i = 0; i < (plain ? 26 : 64); i++) {
    const w = i * 2.4 + t * mix(3.8, 1.4, hash(i + 3)) * (1 - 0.6 * fall),
      out = BALL.r * 0.9 * Math.sqrt(hash(i)),
      high = {
        x: Math.cos(w) * out,
        y: BALL.y + Math.sin(w * 0.9 + i) * out * 0.86,
      },
      lie = (hash(i + 17) * 2 - 1) * 54,
      ground = hillAt(lie) + 2 + 5 * hash(i + 5),
      // Each sinks in its own time, rocking as it goes.
      down = span(fall, 0.35 * hash(i + 8), 0.55 + 0.45 * hash(i + 8)),
      p = {
        x: mix(lie, high.x, whirl * (1 - down ** 1.5)),
        y: mix(ground, high.y, whirl * (1 - down)),
      },
      l = Math.hypot(p.x, p.y - BALL.y);
    if (l > BALL.r - 3 || p.y > ground + 1) continue;
    const c = at(p.x, p.y);
    g.fillStyle(0xffffff, a * mix(0.75, 1, hash(i + 2)));
    disc(g, c.x, c.y, mix(1.6, 3.6, hash(i + 11)) * s.u);
  }
}

/** The glass itself: its rim, a bent highlight, light thrown back low. */
function glassRim(g: G, s: Stage, at: Place, a: number, plain: boolean) {
  const n = plain ? 26 : 44,
    // Open at the foot, where it goes into the brass.
    rim = Array.from({ length: n + 1 }, (_, i) => {
      const b = 0.79 + (i / n) * (TAU - 1.58) + Math.PI / 2;
      return at(Math.cos(b) * BALL.r, BALL.y + Math.sin(b) * BALL.r);
    }),
    arc = (r: number, a0: number, a1: number, wide: number) =>
      limb(
        Array.from({ length: 6 }, (_, i) => {
          const b = mix(a0, a1, i / 5);
          return at(Math.cos(b) * r, BALL.y + Math.sin(b) * r);
        }),
        (k) => wide * s.u * Math.sin(Math.PI * mix(0.08, 0.92, k)),
        plain ? 7 : 12,
      );
  g.lineStyle(4.6 * s.u, 0x3f6fa8, a).strokePoints(rim);
  g.lineStyle(2 * s.u, 0xf1fbff, a).strokePoints(rim);
  g.fillStyle(0xffffff, 0.85 * a).fillPoints(
    arc(BALL.r * 0.87, -2.8, -2.05, 3),
    true,
  );
  if (!plain) {
    g.fillStyle(0xffffff, 0.85 * a).fillPoints(
      arc(BALL.r * 0.87, -1.94, -1.8, 2.2),
      true,
    );
    g.fillStyle(0xd7f1ff, 0.55 * a).fillPoints(
      arc(BALL.r * 0.9, 0.05, 0.6, 1.7),
      true,
    );
  }
}

/** The turned foot: a brass collar on a wide wooden plinth. */
function foot(g: G, s: Stage, at: Place, plain: boolean) {
  const ring = (w: number, y: number, h: number, half: "near" | "all") =>
      Array.from({ length: 21 }, (_, i) => {
        const b = (i / 20) * Math.PI * (half === "near" ? 1 : 2);
        return at(Math.cos(b) * w, y + Math.sin(b) * h);
      }),
    drum = (w0: number, y0: number, w1: number, y1: number, h: number) => [
      ...ring(w0, y0, h, "near"),
      ...ring(w1, y1, h, "near").reverse(),
    ],
    tier = (
      w0: number,
      y0: number,
      w1: number,
      y1: number,
      tone: typeof WOOD,
    ) => {
      const lid = ring(w0, y0, 9, "all"),
        wall = drum(w0, y0, w1, y1, 9);
      g.lineStyle(3.6 * s.u, tone.ink)
        .strokePoints(lid, true, true)
        .strokePoints(wall, true, true);
      g.fillStyle(tone.lit).fillPoints(lid, true);
      g.fillStyle(tone.base).fillPoints(wall, true);
      // Light from the left, shade round to the right.
      const cut = (from: number, to: number) => [
        ...ring(w0, y0, 9, "near").slice(from, to),
        ...ring(w1, y1, 9, "near").slice(from, to).reverse(),
      ];
      g.fillStyle(tone.shade).fillPoints(cut(0, 7), true);
      if (!plain) g.fillStyle(tone.lit).fillPoints(cut(14, 18), true);
    };
  tier(57, 12, 62, 21, WOOD);
  tier(50, 5, 50, 10, { ...BRASS, shade: 0xa8671e });
}

export const SNOW_GLOBE: DrawnVictory = {
  length: LENGTH,
  still: 1.0,
  reach: { w: 180, h: 164, feet: 0.567 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      tilt = tiltAt(t),
      // It rocks on its foot.
      at: Place = (dx, dy) => {
        const h = dy - 21;
        return s.at({
          x: dx * Math.cos(tilt) - h * Math.sin(tilt),
          y: 21 + dx * Math.sin(tilt) + h * Math.cos(tilt),
        });
      },
      stand = easeOut(span(t, 0, 0.2)) * (1 - smoothstep(2.66, 2.94, t)),
      // The hill, firs and cottage: grown nearly whole, they come and go softly.
      scene = mix(0.6, 1, easeOut(span(t, 0.14, 0.42))),
      sceneShown = smoothstep(0.13, 0.34, t) * (1 - smoothstep(2.46, 2.76, t)),
      glass = smoothstep(0.12, 0.42, t) * (1 - smoothstep(2.4, 2.72, t)),
      snow = smoothstep(1.3, 2.3, t);
    softPool(
      under,
      s,
      { x: 4, y: 26, w: 168, flat: flat * 0.7 },
      WOOD.ink,
      0.55 * stand,
      plain ? 3 : 6,
    );
    contactShadow(under, s, { x: 0, y: 26, w: 118 }, stand);
    // The foot comes up out of the floor whole, and sinks back into it; its
    // last edge fades.
    if (stand > 0.03)
      foot(
        stand < 1
          ? faded(
              aboveFloor(under, s.at({ x: 0, y: 32 }).y),
              smoothstep(0.1, 0.4, stand),
            )
          : under,
        s,
        (dx, dy) => at(dx, dy + (1 - stand) * DEEP),
        plain,
      );
    if (glass > 0) glassBack(under, at, glass, plain);
    if (sceneShown > 0.02) {
      const pen = faded(under, sceneShown);
      hill(pen, s, at, scene, plain);
      for (const [fx, tall] of [
        [-50, 32],
        [-36, 45],
        [55, 25],
      ])
        fir(pen, s, at, fx, tall * scene, snow, plain);
      cottage(pen, s, at, scene, snow, t, plain);
    }
    if (glass > 0) {
      flakes(under, s, at, t, glass, plain);
      glassRim(under, s, at, glass, plain);
    }
  },
};
