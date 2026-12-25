/**
 * Before the Coliseum's great gate (chapter 1: Wombolder's third plan, the
 * old knock, the morning it opens). `gate-wall`: the outer wall over the
 * sandy forecourt, its deep arch cut clean through the picture, Sir
 * Prickle's mailbox, the ring of old stones the knock is done in. Behind
 * the arch, as pictures of their own: `gate-inside`, the dark passage with
 * the sand far down it, and `gate-slab`, the gate itself, which rises. The
 * pillar in the ring is the square's Humming Pillar's twin (square.ts).
 */
import { FRAME, ROAD_BOTTOM } from "../vale-frame";
import {
  bloom,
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
import { timber } from "./camp-props";
import { VALE } from "./palette";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { masonryAt } from "./stonework";
import { tufts } from "./vale-ground";
import { bush, pebble, rock } from "./vale-props";
import { skyDome, wisps } from "./vale-sky";

const { w: W, h: H } = FRAME;
const WALL_TOP = H * 0.13,
  WALL_FOOT = H * 0.7;

/** The arch: its middle, half its width, the height it springs from. */
const ARCH = { x: W * 0.6, half: 285, spring: H * 0.4 } as const;
/** What the gate and the passage fill: a little more than the arch. */
export const ARCH_BOX = {
  x: ARCH.x - 310,
  y: H * 0.4 - 306,
  w: 620,
  h: WALL_FOOT - H * 0.4 + 330,
} as const;
/**
 * The ring the knock is done in. Its middle, the pillar's foot, is behind
 * the cast's feet (GATE_BACKDROPS).
 */
const RING = { x: W * 0.402, y: H * 0.812, rx: 320, ry: 52 } as const;

/** The arch's outline, `out` wider all round. */
function arch(c: Ctx, out = 0) {
  const { x, half, spring } = ARCH;
  c.moveTo(x - half - out, WALL_FOOT + 6);
  c.lineTo(x - half - out, spring);
  c.arc(x, spring, half + out, Math.PI, 0);
  c.lineTo(x + half + out, WALL_FOOT + 6);
  c.closePath();
}

function wall(c: Ctx) {
  const face = () => {
    c.beginPath();
    c.rect(0, WALL_TOP, W, WALL_FOOT - WALL_TOP);
  };
  face();
  grain(
    c,
    { x: 0, y: WALL_TOP, w: W, h: WALL_FOOT - WALL_TOP },
    1.5,
    (x, y) => {
      const v = (y - WALL_TOP) / (WALL_FOOT - WALL_TOP);
      let col = masonryAt(x, y - WALL_TOP, {
        course: 66,
        block: 150,
        seed: 61,
        base: VALE.stone,
        moss: v > 0.8 ? 0.2 : 0.02,
      });
      col = tone(col, 0.05 - clamp01(1 - v / 0.12) * 0.28);
      // Rain down the face from the coping's joints; sand at its foot.
      const drip = valueNoise(x / 14, 3, 65);
      if (drip > 0.74)
        col = tone(col, -(drip - 0.74) * clamp01(1 - v * 1.2) * 0.9);
      col = mix(col, VALE.road, clamp01((v - 0.88) / 0.12) * 0.5);
      return [...col, 255];
    },
  );
  // Buttresses, one each side and at the frame's sides, lit on the west.
  for (const k of [0.19, 0.315, 0.483, 0.717, 0.87]) buttress(c, W * k);
  // The coping.
  c.beginPath();
  c.rect(0, WALL_TOP - 22, W, 44);
  grain(c, { x: 0, y: WALL_TOP - 22, w: W, h: 44 }, 1.5, (x, y) => [
    ...tone(
      masonryAt(x, 30, { course: 60, block: 230, seed: 63, base: VALE.stone }),
      y < WALL_TOP - 12 ? 0.26 : y > WALL_TOP + 12 ? -0.3 : 0.08,
    ),
    255,
  ]);
  for (const y of [WALL_TOP - 22, WALL_TOP + 22]) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(W, y);
    ink(c, 2.4, 0.75);
  }
}

