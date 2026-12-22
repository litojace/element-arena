import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import {
  contactShadow,
  cutStar,
  disc,
  softPool,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import { faded } from "./pens";
import type { DrawnVictory } from "./victory";

/**
 * Disco (Party's dear finale): a dance floor of glass tiles lights up under
 * the winner row by row, a mirror ball comes down on its chain at the right
 * shoulder and turns, and four coloured spots sweep the tiles.
 *
 * Seconds: the floor out by 0.4, the ball down at 0.5, the spots cross at
 * 0.85 and go on; from 2.3 the ball goes up, the tiles go dark row by row
 * and the floor fades, gone by 2.92.
 */
const LENGTH = 3;

const TILE = { ink: 0x1e1236, dark: 0x4a3777, rim: 0x8f7ac4 };
const LIGHTS = [0xff4fb8, 0x35c9ff, 0xffd23f, 0x6ee06a];
/** Tiles across and deep, and the floor's corners. */
const COLS = 7;
const ROWS = 4;
const BALL = { x: 92, y: -76, r: 22 };
/** Where its chain goes out of the light. */
const DARK = -124;

/**
 * The dance floor seen as the court is: far edge shorter than the near, the
 * winner in its middle.
 */
function floorAt(u: number, v: number, flat: number): Pt {
  const half = mix(96, 122, v);
  return { x: (u * 2 - 1) * half, y: mix(-47, 47, v) * flat + 3 };
}
/** Where a spot of light is on the floor, 0 to 1 across and deep. */
const spotAt = (i: number, t: number) => {
  const a = t * (i % 2 ? 2.1 : -1.8) + i * 1.57;
  return {
    u: 0.5 + 0.38 * Math.cos(a),
    v: 0.5 + 0.32 * Math.sin(a * 1.27 + i),
  };
};

/** How much of the floor shows, 0 to 1. */
const floorShown = (t: number) =>
  smoothstep(0, 0.18, t) * (1 - smoothstep(2.6, 2.92, t));

function danceFloor(
  canvas: G,
  s: Stage,
  t: number,
  flat: number,
  plain: boolean,
) {
  const shown = floorShown(t);
  if (shown <= 0.02) return;
  // It unfolds from the middle outward, and draws in a little as it fades.
  const g = faded(canvas, shown),
    k =
      mix(0.55, 1, easeOut(span(t, 0, 0.4))) * mix(1, 0.86, span(t, 2.6, 2.92));
  const at = (u: number, v: number) =>
    s.at(floorAt(0.5 + (u - 0.5) * k, 0.45 + (v - 0.45) * k, flat));
  const edge = [
      at(-0.012, -0.03),
      at(1.012, -0.03),
      at(1.012, 1.03),
      at(-0.012, 1.03),
    ],
    lip = 4 * k * s.u;
  g.lineStyle(3.4 * s.u, TILE.ink).strokePoints(
    [
      ...edge.slice(0, 2),
      ...edge.slice(2).map((p) => ({ x: p.x, y: p.y + lip })),
    ],
    true,
    true,
  );
  g.fillStyle(TILE.ink).fillPoints(
    [
      ...edge.slice(0, 2),
      ...edge.slice(2).map((p) => ({ x: p.x, y: p.y + lip })),
    ],
    true,
  );
  g.fillStyle(TILE.rim).fillPoints(
    [
      edge[3],
      edge[2],
      { x: edge[2].x, y: edge[2].y + lip * 0.6 },
      { x: edge[3].x, y: edge[3].y + lip * 0.6 },
    ],
    true,
  );
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const u = (q: number) => (c + 0.5 + (q - 0.5) * 0.88) / COLS,
        v = (q: number) => (r + 0.5 + (q - 0.5) * 0.84) / ROWS,
        // Each tile breathes between dark and its colour, softly, out of step.
        wave =
          0.5 +
          0.5 *
            Math.sin(t * 3.4 - Math.hypot(c - 3, (r - 1.5) * 1.6) * 1.15 + 1.2),
        // At the end the lights go out from the back row to the front.
        out = smoothstep(2.3 + r * 0.07, 2.46 + r * 0.07, t),
        on = (0.15 + 0.6 * wave * smoothstep(0.25, 0.6, t)) * (1 - out),
        tone = LIGHTS[(c + r * 3) % 4];
      g.fillStyle(mixColour(TILE.dark, tone, on)).fillPoints(
        [at(u(0), v(0)), at(u(1), v(0)), at(u(1), v(1)), at(u(0), v(1))],
        true,
      );
      if (!plain)
        // The glass catches light along its far left corner.
        g.fillStyle(
          mixColour(tone, 0xffffff, 0.6),
          (0.25 + 0.5 * on) * (1 - 0.7 * out),
        ).fillPoints(
          [
            at(u(0.08), v(0.1)),
            at(u(0.62), v(0.1)),
            at(u(0.5), v(0.28)),
            at(u(0.08), v(0.5)),
          ],
          true,
        );
    }
  // The spots from the ball, sweeping over the tiles.
  const lit = smoothstep(0.42, 0.7, t) * (1 - smoothstep(2.25, 2.5, t));
  if (lit <= 0) return;
  for (let i = 0; i < 4; i++) {
    const q = spotAt(i, t),
      p = at(q.u, q.v);
    g.fillStyle(LIGHTS[i], 0.34 * lit).fillEllipse(
      p.x,
      p.y,
      46 * s.u,
      46 * flat * s.u,
      20,
    );
    g.fillStyle(mixColour(LIGHTS[i], 0xffffff, 0.55), 0.6 * lit).fillEllipse(
      p.x,
      p.y,
      31 * s.u,
      31 * flat * s.u,
      18,
    );
  }
}

