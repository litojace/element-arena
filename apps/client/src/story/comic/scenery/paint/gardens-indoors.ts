/**
 * What stands in Inkwell Gardens' teahouse (gardens-teahouse.ts): its low
 * tables and cushions, the standing lamp, the kettle over its hearth, tea
 * things. By daylight colours, like everything night.ts lights.
 */
import {
  bloom,
  castShade,
  clamp01,
  css,
  grain,
  hash01,
  ink,
  mix,
  pen,
  tone,
  trace,
  fbm,
  type Ctx,
  type RGB,
} from "./brush";
import { litPaper, stoneBlock, timber, rod } from "./gardens-build";
import { GARDEN } from "./gardens-palette";
import type { Lamp } from "./night";

/** Shade under something low, spreading a little to the right. */
const under = (c: Ctx, x: number, y: number, rx: number, ry: number) =>
  castShade(
    c,
    (s) => {
      s.beginPath();
      s.ellipse(x + rx * 0.06, y, rx, ry, 0, 0, Math.PI * 2);
      s.fill();
    },
    8,
  );

/** A flat square cushion lying on the mats, `w` wide, its middle at (x, y). */
export function cushion(c: Ctx, x: number, y: number, w: number, col: RGB) {
  const h = w * 0.3;
  under(c, x, y + h * 0.42, w * 0.56, h * 0.4);
  const edge = (drop: number) => {
    c.beginPath();
    c.moveTo(x - w * 0.42, y - h * 0.5 + drop);
    c.quadraticCurveTo(
      x,
      y - h * 0.62 + drop,
      x + w * 0.42,
      y - h * 0.5 + drop,
    );
    c.quadraticCurveTo(
      x + w * 0.47,
      y + drop,
      x + w * 0.53,
      y + h * 0.4 + drop,
    );
    c.quadraticCurveTo(
      x,
      y + h * 0.62 + drop,
      x - w * 0.53,
      y + h * 0.4 + drop,
    );
    c.quadraticCurveTo(
      x - w * 0.47,
      y + drop,
      x - w * 0.42,
      y - h * 0.5 + drop,
    );
    c.closePath();
  };
  edge(w * 0.06);
  c.fillStyle = css(tone(col, -0.4));
  c.fill();
  ink(c, 1.8, 0.75);
  edge(0);
  c.fillStyle = css(col);
  c.fill();
  edge(0);
  grain(
    c,
    { x: x - w * 0.55, y: y - h * 0.7, w: w * 1.1, h: h * 1.4 },
    1,
    (px, py) =>
      tone(
        col,
        0.1 - ((py - y) / h) * 0.2 + (fbm(px / 9, py / 5, 12, 3) - 0.5) * 0.24,
      ),
  );
  edge(0);
  ink(c, 1.8, 0.75);
  // The stitch that gathers its middle.
  c.beginPath();
  c.moveTo(x - 5, y - 2);
  c.lineTo(x + 5, y + 2);
  c.moveTo(x + 5, y - 2);
  c.lineTo(x - 5, y + 2);
  ink(c, 1.6, 0.7);
}

/**
 * A low table seen from a little above, its front legs' feet at y, `w` wide
 * and `h` tall.
 */
export function lowTable(c: Ctx, x: number, y: number, w: number, h: number) {
  const top = y - h,
    deep = w * 0.17,
    half = w / 2;
  const board = Math.max(9, h * 0.16);
  const leg = (lx: number, foot: number, k: number) =>
    timber(
      c,
      [
        [lx - 9 * k, top + board * 0.5],
        [lx + 9 * k, top + board * 0.5],
        [lx + 8 * k, foot],
        [lx - 8 * k, foot],
      ],
      1.6,
      k < 1 ? -0.35 : -0.05,
    );
  leg(x - half * 0.8, y - deep * 0.55, 0.8);
  leg(x + half * 0.8, y - deep * 0.55, 0.8);
  leg(x - half * 0.9, y, 1);
  leg(x + half * 0.9, y, 1);
  timber(
    c,
    [
      [x - half * 0.88, top - deep],
      [x + half * 0.88, top - deep],
      [x + half, top],
      [x - half, top],
    ],
    2,
    0.28,
  );
  timber(
    c,
    [
      [x - half, top],
      [x + half, top],
      [x + half, top + board],
      [x - half, top + board],
    ],
    2,
    0,
  );
}

/** The shade a low table drops on the mats. */
export const tableShade = (c: Ctx, x: number, y: number, w: number) =>
  under(c, x, y - w * 0.05, w * 0.54, w * 0.1);