function buttress(c: Ctx, x: number) {
  const half = 46,
    top = WALL_TOP + 22;
  castShade(c, (g) => {
    g.beginPath();
    g.rect(x + half - 4, top + 8, 44, WALL_FOOT - top - 8);
    g.fill();
  });
  const body: [number, number][] = [
    [x - half, top],
    [x + half, top],
    [x + half + 12, WALL_FOOT + 4],
    [x - half - 12, WALL_FOOT + 4],
  ];
  trace(c, body);
  grain(
    c,
    { x: x - half - 14, y: top, w: half * 2 + 28, h: WALL_FOOT - top + 4 },
    1.5,
    (tx, ty) => [
      ...tone(
        masonryAt(tx, ty, {
          course: 66,
          block: 84,
          seed: 67,
          base: VALE.stone,
          moss: 0.05,
        }),
        0.18 - ((tx - x) / half) * 0.16 - clamp01(1 - (ty - top) / 40) * 0.25,
      ),
      255,
    ],
  );
  trace(c, body);
  ink(c, 2.4, 0.7);
}

/** The arch's ring of cut stones, its jamb's shade, then its hole. */
function archway(c: Ctx) {
  const { x, half, spring } = ARCH;
  const band = 62;
  c.beginPath();
  arch(c, band);
  grain(
    c,
    { x: x - half - band, y: spring - half - band, w: (half + band) * 2, h: H },
    1.5,
    (tx, ty) => {
      const a = Math.atan2(ty - spring, tx - x);
      const n = ty > spring ? 20 + ty / 64 : (a / Math.PI) * 17;
      const seam = ((n % 1) + 1) % 1;
      let col = tone(
        VALE.stone,
        0.24 - (tx - x) / 1500 + (hash01(Math.floor(n), 5) - 0.5) * 0.22,
      );
      col = tone(col, (fbm(tx / 26, ty / 20, 6, 3) - 0.5) * 0.3);
      if (seam < 0.05) col = tone(col, -0.45);
      return [...col, 255];
    },
  );
  c.beginPath();
  arch(c, band);
  ink(c, 2.8, 0.8);
  // The keystone: an amber drop set in it.
  bloom(c, x, spring - half - band / 2, 70, 60, VALE.amber, 0.3);
  c.beginPath();
  c.ellipse(x, spring - half - band / 2, 15, 21, 0, 0, Math.PI * 2);
  c.fillStyle = css(VALE.amber);
  c.fill();
  ink(c, 2.2, 0.85);
  c.save();
  c.globalCompositeOperation = "destination-out";
  c.beginPath();
  arch(c);
  c.fill();
  c.restore();
  c.beginPath();
  arch(c);
  ink(c, 3.2, 0.9);
}

/** Long pennants of the Coliseum's blue and gold, either side of the arch. */
function banner(c: Ctx, x: number, col: RGB) {
  const top = WALL_TOP + 62,
    w = 92,
    h = 250;
  const cloth = () => {
    c.beginPath();
    c.moveTo(x - w / 2, top);
    c.lineTo(x + w / 2, top);
    c.quadraticCurveTo(x + w / 2 + 7, top + h * 0.5, x + w / 2 - 2, top + h);
    c.lineTo(x, top + h - 38);
    c.lineTo(x - w / 2 - 2, top + h);
    c.quadraticCurveTo(x - w / 2 + 6, top + h * 0.5, x - w / 2, top);
    c.closePath();
  };
  castShade(c, (g) => {
    g.beginPath();
    g.rect(x - w / 2 + 14, top + 10, w, h - 20);
    g.fill();
  });
  cloth();
  grain(c, { x: x - w, y: top, w: w * 2, h }, 1.5, (tx, ty) => {
    const fold = Math.sin((tx - x) / 13 + ty / 90) * 0.12;
    const hem = ty - top < 16 || Math.abs(tx - x) > w / 2 - 9;
    return [
      ...tone(
        hem ? VALE.amber : col,
        fold - (tx - x) / 700 + (fbm(tx / 3, ty / 3, 4, 2) - 0.5) * 0.12,
      ),
      255,
    ];
  });
  cloth();
  ink(c, 2.4, 0.8);
  timber(
    c,
    [
      [x - w / 2 - 14, top - 9],
      [x + w / 2 + 14, top - 9],
      [x + w / 2 + 14, top + 5],
      [x - w / 2 - 14, top + 5],
    ],
    7,
    [1, 0],
  );
}

