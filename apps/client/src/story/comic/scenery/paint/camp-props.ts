/**
 * The Gladiators' Camp's things at comic size (camp.ts): striped canvas
 * tents that sag between their ropes, the practice ring's posts and rope,
 * the straw dummy, a rack of wooden swords, a barrel, a crate.
 */
import {
  blob,
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  rng,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { VALE } from "./palette";

type P = readonly [number, number];

/** Wood along its length: grain, knots, lit on the west. */
export function timber(c: Ctx, pts: readonly P[], seed: number, along: P) {
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const x = Math.min(...xs),
    y = Math.min(...ys),
    w = Math.max(...xs) - x,
    h = Math.max(...ys) - y;
  const [ax, ay] = along;
  trace(c, pts);
  c.fillStyle = css(VALE.wood);
  c.fill();
  trace(c, pts);
  grain(c, { x, y, w, h }, 1.2, (tx, ty) => {
    const l = tx * ax + ty * ay,
      q = tx * -ay + ty * ax;
    let col = tone(VALE.wood, (fbm(l / 60, q / 3, seed, 3) - 0.5) * 0.8);
    col = tone(
      col,
      ay > ax ? 0.22 - ((tx - x) / w) * 0.5 : 0.2 - ((ty - y) / h) * 0.5,
    );
    return [...col, 255];
  });
  trace(c, pts);
  ink(c, 2.2, 0.85);
}

/**
 * A round tent: a wall under a cone of striped canvas, open in front, a
 * pole through its top with a pennant, guy ropes to pegs.
 */
export function tent(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  stripe: RGB,
  far = 0,
) {
  const w = s * 0.5,
    wall = s * 0.3,
    eave = y - wall,
    top = y - s * 0.98;
  const air = (col: RGB) => mix(col, VALE.haze, far);
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(
      x + s * 0.35,
      y - s * 0.01,
      s * 0.68,
      s * 0.07,
      0,
      0,
      Math.PI * 2,
    );
    g.fill();
  });
  // Guy ropes behind the canvas, each to its peg.
  for (const d of [-1, 1]) {
    c.beginPath();
    c.moveTo(x + d * w * 1.06, eave + s * 0.01);
    c.lineTo(x + d * w * 1.5, y);
    ink(c, 1.8, 0.7);
    c.beginPath();
    c.moveTo(x + d * w * 1.5 + 3, y - s * 0.035);
    c.lineTo(x + d * w * 1.5 - 2, y + 2);
    ink(c, 4.5, 0.85);
  }
  // Which stripe a texel is in: the canvas is a round thing, so stripes
  // crowd toward its sides, and all run to the top.
  const canvasAt = (tx: number, ty: number, half: number, lit: number): RGB => {
    const u = (tx - x) / half;
    const turn = Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI + 0.5;
    const band = Math.floor(turn * 9);
    const cloth = (n: number) => (n % 2 ? stripe : VALE.wool);
    const fold = (turn * 9) % 1;
    // Where two stripes meet, a texel holds some of both: a clean edge.
    const texel =
      13.5 /
      (Math.PI * half * Math.max(0.12, Math.sqrt(1 - Math.min(1, u * u))));
    let col = mix(cloth(band + 1), cloth(band), clamp01(fold / texel));
    // Lit west, shaded east; folds hang between the seams; woven cloth.
    col = tone(col, lit + 0.16 - (u + 1) * 0.24);
    col = tone(col, (Math.sin(fold * Math.PI) - 0.6) * 0.16);
    col = tone(col, -0.2 * clamp01(1 - Math.min(fold, 1 - fold) / 0.06));
    col = tone(col, (fbm(tx / 30, ty / 40, seed, 3) - 0.5) * 0.28);
    col = tone(col, (valueNoise(tx / 1.6, ty / 1.6, seed + 1) - 0.5) * 0.1);
    return air(col);
  };
  // The wall.
  const wallShape: P[] = [
    [x - w * 0.94, eave - 2],
    [x + w * 0.94, eave - 2],
    [x + w, y],
    [x - w, y],
  ];
  trace(c, wallShape);
  c.fillStyle = css(air(VALE.wool));
  c.fill();
  trace(c, wallShape);
  grain(c, { x: x - w, y: eave - 2, w: w * 2, h: wall + 2 }, 1.5, (tx, ty) => {
    const damp = clamp01((ty - y + s * 0.05) / (s * 0.05));
    // In the roof's shade just under the eave, dusty at the foot.
    const shade = clamp01(1 - (ty - eave) / (s * 0.1)) * 0.3;
    return [
      ...mix(canvasAt(tx, ty, w * 1.01, -shade), VALE.soil, damp * 0.35),
      255,
    ];
  });
  trace(c, wallShape);
  ink(c, 2.4, 0.85);
  // The doorway: dark inside, one flap tied back, its lining lit.
  const dw = w * 0.34;
  c.beginPath();
  c.moveTo(x - dw, y);
  c.quadraticCurveTo(x - dw * 0.7, eave + wall * 0.2, x, eave - 2);
  c.quadraticCurveTo(x + dw * 0.7, eave + wall * 0.2, x + dw, y);
  c.closePath();
  const dark = c.createLinearGradient(0, eave, 0, y);
  dark.addColorStop(0, css(air([46, 30, 26])));
  dark.addColorStop(1, css(air([92, 62, 44])));
  c.fillStyle = dark;
  c.fill();
  ink(c, 2.2, 0.85);
  for (const d of [-1, 1]) {
    c.beginPath();
    c.moveTo(x, eave - 2);
    c.quadraticCurveTo(
      x + d * dw * 0.5,
      eave + wall * 0.35,
      x + d * dw * 0.72,
      y - wall * 0.42,
    );
    c.quadraticCurveTo(x + d * dw * 1.15, y - wall * 0.2, x + d * dw * 1.02, y);
    c.lineTo(x + d * dw * 1.42, y);
    c.quadraticCurveTo(x + d * dw * 1.3, eave + wall * 0.4, x, eave - 2);
    c.closePath();
    c.fillStyle = css(air(tone(VALE.wool, d < 0 ? -0.18 : 0.12)));
    c.fill();
    ink(c, 1.8, 0.8);
  }
  // The roof: a cone that sags a little, its scalloped edge over the wall.
  const sag = s * 0.05;
  const lap = 8;
  const roof = () => {
    c.beginPath();
    c.moveTo(x, top);
    c.quadraticCurveTo(x + w * 0.42, (top + eave) / 2 + sag, x + w * 1.1, eave);
    for (let k = lap; k > 0; k--) {
      const a = x + w * 1.1 * Math.cos(((lap - k) / lap) * Math.PI),
        b = x + w * 1.1 * Math.cos(((lap - k + 1) / lap) * Math.PI);
      const low = (t: number) => eave + s * 0.05 * Math.sin(t * Math.PI);
      c.quadraticCurveTo(
        (a + b) / 2,
        low((lap - k + 0.5) / lap) + s * 0.07,
        b,
        low((lap - k + 1) / lap),
      );
    }
    c.quadraticCurveTo(x - w * 0.42, (top + eave) / 2 + sag, x, top);
    c.closePath();
  };
  roof();
  c.fillStyle = css(air(VALE.wool));
  c.fill();
  roof();
  grain(
    c,
    { x: x - w * 1.12, y: top, w: w * 2.24, h: eave - top + s * 0.13 },
    1.5,
    (tx, ty) => {
      const t = clamp01((ty - top) / (eave - top));
      return [
        ...canvasAt(tx, ty, w * 1.1 * Math.max(0.02, t ** 1.12), 0.08),
        255,
      ];
    },
  );
  roof();
  ink(c, 2.6, 0.85);
  // The pole's end and its pennant, blowing east.
  c.beginPath();
  c.moveTo(x, top + 4);
  c.lineTo(x, top - s * 0.17);
  ink(c, 4, 0.9);
  c.beginPath();
  c.moveTo(x + 1, top - s * 0.17);
  c.quadraticCurveTo(
    x + s * 0.08,
    top - s * 0.19,
    x + s * 0.18,
    top - s * 0.12,
  );
  c.quadraticCurveTo(x + s * 0.08, top - s * 0.11, x + 1, top - s * 0.07);
  c.closePath();
  c.fillStyle = css(air(stripe));
  c.fill();
  ink(c, 2, 0.85);
}