/** Where the ball hangs: down out of the dark above, and back up. */
const dropAt = (t: number) => {
  const k = span(t, 0.12, 0.5);
  return (
    -24 * (1 - easeOut(k)) +
    3 * Math.sin(k * Math.PI * 2) * (1 - k) -
    24 * smoothstep(2.4, 2.92, t) ** 1.4
  );
};
const shownAt = (t: number) =>
  smoothstep(0.1, 0.3, t) * (1 - smoothstep(2.6, 2.9, t));

/** Thin light from the ball to each spot. */
function beams(g: G, s: Stage, t: number, flat: number) {
  const a = smoothstep(0.42, 0.7, t) * (1 - smoothstep(2.25, 2.5, t));
  if (a <= 0) return;
  const c = { x: BALL.x, y: BALL.y + dropAt(t) };
  for (let i = 0; i < 4; i++) {
    const q = spotAt(i, t),
      p = floorAt(q.u, q.v, flat);
    for (const [w, share] of [
      [21, 0.1],
      [12, 0.13],
    ])
      g.fillStyle(LIGHTS[i], share * a).fillPoints(
        [
          s.at({ x: c.x, y: c.y - 3 }),
          s.at({ x: p.x - w, y: p.y }),
          s.at({ x: p.x + w, y: p.y }),
          s.at({ x: c.x, y: c.y + 3 }),
        ],
        true,
      );
  }
}