/** Packed sand before the gate, its middle worn pale by feet. */
function forecourt(c: Ctx) {
  c.beginPath();
  c.rect(0, WALL_FOOT, W, H - WALL_FOOT);
  grain(c, { x: 0, y: WALL_FOOT, w: W, h: H - WALL_FOOT }, 1.5, (x, y) => {
    const near = (y - WALL_FOOT) / (H - WALL_FOOT);
    const path = clamp01(1 - Math.abs(x - ARCH.x + near * 260) / 620);
    let col = mix(VALE.road, VALE.roadLit, path * 0.8);
    const fine = 0.5 + near;
    col = tone(col, (fbm(x / (80 * fine), y / (12 * fine), 72, 3) - 0.5) * 0.3);
    col = tone(col, (valueNoise(x / 1.8, y / 1.8, 73) - 0.5) * 0.2);
    // The wall's shade along its foot; grass creeping in from the sides.
    col = tone(col, -clamp01(1 - near / 0.14) * 0.32);
    const wild = clamp01(
      (Math.abs(x / W - 0.5) -
        0.3 +
        (fbm(x / 120, y / 26, 74, 3) - 0.5) * 0.2) *
        9,
    );
    return [...mix(col, VALE.grass, wild * 0.8), 255];
  });
  c.beginPath();
  c.moveTo(0, WALL_FOOT);
  c.lineTo(ARCH.x - ARCH.half, WALL_FOOT);
  c.moveTo(ARCH.x + ARCH.half, WALL_FOOT);
  c.lineTo(W, WALL_FOOT);
  ink(c, 1.8, 0.45);
  // The sill the slab comes down on.
  c.beginPath();
  c.rect(ARCH.x - ARCH.half - 8, WALL_FOOT - 4, ARCH.half * 2 + 16, 22);
  grain(
    c,
    { x: ARCH.x - 320, y: WALL_FOOT - 4, w: 640, h: 22 },
    1.5,
    (x, y) => [
      ...tone(
        masonryAt(x, y, { course: 40, block: 170, seed: 75, base: VALE.stone }),
        y < WALL_FOOT + 6 ? 0.2 : -0.16,
      ),
      255,
    ],
  );
  c.beginPath();
  c.rect(ARCH.x - ARCH.half - 8, WALL_FOOT - 4, ARCH.half * 2 + 16, 22);
  ink(c, 2, 0.7);
}

/** The ring: flat old stones set in the sand, each its own, some mossed. */
function ring(c: Ctx) {
  const { x, y, rx, ry } = RING;
  c.beginPath();
  c.ellipse(x, y, rx * 0.93, ry * 0.9, 0, 0, Math.PI * 2);
  grain(c, { x: x - rx, y: y - ry, w: rx * 2, h: ry * 2 }, 1.5, (tx, ty) => {
    const d = Math.hypot((tx - x) / rx, (ty - y) / ry);
    return [
      ...tone(
        VALE.roadLit,
        Math.sin(d * 40 + fbm(tx / 70, ty / 16, 5, 2) * 4) * 0.05,
      ),
      255 * clamp01((1 - d) * 5) * 0.8,
    ];
  });
  const n = 22,
    r = rng(81);
  // Far side first: the near stones stand in front.
  const at = Array.from({ length: n }, (_, i) => (i / n) * Math.PI * 2).sort(
    (a, b) => Math.sin(a) - Math.sin(b),
  );
  for (const a of at) {
    const px = x + Math.cos(a) * rx,
      py = y + Math.sin(a) * ry,
      near = 0.85 + Math.sin(a) * 0.2;
    rock(c, px, py + 10, (30 + r() * 10) * near, 400 + Math.round(a * 50));
  }
}