/** The practice ring's rope fence from x0 to x1: posts and two sagging ropes. */
export function ropes(
  c: Ctx,
  x0: number,
  x1: number,
  y: number,
  h: number,
  posts: number,
  seed: number,
) {
  const step = (x1 - x0) / (posts - 1);
  castShade(
    c,
    (g) => {
      for (let i = 0; i < posts; i++) {
        g.beginPath();
        g.ellipse(
          x0 + i * step + h * 0.35,
          y,
          h * 0.42,
          h * 0.05,
          0,
          0,
          Math.PI * 2,
        );
        g.fill();
      }
    },
    4,
  );
  for (const at of [0.8, 0.45])
    for (let i = 0; i < posts - 1; i++) {
      const a = x0 + i * step,
        b = a + step;
      const path = () => {
        c.beginPath();
        c.moveTo(a, y - h * at);
        c.quadraticCurveTo((a + b) / 2, y - h * at + h * 0.2, b, y - h * at);
      };
      path();
      ink(c, h * 0.1, 0.9);
      path();
      c.lineWidth = pen(h * 0.048);
      c.strokeStyle = css(tone(VALE.roadLit, 0.1));
      c.stroke();
    }
  for (let i = 0; i < posts; i++) {
    const x = x0 + i * step,
      t = h * 0.055;
    timber(
      c,
      [
        [x - t, y],
        [x - t * 0.9, y - h * 0.95],
        [x, y - h * (0.99 + hash01(i, seed) * 0.05)],
        [x + t * 0.9, y - h * 0.95],
        [x + t, y],
      ],
      seed + i,
      [0, 1],
    );
  }
}