/** A small cup without a handle, tea in it unless it is empty. */
export function cup(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  col: RGB,
  full = true,
) {
  c.beginPath();
  c.moveTo(x - s, y - s * 1.3);
  c.quadraticCurveTo(x - s * 0.95, y - s * 0.1, x - s * 0.5, y);
  c.lineTo(x + s * 0.5, y);
  c.quadraticCurveTo(x + s * 0.95, y - s * 0.1, x + s, y - s * 1.3);
  c.closePath();
  const body = c.createLinearGradient(x - s, 0, x + s, 0);
  body.addColorStop(0, css(tone(col, 0.25)));
  body.addColorStop(1, css(tone(col, -0.35)));
  c.fillStyle = body;
  c.fill();
  ink(c, 1.5, 0.8);
  c.beginPath();
  c.ellipse(x, y - s * 1.3, s, s * 0.32, 0, 0, Math.PI * 2);
  c.fillStyle = css(
    full ? mix(GARDEN.moss, GARDEN.amberDeep, 0.35) : tone(col, -0.45),
  );
  c.fill();
  ink(c, 1.5, 0.8);
}

/** How a round thing takes the room's light, from up and to the left. */
const roundLight = (u: number, v: number) => {
  const out = Math.sqrt(Math.max(0, 1 - u * u - v * v));
  return clamp01(-u * 0.48 - v * 0.62 + out * 0.62);
};

/**
 * A cast teapot `s` px round, its foot at (x, y): a lid that sits in it, a
 * spout that grows out of its side, a handle on two lugs over the top.
 */
export function teapot(c: Ctx, x: number, y: number, s: number, col: RGB) {
  const line = s > 40 ? 2.2 : 1.6;
  const by = (light: number): RGB =>
    light > 0.86
      ? mix(tone(col, 0.34), [255, 250, 236], (light - 0.86) * 3.4)
      : tone(col, (light - 0.52) * 0.95);
  const across = (x0: number, y0: number, x1: number, y1: number) => {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, css(by(0.62)));
    g.addColorStop(0.32, css(by(0.88)));
    g.addColorStop(1, css(by(0.12)));
    return g;
  };
  const seat = s * 0.085;
  // Its far lug, then the handle's arch, in cane that catches the light.
  for (const side of [-1, 1]) {
    c.beginPath();
    c.ellipse(
      x + side * s * 0.7,
      y - s * 1.14,
      s * 0.11,
      s * 0.13,
      0,
      0,
      Math.PI * 2,
    );
    c.fillStyle = css(by(side < 0 ? 0.6 : 0.3));
    c.fill();
    ink(c, line, 0.8);
  }
  const arch = (r: number) => {
    c.beginPath();
    c.ellipse(x, y - s * 1.16, s * 0.7, s * 0.74, 0, Math.PI, 0);
    rod(c, s * r, css(GARDEN.timberDeep));
  };
  arch(0.15);
  c.beginPath();
  c.ellipse(
    x,
    y - s * 1.17,
    s * 0.725,
    s * 0.765,
    0,
    Math.PI * 1.14,
    Math.PI * 1.6,
  );
  c.strokeStyle = css(tone(GARDEN.timber, 0.35), 0.8);
  c.lineWidth = pen(s * 0.05);
  c.lineCap = "round";
  c.stroke();
  // The spout: broad where it leaves the body, its lip turned out.
  c.beginPath();
  c.moveTo(x + s * 0.72, y - s * 0.92);
  c.bezierCurveTo(
    x + s * 1.14,
    y - s * 0.84,
    x + s * 1.18,
    y - s * 1.12,
    x + s * 1.4,
    y - s * 1.36,
  );
  c.quadraticCurveTo(x + s * 1.52, y - s * 1.38, x + s * 1.64, y - s * 1.26);
  c.bezierCurveTo(
    x + s * 1.44,
    y - s * 0.9,
    x + s * 1.36,
    y - s * 0.42,
    x + s * 0.74,
    y - s * 0.28,
  );
  c.closePath();
  c.fillStyle = across(x + s, y - s * 1.1, x + s * 1.28, y - s * 0.44);
  c.fill();
  ink(c, line, 0.8);
  c.beginPath();
  c.ellipse(
    x + s * 1.52,
    y - s * 1.31,
    s * 0.12,
    s * 0.045,
    0.68,
    0,
    Math.PI * 2,
  );
  c.fillStyle = css(by(0.02));
  c.fill();
  ink(c, line * 0.6, 0.7);
  // The body, on its foot ring.
  c.beginPath();
  c.ellipse(x, y - seat, s * 0.54, s * 0.085, 0, 0, Math.PI * 2);
  c.fillStyle = css(by(0.06));
  c.fill();
  ink(c, line, 0.8);
  const body = () => {
    c.beginPath();
    c.ellipse(x, y - s * 0.7, s, s * 0.64, 0, 0, Math.PI * 2);
  };
  body();
  grain(
    c,
    { x: x - s, y: y - s * 1.36, w: s * 2, h: s * 1.32 },
    1,
    (px, py) => {
      const u = (px - x) / s,
        v = (py - y + s * 0.7) / (s * 0.64);
      // The rows of studs cast round its shoulder.
      const row = (v + 0.46) / 0.13,
        stud =
          row > 0 && row < 3
            ? Math.sin(Math.asin(Math.max(-1, Math.min(1, u))) * 34) *
              Math.sin(row * Math.PI)
            : 0;
      const light = roundLight(u, v) + Math.max(0, stud) * 0.13;
      return tone(by(light), (fbm(px / 9, py / 9, 6, 3) - 0.5) * 0.12);
    },
  );
  body();
  ink(c, line, 0.8);
  // Its lid, a shade under the rim, and the knob.
  c.beginPath();
  c.ellipse(x, y - s * 1.2, s * 0.5, s * 0.15, 0, 0, Math.PI * 2);
  c.fillStyle = css(by(0.1));
  c.fill();
  c.beginPath();
  c.ellipse(x, y - s * 1.25, s * 0.46, s * 0.15, 0, 0, Math.PI * 2);
  c.fillStyle = across(x - s * 0.4, y - s * 1.4, x + s * 0.4, y - s * 1.1);
  c.fill();
  ink(c, line, 0.8);
  c.beginPath();
  c.arc(x, y - s * 1.45, s * 0.11, 0, Math.PI * 2);
  c.fillStyle = across(x - s * 0.1, y - s * 1.56, x + s * 0.1, y - s * 1.34);
  c.fill();
  ink(c, line, 0.8);
}