/** Sir Prickle's mailbox on its post by the gate, stuffed to its lid. */
function mailbox(c: Ctx, x: number, y: number) {
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(x + 46, y, 66, 9, 0, 0, Math.PI * 2);
    g.fill();
  });
  timber(
    c,
    [
      [x - 9, y],
      [x - 8, y - 110],
      [x + 8, y - 110],
      [x + 9, y],
    ],
    21,
    [0, 1],
  );
  // The letters first: they stick out from under its lid.
  const r = rng(9);
  for (let i = 0; i < 6; i++) {
    c.save();
    c.translate(x - 38 + i * 15, y - 172 + r() * 8);
    c.rotate((r() - 0.5) * 0.9);
    c.beginPath();
    c.rect(-17, -24, 34, 40);
    c.fillStyle = css(i % 3 ? [250, 243, 226] : [242, 208, 196]);
    c.fill();
    ink(c, 1.8, 0.75);
    c.beginPath();
    c.moveTo(-17, -24);
    c.lineTo(0, -8);
    c.lineTo(17, -24);
    ink(c, 1.4, 0.6);
    c.restore();
  }
  const box: [number, number][] = [
    [x - 54, y - 160],
    [x + 54, y - 160],
    [x + 50, y - 92],
    [x - 50, y - 92],
  ];
  trace(c, box);
  grain(c, { x: x - 56, y: y - 162, w: 112, h: 72 }, 1.3, (tx, ty) => [
    ...tone(
      [86, 104, 146],
      0.16 -
        (tx - x) / 260 -
        (ty - y + 126) / 300 +
        (fbm(tx / 14, ty / 3, 3, 2) - 0.5) * 0.24,
    ),
    255,
  ]);
  trace(c, box);
  ink(c, 2.4, 0.85);
  c.beginPath();
  c.rect(x - 28, y - 140, 56, 9);
  c.fillStyle = css([36, 28, 34]);
  c.fill();
  ink(c, 1.6, 0.8);
  c.beginPath();
  c.arc(x, y - 112, 7, 0, Math.PI * 2);
  c.fillStyle = css(VALE.amber);
  c.fill();
  ink(c, 1.6, 0.8);
}

function gateWall(c: Ctx) {
  skyDome(c);
  wisps(c);
  wall(c);
  banner(c, W * 0.437, [78, 95, 136]);
  banner(c, W * 0.762, [78, 95, 136]);
  archway(c);
  forecourt(c);
  for (const [k, y, s, seed] of [
    [0.16, 0.725, 34, 11],
    [0.27, 0.72, 24, 12],
    [0.845, 0.722, 30, 13],
    [0.93, 0.73, 40, 14],
  ] as const)
    bush(c, W * k, H * y, s, seed);
  mailbox(c, W * 0.722, H * 0.775);
  ring(c);
  const r = rng(82);
  for (let i = 0; i < 60; i++)
    pebble(c, r() * W, H * (0.74 + r() * 0.24), 2 + r() * 5, 640 + i);
  c.save();
  // Grass only at the sides: the forecourt is walked bare.
  c.beginPath();
  c.rect(0, 0, W * 0.2, H);
  c.rect(W * 0.8, 0, W * 0.2, H);
  c.clip();
  tufts(c, H * 0.75, H * ROAD_BOTTOM, 500, 85, 20);
  tufts(c, H * 0.95, H + 14, 420, 86, 34);
  c.restore();
}

/** The passage: dark, its far end a low glow over the sand. */
function inside(c: Ctx) {
  const { w, h } = ARCH_BOX;
  const mid = w / 2,
    foot = WALL_FOOT - ARCH_BOX.y;
  const dark: RGB = [34, 24, 28];
  c.fillStyle = css(dark);
  c.fillRect(0, 0, w, h);
  // Its walls and vault, coming nearer to a small bright arch.
  c.beginPath();
  c.rect(0, 0, w, h);
  grain(c, { x: 0, y: 0, w, h }, 1.5, (x, y) => {
    const ex = (x - mid) / 74,
      ey = (y - foot + 34) / 108;
    const d = Math.max(Math.abs(ex), Math.abs(Math.min(0, ey)));
    const depth = 1 / Math.max(1, d);
    const ring = (((depth * 9) % 1) + 1) % 1 < 0.1 ? -0.3 : 0;
    const col = tone(
      mix(dark, VALE.stoneDeep, depth ** 1.2 * 0.9),
      ring * depth + (fbm(x / 18, y / 14, 91, 3) - 0.5) * 0.3 * depth,
    );
    return [...col, 255];
  });
  // Its floor, sand trodden in, pale toward the light.
  const floor: [number, number][] = [
    [0, h],
    [mid - 74, foot - 34],
    [mid + 74, foot - 34],
    [w, h],
  ];
  trace(c, floor);
  grain(c, { x: 0, y: foot - 36, w, h: h - foot + 40 }, 1.5, (x, y) => {
    const near = clamp01((y - foot + 34) / 60);
    return [
      ...mix(
        tone(VALE.road, -0.3),
        dark,
        clamp01(near * 1.1 + (fbm(x / 40, y / 7, 92, 3) - 0.5) * 0.4),
      ),
      255,
    ];
  });
  // The arena's light at the far end, dim: nobody has lit it.
  c.beginPath();
  c.moveTo(mid - 60, foot - 32);
  c.lineTo(mid - 60, foot - 96);
  c.arc(mid, foot - 96, 60, Math.PI, 0);
  c.lineTo(mid + 60, foot - 32);
  c.closePath();
  const g = c.createLinearGradient(0, foot - 156, 0, foot - 32);
  g.addColorStop(0, css([120, 96, 84]));
  g.addColorStop(0.7, css([176, 142, 108]));
  g.addColorStop(1, css([214, 184, 138]));
  c.fillStyle = g;
  c.fill();
  ink(c, 1.8, 0.6);
  bloom(c, mid, foot - 80, 170, 130, [220, 180, 130], 0.26);
}