/** The dummy's picture: alone, so it can wobble (camp-dummy.webp). */
export const DUMMY_SIZE = { w: 420, h: 620 } as const;

/** Straw per texel, combed along `lean`. */
const strawAt = (x: number, y: number, seed: number, light: number): RGB => {
  const strand = fbm(x / 3.2 + y / 40, y / 46, seed, 3);
  let col = mix(VALE.grass, VALE.grassLit, clamp01(strand * 1.7 - 0.35));
  col = tone(col, light + (strand - 0.5) * 0.7);
  return col;
};

/** A straw practice dummy on its post: sacking head, arms on a crossbar, a target. */
export function dummy(c: Ctx) {
  const x = DUMMY_SIZE.w / 2,
    y = DUMMY_SIZE.h - 22;
  const r = rng(12);
  timber(
    c,
    [
      [x - 15, y],
      [x - 13, 210],
      [x + 13, 210],
      [x + 15, y],
    ],
    3,
    [0, 1],
  );
  // The crossbar and its straw arms.
  timber(
    c,
    [
      [x - 168, 262],
      [x - 168, 242],
      [x + 168, 236],
      [x + 168, 256],
    ],
    4,
    [1, 0],
  );
  for (const d of [-1, 1]) {
    const arm: P[] = [
      [x + d * 50, 218],
      [x + d * 142, 224],
      [x + d * 150, 250],
      [x + d * 142, 276],
      [x + d * 50, 288],
    ];
    trace(c, arm);
    grain(c, { x: x - 160, y: 210, w: 320, h: 84 }, 1.2, (tx, ty) => [
      ...strawAt(ty * 1.3, tx * 1.3, 8, 0.14 - (ty - 218) / 170),
      255,
    ]);
    trace(c, arm);
    ink(c, 2.6, 0.85);
    // Loose straws at the wrist.
    for (let k = 0; k < 9; k++) {
      const yy = 226 + k * 6;
      c.beginPath();
      c.moveTo(x + d * 144, yy);
      c.lineTo(x + d * (166 + r() * 16), yy + (k - 4) * 2.6);
      c.lineWidth = pen(4);
      c.strokeStyle = css(tone(VALE.grassLit, (r() - 0.5) * 0.6));
      c.stroke();
    }
  }
  // The body: a tied sheaf, waisted.
  const body = () => {
    c.beginPath();
    c.moveTo(x - 66, 196);
    c.bezierCurveTo(x - 96, 260, x - 62, 320, x - 58, 344);
    c.bezierCurveTo(x - 66, 380, x - 86, 420, x - 92, 446);
    c.lineTo(x + 92, 446);
    c.bezierCurveTo(x + 86, 420, x + 66, 380, x + 58, 344);
    c.bezierCurveTo(x + 62, 320, x + 96, 260, x + 66, 196);
    c.closePath();
  };
  body();
  c.fillStyle = css(VALE.grass);
  c.fill();
  body();
  grain(c, { x: x - 100, y: 190, w: 200, h: 260 }, 1.2, (tx, ty) => [
    ...strawAt(tx, ty, 5, 0.2 - (tx - x + 90) / 330),
    255,
  ]);
  for (let k = 0; k < 26; k++) {
    const sx = x - 90 + (k / 25) * 180;
    c.beginPath();
    c.moveTo(sx, 438);
    c.lineTo(sx + (sx - x) * 0.12 + (r() - 0.5) * 12, 462 + r() * 18);
    c.lineWidth = pen(4.5);
    c.strokeStyle = css(tone(VALE.grass, (r() - 0.45) * 0.7));
    c.stroke();
  }
  body();
  ink(c, 3, 0.85);
  // Ropes round the neck and the waist.
  for (const [ty, w] of [
    [200, 66],
    [344, 59],
  ]) {
    for (let k = 0; k < 2; k++) {
      c.beginPath();
      c.moveTo(x - w, ty + k * 8);
      c.quadraticCurveTo(x, ty + 14 + k * 8, x + w, ty + k * 8);
      c.lineWidth = pen(12);
      c.strokeStyle = css(VALE.woodShade);
      c.stroke();
      c.lineWidth = pen(7.3);
      c.strokeStyle = css(VALE.roadLit);
      c.stroke();
    }
  }
  // A painted target on its chest, scuffed.
  for (const [rr, col] of [
    [42, VALE.wool],
    [30, VALE.rockMid],
    [18, VALE.wool],
    [8, VALE.rockMid],
  ] as const) {
    c.beginPath();
    c.ellipse(x - 4, 272, rr, rr * 1.02, 0, 0, Math.PI * 2);
    grain(c, { x: x - 50, y: 226, w: 100, h: 92 }, 1.5, (tx, ty) => {
      const scuff = fbm(tx / 9, ty / 9, 21, 3);
      return [...tone(col, 0.05 - (tx - x) / 300), scuff > 0.62 ? 110 : 245];
    });
  }
  c.beginPath();
  c.ellipse(x - 4, 272, 42, 43, 0, 0, Math.PI * 2);
  ink(c, 1.8, 0.6);
  // The head: a stuffed sack, stitched eyes and a patient smile.
  const head = () => {
    c.beginPath();
    c.moveTo(x - 34, 196);
    c.bezierCurveTo(x - 104, 170, x - 92, 52, x - 6, 46);
    c.bezierCurveTo(x + 92, 44, x + 104, 168, x + 36, 196);
    c.closePath();
  };
  // Straw poking out of the top.
  for (let k = 0; k < 9; k++) {
    c.beginPath();
    c.moveTo(x - 8 + k * 2, 58);
    c.quadraticCurveTo(x - 20 + k * 6, 34, x - 40 + k * 10, 22 + r() * 14);
    c.lineWidth = pen(5.3);
    c.strokeStyle = css(tone(VALE.grassLit, (r() - 0.5) * 0.6));
    c.stroke();
  }
  head();
  c.fillStyle = css(VALE.road);
  c.fill();
  head();
  grain(c, { x: x - 104, y: 40, w: 208, h: 160 }, 1.2, (tx, ty) => {
    const weave =
      (Math.sin(tx * 1.25) + Math.sin(ty * 1.25)) * 0.035 +
      (fbm(tx / 24, ty / 24, 31, 3) - 0.5) * 0.4;
    const round = Math.hypot((tx - x + 34) / 130, (ty - 96) / 120);
    return [...tone(VALE.road, 0.2 - round * 0.5 + weave), 255];
  });
  head();
  ink(c, 3, 0.85);
  for (const d of [-1, 1])
    for (const t of [-1, 1]) {
      c.beginPath();
      c.moveTo(x + d * 34 - 11, 112 - t * 11);
      c.lineTo(x + d * 34 + 11, 112 + t * 11);
      ink(c, 6, 0.9);
    }
  c.beginPath();
  c.moveTo(x - 32, 150);
  c.quadraticCurveTo(x, 170, x + 32, 150);
  ink(c, 4.5, 0.9);
  for (let k = 0; k < 5; k++) {
    const t = k / 4;
    const mx = x - 32 + t * 64,
      my = 150 + Math.sin(t * Math.PI) * 10;
    c.beginPath();
    c.moveTo(mx, my - 6);
    c.lineTo(mx, my + 6);
    ink(c, 3, 0.85);
  }
}