/** Steam from a spout at (x, y): a wisp that winds up, widens and thins. */
function steam(c: Ctx, x: number, y: number, s: number) {
  for (let i = 0; i < 26; i++) {
    const t = i / 25;
    bloom(
      c,
      x + s * (0.12 + t * 0.35 + Math.sin(t * 6.5) * 0.16 * (0.3 + t)),
      y - t * s * 2.4,
      s * (0.1 + t * 0.26),
      s * (0.14 + t * 0.24),
      GARDEN.paper,
      0.26 * (1 - t) ** 0.8,
    );
  }
}

/** A standing lamp: a tall paper box in a timber frame, its foot at (x, y). */
export function standingLamp(c: Ctx, x: number, y: number, h: number): Lamp {
  const w = h * 0.42;
  under(c, x, y - 4, w * 0.75, w * 0.18);
  const box = { x: x - w / 2, y: y - h, w, h: h * 0.72 };
  const frame = (g: Ctx) => {
    for (const side of [-1, 1])
      timber(g, [
        [x + side * (w / 2) - 5, y - h - 8],
        [x + side * (w / 2) + 5, y - h - 8],
        [x + side * (w / 2) + 5, y],
        [x + side * (w / 2) - 5, y],
      ]);
    for (const [at, thick] of [
      [box.y - 4, 9],
      [box.y + box.h * 0.36, 4],
      [box.y + box.h * 0.7, 4],
      [box.y + box.h - 2, 9],
      [y - h * 0.1, 8],
    ] as const)
      timber(g, [
        [box.x - 6, at],
        [box.x + w + 6, at],
        [box.x + w + 6, at + thick],
        [box.x - 6, at + thick],
      ]);
  };
  c.fillStyle = css(GARDEN.paperShade);
  c.fillRect(box.x, box.y, box.w, box.h);
  frame(c);
  return {
    x,
    y: box.y + box.h * 0.6,
    reach: 1050,
    pool: { x, y: y + 14, rx: 980, ry: 190 },
    power: 0.86,
    halo: 330,
    shine: (g) => {
      litPaper(g, box.x, box.y, box.w, box.h, 0.62);
      frame(g);
    },
  };
}

/**
 * An iron kettle hung over a square hearth sunk in the floor, the hearth's
 * middle at (x, y), its hook running up out of the picture. Hands back its
 * embers.
 */
