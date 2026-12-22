/**
 * What stands along the Promenade: gilt lamp posts, tiered fountains,
 * statues of faceted crystal, the photo spot's gilt frame, the free
 * sunglasses stall. Each is drawn at the context's origin
 * (promenade-view.ts stand), its foot at y = 0.
 */
import {
  blob,
  clamp01,
  css,
  hash01,
  mix,
  pen,
  rng,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { flowerHeap } from "./promenade-planting";
import { marbleBlock, turned } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import { inkAt } from "./promenade-view";

type Haze = (col: RGB) => RGB;
type Spot = readonly [number, number];
export const TAU = Math.PI * 2;

/** Gold leaf over a turned shape: a hard bright line, warm shade. */
const gilt =
  (side: number) =>
  (u: number, _t: number, col: RGB): RGB => {
    const at = u * side;
    if (Math.abs(at - 0.42) < 0.13) return mix(col, PROM.goldLit, 0.85);
    return at < -0.35 ? mix(col, PROM.goldShade, clamp01(-at) * 0.7) : col;
  };

/** The height of a lamp's globe over the ground. */
export const LAMP_GLOBE = 506;
/** A gilt lamp post with a glass globe, burning (`on`) or out. */
export function lampPost(
  c: Ctx,
  s: number,
  haze: Haze,
  { side, on, seed }: { side: number; on: boolean; seed: number },
) {
  const metal = { side, haze, seed, base: PROM.gold, at: gilt(side) };
  marbleBlock(c, s, haze, { x: 0, y: 0, w: 76, h: 26, top: 7, seed });
  turned(c, s, {
    ...metal,
    y0: -28,
    y1: -92,
    half: (t) => 27 - 17 * Math.sin((Math.PI / 2) * t),
  });
  turned(c, s, {
    ...metal,
    y0: -92,
    y1: -108,
    half: (t) => 11 + Math.sin(Math.PI * t) * 7,
  });
  turned(c, s, {
    ...metal,
    y0: -108,
    y1: -430,
    half: (t) => 9 - t * 3,
    at: (u, t, col) => {
      // A ribbon of rope molding winds up the shaft.
      const wind = (((t * 9 + u * 0.22) % 1) + 1) % 1;
      return tone(gilt(side)(u, t, col), wind < 0.16 ? -0.24 : 0);
    },
  });
  // Two leaf brackets under the globe.
  for (const k of [-1, 1]) {
    c.beginPath();
    c.moveTo(0, -386);
    c.bezierCurveTo(k * 34, -384, k * 52, -412, k * 36, -432);
    c.bezierCurveTo(k * 30, -416, k * 20, -406, 0, -404);
    c.closePath();
    c.fillStyle = css(haze(tone(PROM.gold, k === side ? 0.24 : -0.2)));
    c.fill();
    inkAt(c, s, 1.7);
    c.beginPath();
    c.arc(k * 36, -434, 6, 0, TAU);
    c.fillStyle = css(haze(PROM.goldLit));
    c.fill();
    inkAt(c, s, 1.5);
  }
  turned(c, s, {
    ...metal,
    y0: -430,
    y1: -458,
    half: (t) => 10 + 20 * t * t,
  });
  lampGlobe(c, s, haze, side, on);
  turned(c, s, {
    ...metal,
    y0: -548,
    y1: -574,
    half: (t) => 22 * (1 - t) + 2,
  });
  c.beginPath();
  c.arc(0, -580, 6.5, 0, TAU);
  c.fillStyle = css(haze(PROM.goldLit));
  c.fill();
  inkAt(c, s, 1.6);
}
/** The globe itself: milk glass round a flame. */
export function lampGlobe(
  c: Ctx,
  s: number,
  haze: Haze,
  side: number,
  on: boolean,
) {
  const y = -LAMP_GLOBE,
    r = 48;
  c.beginPath();
  c.arc(0, y, r, 0, TAU);
  const g = c.createRadialGradient(0, y + 6, 2, 0, y, r);
  if (on) {
    g.addColorStop(0, "#fffef4");
    g.addColorStop(0.55, "#ffeeb4");
    g.addColorStop(1, "#ffcf74");
  } else {
    g.addColorStop(0, css(haze(mix(PROM.glass, PROM.white, 0.5))));
    g.addColorStop(1, css(haze(mix(PROM.glass, PROM.glassDeep, 0.4))));
  }
  c.fillStyle = g;
  c.fill();
  inkAt(c, s, 2);
  // Gilt ribs hold the glass.
  for (const k of [-0.62, 0, 0.62]) {
    c.beginPath();
    c.ellipse(
      0,
      y,
      Math.abs(k) * r,
      r,
      0,
      k < 0 ? TAU / 4 : -TAU / 4,
      k < 0 ? (3 * TAU) / 4 : TAU / 4,
    );
    inkAt(c, s, 1.2, 0.45);
  }
  c.beginPath();
  c.ellipse(side * 18, y - 20, 9, 14, side * 0.6, 0, TAU);
  c.fillStyle = css(PROM.white, 0.8);
  c.fill();
}

/** A marble fountain of two bowls, its water falling in thin sheets. */
export function fountain(
  c: Ctx,
  s: number,
  haze: Haze,
  { side, seed, r = 190 }: { side: number; seed: number; r?: number },
) {
  const stone = { side, haze, seed };
  // The basin: its far lip, the water in it, then its wall.
  const water = (y: number, rx: number, ry: number) => {
    c.beginPath();
    c.ellipse(0, y, rx, ry, 0, 0, TAU);
    const g = c.createLinearGradient(-rx, y - ry, rx * 0.6, y + ry);
    g.addColorStop(0, css(haze(PROM.waterLit)));
    g.addColorStop(0.5, css(haze(PROM.water)));
    g.addColorStop(1, css(haze(PROM.waterDeep)));
    c.fillStyle = g;
    c.fill();
    inkAt(c, s, 1.6, 0.6);
    for (let i = 1; i < 4; i++) {
      c.beginPath();
      c.ellipse(
        0,
        y + ry * 0.12,
        rx * i * 0.24,
        ry * i * 0.24,
        0,
        0.2,
        2.6 + i * 0.3,
      );
      c.strokeStyle = css(PROM.white, 0.7);
      whiteLine(c, s, 1.5);
    }
  };
  const rim = (y: number, rx: number, ry: number) => {
    c.beginPath();
    c.ellipse(0, y, rx, ry, 0, 0, TAU);
    c.fillStyle = css(haze(PROM.marbleLit));
    c.fill();
    inkAt(c, s, 2);
    water(y + 1, rx * 0.88, ry * 0.8);
  };
  turned(c, s, {
    ...stone,
    y0: 0,
    y1: -16,
    half: () => r * 1.04,
    line: 2,
  });
  turned(c, s, {
    ...stone,
    y0: -16,
    y1: -70,
    half: (t) => r * (0.9 + 0.1 * t + Math.sin(Math.PI * t) * -0.03),
    at: (u, t, col) => {
      // Panels cut in the wall, a gilt line over them.
      const f = ((((Math.asin(u) / Math.PI) * 9 + 0.5) % 1) + 1) % 1;
      if (t > 0.86) return PROM.gold;
      return t > 0.18 && t < 0.72 && f > 0.16 && f < 0.84
        ? tone(col, f < 0.24 || t > 0.64 ? -0.24 : -0.08)
        : col;
    },
  });
  rim(-70, r, r * 0.2);
  const tier = (y: number, wide: number, tall: number, foot: number) => {
    turned(c, s, {
      ...stone,
      y0: foot,
      y1: y + tall * 0.42,
      half: (t) => wide * (0.17 + 0.08 * Math.cos(t * 9)),
    });
    turned(c, s, {
      ...stone,
      y0: y + tall * 0.42,
      y1: y,
      half: (t) => wide * (0.22 + 0.78 * Math.sqrt(t)),
    });
    rim(y, wide, wide * 0.17);
  };
  const fall = (y: number, wide: number, to: number, seedOf: number) => {
    const k = rng(seedOf);
    for (let i = 0; i < 26; i++) {
      const u = (i / 25) * 2 - 1,
        x = u * wide,
        y0 = y + Math.sqrt(1 - u * u) * wide * 0.17;
      const drop = to - y0 + Math.sqrt(1 - u * u) * wide * 0.2;
      c.beginPath();
      c.moveTo(x, y0);
      c.quadraticCurveTo(x + u * 11, y0 + drop * 0.35, x + u * 16, y0 + drop);
      c.strokeStyle = css(
        mix(PROM.water, PROM.white, 0.5 + k() * 0.5),
        0.35 + k() * 0.45,
      );
      whiteLine(c, s, 1.6 + k() * 2.4);
    }
    for (let i = 0; i < 22; i++) {
      const u = k() * 2 - 1;
      blob(
        c,
        u * (wide + 14),
        to + Math.sqrt(1 - u * u) * wide * 0.17,
        9,
        5,
        PROM.white,
        0.6,
      );
    }
  };
  tier(-196, r * 0.52, 60, -76);
  fall(-196, r * 0.5, -72, seed + 1);
  tier(-292, r * 0.27, 40, -200);
  fall(-292, r * 0.26, -198, seed + 2);
  // The jet: a plume of drops.
  const k = rng(seed + 3);
  for (let i = 0; i < 70; i++) {
    const t = k(),
      x = (k() - 0.5) * 34 * (0.3 + (1 - t) * 1.1),
      y = -294 - 78 * Math.sin(Math.PI * 0.5 * t);
    blob(
      c,
      x,
      y,
      5 + k() * 5,
      6 + k() * 7,
      mix(PROM.water, PROM.white, k()),
      0.6,
    );
  }
}
/** A stroke of light on water, in whatever color is set. */
const whiteLine = (c: Ctx, s: number, w: number) => {
  c.lineWidth = pen((w * Math.max(0.6, Math.sqrt(s))) / s);
  c.lineCap = "round";
  c.stroke();
};

/** A crystal bird with its wings raised, cut in facets, on a plinth. */
export function crystalStatue(
  c: Ctx,
  s: number,
  haze: Haze,
  { side, seed, tint }: { side: number; seed: number; tint: number },
) {
  marbleBlock(c, s, haze, { x: 0, y: 0, w: 150, h: 34, top: 12, seed });
  marbleBlock(c, s, haze, {
    x: 0,
    y: -40,
    w: 112,
    h: 92,
    top: 9,
    seed: seed + 1,
  });
  c.fillStyle = css(haze(PROM.gold));
  c.fillRect(-56, -124, 112, 7);
  const o = -138;
  const P = (x: number, y: number): Spot => [x, o - y];
  // Points of the figure, then its facets.
  const facets: Spot[][] = [
    // The far wing.
    [P(8, 104), P(66, 232), P(38, 150)],
    [P(8, 104), P(38, 150), P(34, 92)],
    [P(38, 150), P(66, 232), P(92, 188)],
    [P(38, 150), P(92, 188), P(74, 132)],
    [P(38, 150), P(74, 132), P(34, 92)],
    // The tail and body.
    [P(-6, 26), P(52, 8), P(24, 52)],
    [P(24, 52), P(52, 8), P(70, 20)],
    [P(-34, 62), P(-6, 26), P(24, 52)],
    [P(-34, 62), P(24, 52), P(-4, 104)],
    [P(24, 52), P(34, 92), P(-4, 104)],
    [P(-34, 62), P(-4, 104), P(-40, 106)],
    // The head and its long beak.
    [P(-40, 106), P(-4, 104), P(-18, 142)],
    [P(-40, 106), P(-18, 142), P(-48, 134)],
    [P(-48, 134), P(-42, 116), P(-104, 116)],
    [P(-18, 142), P(-48, 134), P(-24, 166)],
    // The near wing, raised.
    [P(-6, 98), P(-30, 178), P(-62, 246)],
    [P(-6, 98), P(-62, 246), P(-12, 204)],
    [P(-6, 98), P(-12, 204), P(16, 156)],
    [P(-6, 98), P(16, 156), P(20, 90)],
    // The feet, on a cut base.
    [P(-26, 0), P(34, 0), P(-6, 26)],
    [P(-26, 0), P(-6, 26), P(-24, 34)],
  ];
  c.save();
  c.scale(-side, 1);
  facets.forEach((pts, i) => {
    const k = hash01(i * 2.3, seed + 5);
    const col = mix(
      PROM.glass,
      PROM.prism[(tint + Math.floor(k * 3)) % PROM.prism.length],
      0.35 + k * 0.35,
    );
    trace(c, pts);
    const [a, , b] = pts;
    const g = c.createLinearGradient(a[0], a[1], b[0], b[1]);
    g.addColorStop(0, css(haze(tone(col, k > 0.5 ? 0.6 : 0.1)), 0.94));
    g.addColorStop(1, css(haze(mix(col, PROM.glassDeep, k * 0.6)), 0.94));
    c.fillStyle = g;
    c.fill();
    inkAt(c, s, 1.5, 0.55);
  });
  c.restore();
  // Two glints where the light is held.
  for (const [x, y] of [P(side * 44, 214), P(side * 22, 120)])
    glint(c, x, y, 17);
}
/** A four-point star of light, painted still. */
export function glint(c: Ctx, x: number, y: number, r: number) {
  blob(c, x, y, r * 1.3, r * 1.3, PROM.white, 0.5);
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 - TAU / 4,
      q = i % 2 ? r * 0.16 : r;
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath();
  c.fillStyle = css(PROM.white, 0.95);
  c.fill();
}

/** The photo spot: a gilt frame twice a champion's height, on two steps. */
export const PHOTO = { w: 520, h: 330, foot: 62 } as const;
export function photoFrame(c: Ctx, s: number, haze: Haze) {
  const { w, h, foot } = PHOTO;
  marbleBlock(c, s, haze, { x: 0, y: 0, w: w + 190, h: 30, top: 10, seed: 61 });
  marbleBlock(c, s, haze, { x: 0, y: -34, w: w + 90, h: 26, top: 8, seed: 62 });
  const thick = 40;
  const outer = (o: number): Spot[] => [
    [-w / 2 - o, -foot],
    [-w / 2 - o, -foot - h - o],
    [w / 2 + o, -foot - h - o],
    [w / 2 + o, -foot],
  ];
  // The frame's four mitred pieces, each lit by how it faces.
  const inn = outer(0),
    out = outer(thick);
  const piece = (pts: Spot[], k: number) => {
    trace(c, pts);
    c.fillStyle = css(haze(tone(PROM.gold, k)));
    c.fill();
    inkAt(c, s, 2.2);
  };
  piece([out[0], out[1], inn[1], inn[0]], -0.08);
  piece([out[1], out[2], inn[2], inn[1]], 0.26);
  piece([out[2], out[3], inn[3], inn[2]], 0.1);
  for (const q of [0.3, 0.72]) {
    const mid = outer(thick * q);
    c.beginPath();
    mid.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    inkAt(c, s, 1.3, 0.5);
  }
  // Beading along the gold, a shell at the top, roses in the corners.
  const beads = (a: Spot, b: Spot) => {
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 20);
    for (let i = 0; i <= n; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / n,
        y = a[1] + ((b[1] - a[1]) * i) / n;
      c.beginPath();
      c.arc(x, y, 5.4, 0, TAU);
      c.fillStyle = css(haze(i % 2 ? PROM.goldLit : tone(PROM.gold, 0.2)));
      c.fill();
      inkAt(c, s, 1, 0.55);
    }
  };
  const mid = outer(thick * 0.51);
  beads(mid[0], mid[1]);
  beads(mid[1], mid[2]);
  beads(mid[2], mid[3]);
  sunburst(c, s, haze, 0, -foot - h - thick * 0.7, 74);
  for (const k of [-1, 1])
    flowerHeap(c, s, haze, {
      x: k * (w / 2 + thick * 0.5),
      y: -foot - h + 22,
      w: 130,
      h: 78,
      n: 26,
      seed: 71 + k,
    });
}
/** A gilt half sun: rays over a disc. */
export function sunburst(
  c: Ctx,
  s: number,
  haze: Haze,
  x: number,
  y: number,
  r: number,
) {
  const n = 13;
  for (let i = 0; i < n; i++) {
    const a = Math.PI + ((i + 0.5) / n) * Math.PI,
      w = Math.PI / n / 2.1,
      q = r * (i % 2 ? 0.86 : 1.12);
    trace(c, [
      [x + Math.cos(a - w) * r * 0.42, y + Math.sin(a - w) * r * 0.42],
      [x + Math.cos(a) * q, y + Math.sin(a) * q],
      [x + Math.cos(a + w) * r * 0.42, y + Math.sin(a + w) * r * 0.42],
    ]);
    c.fillStyle = css(haze(i % 2 ? PROM.gold : PROM.goldLit));
    c.fill();
    inkAt(c, s, 1.6);
  }
  c.beginPath();
  c.arc(x, y, r * 0.46, Math.PI, 0);
  c.closePath();
  c.fillStyle = css(haze(tone(PROM.gold, 0.2)));
  c.fill();
  inkAt(c, s, 2);
  c.beginPath();
  c.arc(x, y, r * 0.28, Math.PI, 0);
  c.closePath();
  c.fillStyle = css(haze(PROM.rose));
  c.fill();
  inkAt(c, s, 1.6);
}