/** A rack of wooden practice swords, stood on their points, hilts up. */
export function swordRack(c: Ctx, x: number, y: number, s: number) {
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(x + s * 0.3, y, s * 0.75, s * 0.07, 0, 0, Math.PI * 2);
    g.fill();
  });
  const rail = (at: number, seed: number) =>
    timber(
      c,
      [
        [x - s * 0.54, y - s * at],
        [x - s * 0.54, y - s * (at + 0.07)],
        [x + s * 0.54, y - s * (at + 0.07)],
        [x + s * 0.54, y - s * at],
      ],
      seed,
      [1, 0],
    );
  // The back rail they lean on, the swords, then the rail before them.
  rail(0.5, 75);
  for (let i = 0; i < 4; i++)
    practiceSword(c, x + (i - 1.5) * s * 0.23, y - s * 0.07, s, 40 + i);
  rail(0.13, 71);
  for (const d of [-1, 1])
    timber(
      c,
      [
        [x + d * s * 0.52 - s * 0.045, y],
        [x + d * s * 0.5 - s * 0.04, y - s * 0.66],
        [x + d * s * 0.5 + s * 0.04, y - s * 0.66],
        [x + d * s * 0.52 + s * 0.045, y],
      ],
      60 + d,
      [0, 1],
    );
}