function mirrorBall(g: G, s: Stage, t: number, plain: boolean) {
  const a = shownAt(t);
  if (a <= 0.02) return;
  const { x, r } = BALL,
    y = BALL.y + dropAt(t),
    spin = t * 1.5;
  // The chain goes up out of the light.
  for (let i = 0; i < 6; i++) {
    const up = y - r - 7 - i * 6,
      seen = a * span(up, DARK, DARK + 14),
      p = s.at({ x, y: up });
    if (seen <= 0) break;
    for (const [wide, tone] of [
      [3.4, 0x241b3a],
      [1.4, 0xd6d3e8],
    ])
      g.lineStyle(wide * s.u, tone, seen).strokeEllipse(
        p.x,
        p.y,
        (i % 2 ? 2 : 4) * s.u,
        6.4 * s.u,
        10,
      );
  }
  const c = s.at({ x, y });
  g.fillStyle(0x241b3a, a);
  disc(g, c.x, c.y, (r + 1.9) * s.u);
  g.fillStyle(0x59618c, a);
  disc(g, c.x, c.y, r * s.u);
  // Its mirrors: rows of tiles going round with it.
  const rows = plain ? 5 : 8;
  for (let i = 0; i < rows; i++) {
    const lat = (q: number) => ((i + q) / rows - 0.5) * Math.PI,
      n = Math.max(4, Math.round((plain ? 10 : 17) * Math.cos(lat(0.5))));
    for (let j = 0; j < n; j++) {
      const lon = (q: number) =>
          ((((j + q) / n + spin / 6.283) % 1) * 2 - 1) * Math.PI,
        l0 = lon(0.06),
        l1 = l0 + (0.88 / n) * 2 * Math.PI,
        mid = (l0 + l1) / 2;
      if (Math.cos(l0) <= 0.02 || Math.cos(l1) <= 0.02) continue;
      const on = (lo: number, la: number) =>
          s.at({
            x: x + Math.sin(lo) * Math.cos(la) * r * 0.97,
            y: y + Math.sin(la) * r * 0.97,
          }),
        m = lat(0.5),
        // Bright toward the upper left; now and then a mirror flares.
        face =
          -0.5 * Math.sin(mid) * Math.cos(m) -
          0.55 * Math.sin(m) +
          0.65 * Math.cos(mid) * Math.cos(m),
        flare = Math.max(0, Math.sin(t * 2.4 + hash(i * 19 + j) * 40)) ** 5,
        tint = LIGHTS[(i * 2 + j) % 4],
        glow = Math.max(0, Math.min(1, 0.2 + 0.62 * face));
      g.fillStyle(
        mixColour(mixColour(0x6b74a6, 0xffffff, glow), tint, 0.42 * flare),
        a,
      ).fillPoints(
        [
          on(l0, lat(0.07)),
          on(l1, lat(0.07)),
          on(l1, lat(0.93)),
          on(l0, lat(0.93)),
        ],
        true,
      );
    }
  }
  // Its cap, and stars of light that come and go on it.
  const cap = (dx: number, dy: number) => s.at({ x: x + dx, y: y - r + dy });
  solidShape(
    g,
    [cap(-6, 1.5), cap(-5, -4), cap(5, -4), cap(6, 1.5)],
    0xb9b3d6,
    0x241b3a,
    1.5 * s.u,
    a,
  );
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.8 + i / 3) % 1,
      shine =
        k < 0.4
          ? Math.sin((k / 0.4) * Math.PI) * a * smoothstep(0.4, 0.6, t)
          : 0;
    if (shine <= 0.03) continue;
    const p = s.at({ x: x + [-12, 9, -3][i], y: y + [-11, -4, 11][i] });
    cutStar(
      g,
      p.x,
      p.y,
      13 * shine * s.u,
      { ink: LIGHTS[i], lit: 0xffffff, shade: 0xe8ecff },
      shine,
    );
  }
}

export const DISCO: DrawnVictory = {
  length: LENGTH,
  still: 0.95,
  reach: { w: 268, h: 174, feet: 0.672 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc);
    softPool(
      under,
      s,
      { x: 0, y: 9, w: 244, flat: flat * 0.5 },
      LIGHTS[0],
      0.4 * smoothstep(0.1, 0.5, t) * (1 - smoothstep(2.3, 2.8, t)),
      plain ? 3 : 8,
    );
    danceFloor(under, s, t, flat, plain);
    // The floor hides the court's shadow under the winner: this is theirs on it.
    contactShadow(under, s, { x: 0, y: 3, w: 46 }, floorShown(t));
    if (!plain) beams(under, s, t, flat);
    mirrorBall(under, s, t, plain);
  },
};