/** The gate: one great slab of timber and iron, a ram's horns inlaid. */
function slab(c: Ctx) {
  const { w, h } = ARCH_BOX;
  const mid = w / 2,
    foot = WALL_FOOT - ARCH_BOX.y;
  c.beginPath();
  c.rect(0, 0, w, foot);
  grain(c, { x: 0, y: 0, w, h }, 1.4, (x, y) => {
    const plank = Math.floor(x / 62),
      u = (((x / 62) % 1) + 1) % 1;
    let col = tone(VALE.wood, (hash01(plank, 4) - 0.5) * 0.24 - x / w / 3);
    col = tone(col, (fbm(x / 4, y / 90, 95 + plank, 3) - 0.5) * 0.6);
    if (u < 0.05) col = tone(col, -0.55);
    else if (u < 0.12) col = tone(col, 0.16);
    return [...tone(col, -0.12), 255];
  });
  // Iron bands, studded.
  const iron: RGB = [92, 88, 98];
  for (const y of [foot - 470, foot - 262, foot - 54]) {
    c.beginPath();
    c.rect(0, y - 21, w, 42);
    grain(c, { x: 0, y: y - 21, w, h: 42 }, 1.4, (tx, ty) => [
      ...tone(
        iron,
        0.18 - (ty - y + 21) / 90 + (fbm(tx / 22, ty / 9, 96, 3) - 0.5) * 0.4,
      ),
      255,
    ]);
    for (const e of [-21, 21]) {
      c.beginPath();
      c.moveTo(0, y + e);
      c.lineTo(w, y + e);
      ink(c, 2.2, 0.85);
    }
    for (let x = 34; x < w; x += 79) {
      c.beginPath();
      c.arc(x, y, 9, 0, Math.PI * 2);
      c.fillStyle = css(tone(iron, 0.32));
      c.fill();
      ink(c, 1.8, 0.85);
    }
  }
  // A ram's horns, curled, in amber: whose gate it is.
  const cy = foot - 366;
  bloom(c, mid, cy, 190, 120, VALE.amber, 0.18);
  for (const d of [-1, 1]) {
    const curl = () => {
      c.beginPath();
      for (let k = 0; k <= 46; k++) {
        const a = (k / 46) * Math.PI * 2.5;
        const r = 62 - k * 1.05;
        c.lineTo(mid + d * (74 + Math.sin(a) * r), cy - Math.cos(a) * r);
      }
      c.lineCap = "round";
    };
    curl();
    ink(c, 24, 0.9);
    curl();
    c.lineWidth = pen(17);
    c.strokeStyle = css(tone(VALE.amber, -0.14));
    c.stroke();
    curl();
    c.lineWidth = pen(6);
    c.strokeStyle = css(tone(VALE.amber, 0.4), 0.7);
    c.stroke();
  }
  // Its lower edge, iron-shod.
  c.beginPath();
  c.rect(0, foot - 14, w, 16);
  c.fillStyle = css(tone(iron, -0.3));
  c.fill();
  ink(c, 2.4, 0.9);
}

const boxed = { w: ARCH_BOX.w, h: ARCH_BOX.h, scale: DEN_SCALE } as const;

export const GATE_SET = {
  id: "gate",
  pictures: {
    "gate-wall": { w: W, h: H, scale: DEN_SCALE, paint: gateWall },
    "gate-inside": { ...boxed, opaque: true, paint: inside },
    "gate-slab": { ...boxed, paint: slab },
  },
} satisfies ScenerySet;