/** One of them, its point at (x, y): blade, guard, wrapped grip, pommel. */
function practiceSword(c: Ctx, x: number, y: number, s: number, seed: number) {
  const t = s * 0.045,
    guard = y - s * 0.68;
  trace(c, [
    [x, y],
    [x - t, y - s * 0.09],
    [x - t, guard],
    [x + t, guard],
    [x + t, y - s * 0.09],
  ]);
  const blade = c.createLinearGradient(x - t, 0, x + t, 0);
  blade.addColorStop(0, css(tone(VALE.woodLit, 0.42)));
  blade.addColorStop(0.5, css(tone(VALE.woodLit, 0.2)));
  blade.addColorStop(0.55, css(VALE.wood));
  blade.addColorStop(1, css(tone(VALE.wood, -0.12)));
  c.fillStyle = blade;
  c.fill();
  ink(c, 2, 0.85);
  c.beginPath();
  c.moveTo(x, guard);
  c.lineTo(x, guard - s * 0.2);
  ink(c, s * 0.1, 0.9);
  c.lineWidth = pen(s * 0.066);
  c.strokeStyle = css(VALE.rockShade);
  c.stroke();
  timber(
    c,
    [
      [x - s * 0.1, guard + s * 0.025],
      [x - s * 0.1, guard - s * 0.03],
      [x + s * 0.1, guard - s * 0.03],
      [x + s * 0.1, guard + s * 0.025],
    ],
    seed,
    [1, 0],
  );
  c.beginPath();
  c.arc(x, guard - s * 0.23, s * 0.045, 0, Math.PI * 2);
  c.fillStyle = css(VALE.wood);
  c.fill();
  ink(c, 1.8, 0.85);
}