export function hearth(c: Ctx, x: number, y: number, w: number): Lamp {
  const half = w / 2,
    deep = w * 0.2;
  const rim: [number, number][] = [
    [x - half * 0.86, y - deep],
    [x + half * 0.86, y - deep],
    [x + half, y + deep],
    [x - half, y + deep],
  ];
  timber(c, rim, 2, 0.18);
  const ash: [number, number][] = [
    [x - half * 0.7, y - deep * 0.68],
    [x + half * 0.7, y - deep * 0.68],
    [x + half * 0.8, y + deep * 0.62],
    [x - half * 0.8, y + deep * 0.62],
  ];
  trace(c, ash);
  c.fillStyle = css(GARDEN.stoneDeep);
  c.fill();
  trace(c, ash);
  grain(c, { x: x - half, y: y - deep, w, h: deep * 2 }, 1, (px, py) =>
    tone(GARDEN.stoneShade, (fbm(px / 12, py / 6, 14, 3) - 0.62) * 0.9),
  );
  trace(c, ash);
  ink(c, 1.7, 0.8);
  const coals = (g: Ctx, burning: boolean) => {
    for (let i = 0; i < 9; i++) {
      const ex = x + (hash01(i, 3) - 0.5) * w * 0.3,
        ey = y + (i / 8 - 0.6) * deep * 0.62,
        r = 11 + hash01(i, 7) * 6;
      const lump: [number, number][] = [
        [ex - r, ey + r * 0.4],
        [ex - r * (0.8 - hash01(i, 9) * 0.5), ey - r * 0.6],
        [ex + r * (0.2 + hash01(i, 11) * 0.5), ey - r * 0.5],
        [ex + r, ey + r * 0.35],
      ];
      trace(g, lump);
      g.fillStyle = css(GARDEN.timberDeep);
      if (burning) {
        const heat = g.createRadialGradient(ex, ey, 0, ex, ey, r);
        heat.addColorStop(0, css(i % 3 ? GARDEN.amber : GARDEN.flame));
        heat.addColorStop(0.3, css(GARDEN.amberDeep));
        heat.addColorStop(
          1,
          css(mix(GARDEN.mapleDeep, GARDEN.timberDeep, 0.6)),
        );
        g.fillStyle = heat;
      }
      g.fill();
      ink(g, 1.2, 0.7);
    }
  };
  coals(c, false);
  // The kettle on its hook, low over the coals.
  const ky = y - w * 0.13,
    s = w * 0.21,
    grip = ky - s * 1.97;
  timber(c, [
    [x - 5, -4],
    [x + 5, -4],
    [x + 5, grip - s * 0.5],
    [x - 5, grip - s * 0.5],
  ]);
  c.beginPath();
  c.moveTo(x, grip - s * 0.55);
  c.lineTo(x, grip - s * 0.2);
  c.arc(x + s * 0.16, grip, s * 0.2, Math.PI * 1.1, Math.PI * 0.05, true);
  c.lineCap = "round";
  rod(c, 6, css(GARDEN.iron));
  teapot(c, x, ky, s, mix(GARDEN.stoneDeep, GARDEN.tileDeep, 0.5));
  steam(c, x + s * 1.56, ky - s * 1.32, s);
  return {
    x,
    y,
    reach: w * 1.3,
    pool: { x, y, rx: w * 0.9, ry: w * 0.24 },
    power: 0.5,
    halo: w * 0.4,
    shine: (g) => coals(g, true),
  };
}

/** A plank shelf on the wall with a row of tea tins and cups. */
export function teaShelf(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  seed: number,
) {
  const cols = [GARDEN.maple, GARDEN.hedge, GARDEN.water, ...GARDEN.lanterns];
  let at = x + 18;
  for (let i = 0; at < x + w - 34; i++) {
    const kind = hash01(i, seed),
      col = cols[Math.floor(hash01(i + 9, seed) * cols.length)];
    if (kind < 0.5) {
      const tw = 28 + hash01(i, seed + 1) * 12,
        th = 40 + hash01(i, seed + 2) * 22;
      stoneTin(c, at, y - th, tw, th, col);
      at += tw + 9;
    } else {
      cup(c, at + 15, y, 14, tone(col, 0.2), false);
      at += 40;
    }
  }
  timber(c, [
    [x, y],
    [x + w, y],
    [x + w, y + 11],
    [x, y + 11],
  ]);
}

function stoneTin(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  col: RGB,
) {
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, css(tone(col, 0.2)));
  g.addColorStop(1, css(tone(col, -0.35)));
  c.beginPath();
  c.rect(x, y, w, h);
  c.fillStyle = g;
  c.fill();
  ink(c, 1.5, 0.75);
  c.fillStyle = css(GARDEN.paper);
  c.fillRect(x + 3, y + h * 0.42, w - 6, h * 0.32);
  c.beginPath();
  c.rect(x - 2, y - 3, w + 4, h * 0.2);
  c.fillStyle = css(tone(col, -0.2));
  c.fill();
  ink(c, 1.4, 0.75);
}

/** The step the hearth and the doorway share: one long worn stone. */
export const doorStone = (c: Ctx, x0: number, x1: number, y: number) =>
  stoneBlock(
    c,
    [
      [x0, y - 10],
      [x1, y - 10],
      [x1 + 8, y + 12],
      [x0 - 8, y + 12],
    ],
    91,
    0.05,
    0.02,
  );