/** A water barrel: staves, two hoops, full to the brim. */
export function barrel(c: Ctx, x: number, y: number, s: number, seed: number) {
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(x + s * 0.45, y - 2, s * 0.62, s * 0.1, 0, 0, Math.PI * 2);
    g.fill();
  });
  const h = s * 1.15,
    w = s * 0.4;
  const body = () => {
    c.beginPath();
    c.moveTo(x - w * 0.86, y - h);
    c.quadraticCurveTo(x - w * 1.2, y - h / 2, x - w * 0.86, y - s * 0.04);
    c.quadraticCurveTo(x, y + s * 0.08, x + w * 0.86, y - s * 0.04);
    c.quadraticCurveTo(x + w * 1.2, y - h / 2, x + w * 0.86, y - h);
    c.closePath();
  };
  body();
  c.fillStyle = css(VALE.wood);
  c.fill();
  body();
  grain(
    c,
    { x: x - w * 1.1, y: y - h, w: w * 2.2, h: h + s * 0.06 },
    1.2,
    (tx, ty) => {
      const u = (tx - x) / (w * 1.08);
      const stave =
        (Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI) * 9 + 4.5;
      let col = tone(VALE.wood, 0.22 - (u + 1) * 0.32);
      col = tone(col, (hash01(Math.floor(stave), seed) - 0.5) * 0.2);
      col = tone(col, (fbm(tx / 4, ty / 50, seed, 3) - 0.5) * 0.5);
      if (stave % 1 < 0.08) col = tone(col, -0.5);
      return [...col, 255];
    },
  );
  c.save();
  body();
  c.clip();
  for (const at of [0.2, 0.76]) {
    c.beginPath();
    c.moveTo(x - w * 1.2, y - h * at - 2);
    c.quadraticCurveTo(x, y - h * at + s * 0.1, x + w * 1.2, y - h * at - 2);
    c.lineWidth = pen(s * 0.113);
    c.strokeStyle = css(VALE.stoneDeep);
    c.stroke();
    c.lineWidth = pen(s * 0.024);
    c.strokeStyle = css(VALE.stone, 0.45);
    c.stroke();
  }
  c.restore();
  body();
  ink(c, 2.6, 0.85);
  c.beginPath();
  c.ellipse(x, y - h, w * 0.87, s * 0.1, 0, 0, Math.PI * 2);
  c.fillStyle = css(VALE.woodLit);
  c.fill();
  ink(c, 2.2, 0.85);
  c.beginPath();
  c.ellipse(x, y - h + s * 0.012, w * 0.7, s * 0.07, 0, 0, Math.PI * 2);
  c.fillStyle = css(mix(VALE.zenith, VALE.pineDeep, 0.35));
  c.fill();
  blob(c, x - w * 0.25, y - h + 1, w * 0.3, s * 0.025, VALE.cloudLit, 0.7);
}
