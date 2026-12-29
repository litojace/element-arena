/**
 * The village behind the friends (owner, 27 Dec: "Hệ thống nhà đằng sau của
 * reel năm mới ko được sinh động lắm, nhìn giả giả sao ấy"): houses of
 * different shapes at three depths, up a snowy hill, with a lane between
 * them. `front` is painted once; `live` is what moves in it: smoke, the light
 * in the windows, somebody passing one, the string lights, and the
 * fireworks' colors on the snow of the roofs.
 */
import { sky } from "../christmas-reel/backdrop";
import {
  bump,
  canvas,
  clamp01,
  ellipse,
  glow,
  H,
  hash,
  lerp,
  still,
  STILL,
  W,
  wave,
  type G,
} from "../christmas-reel/kit";
import { paintSquare } from "./square";
import {
  bars,
  css,
  mix,
  paintHouse,
  type Built,
  type House,
  type RGB,
} from "./house";

const CREAM: RGB = [236, 214, 184];
const ROSE: RGB = [222, 178, 170];
const SAGE: RGB = [184, 200, 186];
const SLATE: RGB = [170, 180, 208];

/** Back to front. The lane and the fountain keep the middle open. */
const FAR: House[] = [
  {
    x: 372,
    foot: 812,
    w: 62,
    h: 34,
    roof: "long",
    rise: 24,
    wall: CREAM,
    tiles: [176, 82, 74],
    door: [100, 60, 50],
    walls: "boards",
    side: 1,
    far: 0.72,
    windows: [
      [-0.4, 0.5, 1.2],
      [0.4, 0.5, 1.2],
    ],
    chimney: 0.3,
    salt: 71,
  },
  {
    x: 470,
    foot: 796,
    w: 52,
    h: 40,
    roof: "gable",
    rise: 30,
    wall: SAGE,
    tiles: [70, 110, 150],
    door: [100, 60, 50],
    walls: "boards",
    side: 1,
    far: 0.78,
    windows: [[0, 0.5, 1.3]],
    salt: 72,
  },
  {
    x: 628,
    foot: 800,
    w: 56,
    h: 40,
    roof: "gable",
    rise: 32,
    wall: ROSE,
    tiles: [128, 78, 150],
    door: [100, 60, 50],
    walls: "boards",
    side: -1,
    far: 0.76,
    windows: [[0, 0.5, 1.3]],
    salt: 73,
  },
  {
    x: 720,
    foot: 816,
    w: 66,
    h: 34,
    roof: "long",
    rise: 25,
    wall: CREAM,
    tiles: [60, 126, 120],
    door: [100, 60, 50],
    walls: "boards",
    side: -1,
    far: 0.7,
    windows: [
      [-0.4, 0.5, 1.2],
      [0.4, 0.5, 1.2],
    ],
    chimney: 0.7,
    salt: 74,
  },
];
const MIDDLE: House[] = [
  {
    x: 232,
    foot: 886,
    w: 122,
    h: 92,
    roof: "gable",
    rise: 70,
    wall: SAGE,
    tiles: [66, 104, 170],
    door: [120, 66, 52],
    walls: "boards",
    side: 1,
    far: 0.36,
    windows: [
      [-0.45, 0.62],
      [0.45, 0.62],
    ],
    attic: true,
    chimney: 0.7,
    salt: 31,
  },
  {
    x: 402,
    foot: 878,
    w: 116,
    h: 66,
    roof: "long",
    rise: 52,
    wall: ROSE,
    tiles: [198, 104, 60],
    door: [96, 62, 58],
    walls: "timber",
    side: 1,
    far: 0.42,
    windows: [
      [-0.55, 0.55],
      [0.5, 0.55],
    ],
    doorAt: 0,
    chimney: 0.28,
    salt: 32,
  },
  {
    x: 690,
    foot: 878,
    w: 112,
    h: 84,
    roof: "gable",
    rise: 66,
    wall: CREAM,
    tiles: [58, 128, 118],
    door: [96, 62, 58],
    walls: "timber",
    side: -1,
    far: 0.42,
    windows: [
      [-0.45, 0.6],
      [0.45, 0.6],
    ],
    attic: true,
    salt: 33,
  },
  {
    x: 846,
    foot: 888,
    w: 128,
    h: 72,
    roof: "long",
    rise: 56,
    wall: SLATE,
    tiles: [180, 70, 78],
    door: [120, 66, 52],
    walls: "boards",
    side: -1,
    far: 0.36,
    windows: [
      [-0.55, 0.55],
      [0.5, 0.55],
    ],
    doorAt: 0,
    chimney: 0.75,
    salt: 34,
  },
];
const NEAR: House[] = [
  {
    x: 66,
    foot: 980,
    w: 196,
    h: 178,
    roof: "gable",
    rise: 116,
    wall: CREAM,
    tiles: [196, 74, 66],
    door: [112, 58, 60],
    walls: "timber",
    side: 1,
    far: 0,
    windows: [
      [-0.1, 0.76],
      [0.56, 0.76],
      [0.56, 0.32],
    ],
    doorAt: -0.12,
    attic: true,
    chimney: 0.55,
    salt: 11,
  },
  {
    x: 312,
    foot: 966,
    w: 168,
    h: 88,
    roof: "long",
    rise: 78,
    wall: SLATE,
    tiles: [44, 134, 122],
    door: [128, 70, 52],
    walls: "stone",
    side: 1,
    far: 0.08,
    windows: [
      [-0.62, 0.55],
      [0.62, 0.55],
    ],
    doorAt: 0,
    chimney: 0.24,
    salt: 12,
  },
  {
    x: 778,
    foot: 966,
    w: 176,
    h: 92,
    roof: "long",
    rise: 80,
    wall: ROSE,
    tiles: [120, 78, 184],
    door: [92, 60, 70],
    walls: "boards",
    side: -1,
    far: 0.08,
    windows: [
      [-0.62, 0.55],
      [0.62, 0.55],
    ],
    doorAt: 0,
    chimney: 0.72,
    salt: 13,
  },
  {
    x: 1016,
    foot: 980,
    w: 200,
    h: 166,
    roof: "gable",
    rise: 120,
    wall: SAGE,
    tiles: [62, 104, 196],
    door: [122, 62, 54],
    walls: "boards",
    side: -1,
    far: 0,
    windows: [
      [-0.56, 0.76],
      [0.1, 0.76],
      [-0.56, 0.32],
    ],
    doorAt: 0.14,
    attic: true,
    chimney: 0.5,
    salt: 14,
  },
];

/** A pine under snow: its foot, its height, how far away. */
type Pine = [x: number, foot: number, tall: number, far: number, salt: number];
const PINES_FAR: Pine[] = Array.from({ length: 34 }, (_, i) => [
  i * 33 + 14 * hash(i, 61) - 10,
  806 - 34 * Math.sin((i / 33) * Math.PI) + 14 * hash(i, 62),
  62 + 46 * hash(i, 63),
  0.8,
  i,
]);
const PINES_MIDDLE: Pine[] = [
  [140, 892, 150, 0.4, 101],
  [318, 872, 112, 0.46, 102],
  [490, 858, 84, 0.5, 103],
  [604, 860, 92, 0.5, 104],
  [770, 874, 118, 0.46, 105],
  [936, 892, 146, 0.4, 106],
];
const PINES_NEAR: Pine[] = [
  [204, 980, 176, 0.06, 201],
  [440, 962, 112, 0.14, 202],
  [646, 962, 104, 0.14, 203],
  [898, 980, 190, 0.06, 204],
];

function pine(g: G, [x, foot, tall, far, salt]: Pine) {
  const away = (c: RGB) => css(mix(c, [78, 94, 160], far * 0.85));
  const wide = tall * 0.27;
  g.fillStyle = away([58, 42, 52]);
  g.fillRect(x - tall * 0.025, foot - tall * 0.12, tall * 0.05, tall * 0.12);
  const tiers = tall > 120 ? 6 : 5;
  for (let i = 0; i < tiers; i++) {
    const k = (i + 1) / tiers;
    const y = foot - tall * 0.08 - tall * 0.9 * (1 - k);
    const half = wide * (0.18 + 0.82 * k);
    const up = tall * (0.25 + 0.05 * k);
    const n = 7;
    // The bough's ragged skirt.
    const bough = new Path2D();
    bough.moveTo(x, y - up);
    bough.quadraticCurveTo(x + half * 0.34, y - up * 0.42, x + half, y);
    for (let j = 1; j <= n; j++) {
      const px = lerp(x + half, x - half, j / n),
        mid = lerp(x + half, x - half, (j - 0.5) / n);
      bough.quadraticCurveTo(
        mid,
        y + tall * (0.024 + 0.026 * hash(j + i * 9, salt)),
        px,
        y - (j === n ? 0 : tall * 0.012),
      );
    }
    bough.quadraticCurveTo(x - half * 0.34, y - up * 0.42, x, y - up);
    const f = g.createLinearGradient(x - half, 0, x + half, 0);
    f.addColorStop(0, away([26, 52, 76]));
    f.addColorStop(0.5, away([42, 78, 98]));
    f.addColorStop(1, away([22, 44, 70]));
    g.fillStyle = f;
    g.fill(bough);
    // Snow lying on it, in lumps, never to its very tips.
    const snow = new Path2D();
    snow.moveTo(x, y - up - tall * 0.012);
    snow.quadraticCurveTo(
      x + half * 0.3,
      y - up * 0.5,
      x + half * 0.86,
      y - tall * 0.016,
    );
    for (let j = 1; j <= 6; j++) {
      const px = lerp(x + half * 0.86, x - half * 0.86, j / 6),
        mid = lerp(x + half * 0.86, x - half * 0.86, (j - 0.5) / 6);
      snow.quadraticCurveTo(
        mid,
        y - up * (0.1 + 0.42 * hash(j + i * 7, salt + 5)),
        px,
        y - up * (j === 6 ? 0.05 : 0.2 + 0.16 * hash(j + i * 3, salt)),
      );
    }
    snow.quadraticCurveTo(
      x - half * 0.3,
      y - up * 0.5,
      x,
      y - up - tall * 0.012,
    );
    const s = g.createLinearGradient(0, y - up, 0, y);
    s.addColorStop(0, away([222, 232, 252]));
    s.addColorStop(1, away([146, 164, 214]));
    g.fillStyle = s;
    g.fill(snow);
  }
}

/** A snowy rise across the picture, its crest `y` at x. */
function hill(
  g: G,
  y: (x: number) => number,
  light: RGB,
  low: RGB,
  foot: number,
) {
  g.save();
  // Its crest is soft, as snow is against snow.
  g.filter = "blur(5px)";
  g.beginPath();
  g.moveTo(-10, foot);
  for (let x = -10; x <= W + 10; x += 10) g.lineTo(x, y(x));
  g.lineTo(W + 10, foot);
  g.closePath();
  const f = g.createLinearGradient(0, 760, 0, foot);
  f.addColorStop(0, css(light));
  f.addColorStop(1, css(low));
  g.fillStyle = f;
  g.fill();
  g.restore();
}
/** The lane from the square up between the houses to the farthest ones. */
function lane(g: G) {
  const mid = (y: number) => 549 + 16 * Math.sin((y - 790) / 38);
  const half = (y: number) => lerp(5, 50, clamp01((y - 790) / 200) ** 1.5);
  g.save();
  // The crest it climbs over, soft against the hill behind.
  g.filter = "blur(5px)";
  ellipse(g, 549, 872, 86, 13, "rgba(176,190,232,.6)");
  g.filter = "blur(2px)";
  g.beginPath();
  for (let y = 792; y <= 1000; y += 6) g.lineTo(mid(y) - half(y), y);
  for (let y = 1000; y >= 792; y -= 6) g.lineTo(mid(y) + half(y), y);
  g.closePath();
  const f = g.createLinearGradient(0, 792, 0, 1000);
  f.addColorStop(0, "rgba(128,144,204,.35)");
  f.addColorStop(1, "rgba(206,218,246,.85)");
  g.fillStyle = f;
  g.fill();
  // Two sledge tracks up it.
  g.filter = "blur(.6px)";
  g.strokeStyle = "rgba(104,120,184,.42)";
  for (const side of [-0.36, 0.36]) {
    g.lineWidth = 2.2;
    g.beginPath();
    for (let y = 800; y <= 1000; y += 6) g.lineTo(mid(y) + side * half(y), y);
    g.stroke();
  }
  g.restore();
}
/** Cold air lying over what is behind it. */
function air(g: G, y0: number, y1: number, alpha: number) {
  const f = g.createLinearGradient(0, y0, 0, y1);
  f.addColorStop(0, "rgba(88,104,170,0)");
  f.addColorStop(1, `rgba(108,124,186,${alpha})`);
  g.fillStyle = f;
  g.fillRect(0, y0, W, y1 - y0);
}
/** Snow drifted against a house or a tree: a round top, its foot melting into
 *  the ground with no edge. */
function bank(
  g: G,
  x0: number,
  x1: number,
  y: number,
  thick: number,
  far: number,
  salt: number,
) {
  const mid = (x0 + x1) / 2,
    half = (x1 - x0) / 2;
  const p = new Path2D();
  const n = 28;
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const round = Math.sin(Math.PI * k) ** 0.55;
    p.lineTo(
      mid - half + 2 * half * k,
      y +
        thick * 0.9 -
        thick * 1.7 * round * (0.6 + 0.5 * wave(k * (half / 22) + salt, 17)),
    );
  }
  p.lineTo(x1, y + thick * 2.4);
  p.lineTo(x0, y + thick * 2.4);
  p.closePath();
  const f = g.createLinearGradient(0, y - thick, 0, y + thick * 2.2);
  const pale = (c: RGB, a = 1) => css(mix(c, [112, 128, 190], far * 0.7), a);
  f.addColorStop(0, pale([232, 239, 254]));
  f.addColorStop(0.4, pale([196, 209, 240]));
  f.addColorStop(1, pale([186, 200, 234], 0));
  g.fillStyle = f;
  g.fill(p);
}

/** A lamp by the lane: a post in the snow, its lantern alight. */
const LAMPS: [x: number, foot: number][] = [
  [486, 986],
  [612, 986],
];
const LAMP_TALL = 126;
function lamp(g: G, x: number, foot: number) {
  const top = foot - LAMP_TALL;
  const iron = g.createLinearGradient(x - 3, 0, x + 3, 0);
  iron.addColorStop(0, "#4a4e78");
  iron.addColorStop(1, "#23264a");
  g.fillStyle = iron;
  g.fillRect(x - 2.4, top + 24, 4.8, LAMP_TALL - 24);
  g.fillRect(x - 5, foot - 16, 10, 16);
  g.fillRect(x - 7, top + 22, 14, 3);
  g.beginPath();
  g.moveTo(x - 6, top + 22);
  g.lineTo(x - 9, top + 3);
  g.lineTo(x + 9, top + 3);
  g.lineTo(x + 6, top + 22);
  g.closePath();
  g.fillStyle = "#ffe2a0";
  g.fill();
  g.strokeStyle = "#23264a";
  g.lineWidth = 1.8;
  g.stroke();
  g.beginPath();
  g.moveTo(x, top + 3);
  g.lineTo(x, top + 22);
  g.stroke();
  g.fillStyle = "#23264a";
  g.beginPath();
  g.moveTo(x - 12, top + 4);
  g.lineTo(x, top - 7);
  g.lineTo(x + 12, top + 4);
  g.fill();
  bank(g, x - 11, x + 11, top - 3, 3, 0, x);
  bank(g, x - 17, x + 17, foot, 8, 0, x + 1);
}

/** Bulbs on a wire between two hooks. */
type Wire = { a: [number, number]; b: [number, number]; sag: number };
const BULBS = ["255,196,96", "255,120,110", "120,214,190", "140,180,255"];
const on = (w: Wire, k: number): [number, number] => [
  lerp(w.a[0], w.b[0], k),
  lerp(w.a[1], w.b[1], k) + 4 * w.sag * k * (1 - k),
];

export async function paintVillage() {
  const built: { o: House; b: Built }[] = [];
  const wires: Wire[] = [];
  // Every roof's snow that can be seen, as one mask: what stands in front of a
  // roof cuts its shape out of it.
  const roofs = canvas(W * STILL, H * STILL * 0.56);
  roofs.g.scale(STILL, STILL);
  roofs.g.fillStyle = "#fff";
  const hide = (paths: Path2D[]) => {
    roofs.g.globalCompositeOperation = "destination-out";
    for (const p of paths) roofs.g.fill(p);
    roofs.g.globalCompositeOperation = "source-over";
  };
  const raise = (g: G, list: House[]) => {
    for (const o of list) {
      const b = paintHouse(g, o);
      hide(b.solid);
      roofs.g.fill(b.snow);
      built.push({ o, b });
    }
  };
  const plant = (g: G, list: Pine[]) => {
    for (const p of list) {
      pine(g, p);
      const [x, foot, tall] = p;
      const cone = new Path2D();
      cone.moveTo(x, foot - tall * 1.2);
      cone.lineTo(x + tall * 0.27, foot);
      cone.lineTo(x - tall * 0.27, foot);
      cone.closePath();
      hide([cone]);
    }
  };
  const front = still((g) => {
    // The hill, its woods and the farthest houses, pale with cold air.
    hill(
      g,
      (x) => 806 - 40 * Math.sin((x / W) * Math.PI) - 10 * wave(x / 130, 3),
      [98, 114, 178],
      [92, 108, 172],
      960,
    );
    plant(g, PINES_FAR);
    raise(g, FAR);
    for (const o of FAR)
      bank(g, o.x - o.w * 0.62, o.x + o.w * 0.62, o.foot + 1, 4, 0.75, o.salt);
    air(g, 690, 900, 0.5);
    // Halfway down.
    hill(
      g,
      (x) => 880 - 18 * Math.sin((x / W) * Math.PI) - 8 * wave(x / 90, 5),
      [128, 144, 204],
      [124, 140, 200],
      1000,
    );
    plant(g, PINES_MIDDLE);
    raise(g, MIDDLE);
    for (const o of MIDDLE)
      bank(g, o.x - o.w * 0.66, o.x + o.w * 0.66, o.foot + 2, 8, 0.4, o.salt);
    for (const [x, foot, tall, far, salt] of PINES_MIDDLE)
      bank(g, x - tall * 0.2, x + tall * 0.2, foot, 5, far, salt);
    lane(g);
    air(g, 800, 990, 0.3);
    // The street in front, and the square.
    raise(g, NEAR);
    plant(g, PINES_NEAR);
    air(g, 860, 1000, 0.2);
    paintSquare(g);
    for (const o of NEAR) {
      const deep = o.side * o.w * 0.34;
      bank(
        g,
        o.x - o.w / 2 - 16 + Math.min(0, deep),
        o.x + o.w / 2 + 16 + Math.max(0, deep),
        o.foot + 4,
        15,
        0,
        o.salt,
      );
      // A path trodden to the door, in the light of its lantern.
      const dx = o.x + ((o.doorAt ?? 0) * o.w) / 2;
      for (let k = 0; k < 9; k++) {
        // Somebody went out to the square: a print each step, left and right.
        const px = dx + (540 - dx) * 0.024 * k * k * 0.32 + (k % 2 ? 4 : -4);
        const near = 0.7 + k * 0.05;
        ellipse(
          g,
          px,
          o.foot + 10 + k * 7,
          4 * near,
          2 * near,
          "rgba(104,120,182,.5)",
        );
        ellipse(
          g,
          px,
          o.foot + 11.4 + k * 7,
          3.6 * near,
          1 * near,
          "rgba(240,245,255,.6)",
        );
      }
      glow(g, dx, o.foot + 14, 78, "255,176,92", 0.3);
      for (const w of [-0.6, 0.6])
        glow(g, o.x + (w * o.w) / 2, o.foot + 18, 70, "255,176,92", 0.16);
    }
    for (const [x, foot, tall, , salt] of PINES_NEAR)
      bank(g, x - tall * 0.24, x + tall * 0.24, foot + 6, 10, 0, salt);
    for (const [x, foot] of LAMPS) {
      lamp(g, x, foot);
      glow(g, x, foot + 6, 90, "255,186,100", 0.28);
    }
  });

  // Strings of lights from the near houses' eaves to the lamps by the lane.
  const near = built.slice(-NEAR.length).map((q) => q.b);
  const hook = (i: number): [number, number] => [
    LAMPS[i][0],
    LAMPS[i][1] - LAMP_TALL + 26,
  ];
  wires.push(
    { a: near[0].eaves[1], b: near[1].eaves[0], sag: 14 },
    { a: near[1].eaves[1], b: hook(0), sag: 14 },
    { a: hook(1), b: near[2].eaves[0], sag: 14 },
    { a: near[2].eaves[1], b: near[3].eaves[0], sag: 14 },
  );

  // Each burst colors the roofs' snow from its side.
  const tint = canvas(W * STILL, H * STILL * 0.56);

  /** What lives in the village at `t`, over `front`. */
  function live(
    g: G,
    t: number,
    bursts: { x: number; rgb: string; k: number }[],
  ) {
    for (const u of bursts) {
      if (u.k <= 0.02) continue;
      const c = tint.g;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, tint.c.width, tint.c.height);
      c.drawImage(roofs.c, 0, 0);
      c.scale(STILL, STILL);
      c.globalCompositeOperation = "source-in";
      const f = c.createRadialGradient(u.x, 560, 60, u.x, 700, 620);
      f.addColorStop(0, `rgba(${u.rgb},${0.34 * u.k})`);
      f.addColorStop(1, `rgba(${u.rgb},${0.04 * u.k})`);
      c.fillStyle = f;
      c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = "source-over";
      g.save();
      g.globalCompositeOperation = "lighter";
      g.drawImage(tint.c, 0, 0, W, tint.c.height / STILL);
      g.restore();
    }
    for (const { o, b } of built) {
      for (const w of b.windows) {
        // Firelight: slow, uneven, each room its own.
        const beat = 0.5 + 0.5 * wave(t * 1.7 + w.salt * 3.1, w.salt);
        glow(
          g,
          w.x,
          w.y,
          w.w * 2.3,
          "255,178,84",
          (0.2 + 0.24 * beat) * (1 - 0.6 * o.far),
        );
        if (o.far > 0.1) continue;
        // Somebody comes to the glass to see the fireworks, then goes.
        const from = 0.6 + 9.5 * hash(w.salt, 41);
        const here = Math.min(1, bump(t, from, from + 3.4) * 2.4);
        if (hash(w.salt, 42) < 0.45 || here <= 0) continue;
        g.save();
        g.beginPath();
        g.rect(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h);
        g.clip();
        g.globalAlpha = 0.62 * here;
        const dir = hash(w.salt, 43) > 0.5 ? 1 : -1;
        const px = w.x + dir * w.w * 0.55 * (1 - clamp01((t - from) / 0.9)),
          r = w.w * 0.27;
        g.fillStyle = "#6a3328";
        ellipse(g, px, w.y + w.h * 0.08, r, r, "#6a3328");
        for (const e of [-1, 1])
          ellipse(
            g,
            px + e * r * 0.72,
            w.y + w.h * 0.08 - r * 0.86,
            r * 0.34,
            r * 0.5,
            "#6a3328",
          );
        ellipse(g, px, w.y + w.h * 0.52, r * 1.25, r * 1.15, "#6a3328");
        g.restore();
        bars(g, w.x, w.y, w.w, w.h);
      }
      if (b.smoke) smoke(g, b.smoke, t, o);
    }
    for (const [x, foot] of LAMPS) {
      const beat = 0.9 + 0.1 * wave(t * 2.3 + x, 3);
      glow(g, x, foot - LAMP_TALL + 13, 84, "255,206,130", 0.62 * beat);
    }
    wires.forEach((w, n) => {
      g.strokeStyle = "rgba(24,24,54,.85)";
      g.lineWidth = 1.4;
      g.beginPath();
      for (let i = 0; i <= 20; i++) g.lineTo(...on(w, i / 20));
      g.stroke();
      const count = Math.max(
        3,
        Math.round(Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) / 17),
      );
      for (let i = 1; i < count; i++) {
        const [x, y] = on(w, i / count);
        const rgb = BULBS[(i + n) % BULBS.length];
        // Each swells and dims slowly, never off.
        const beat = 0.62 + 0.38 * Math.sin(t * 2.2 + i * 1.9 + n);
        ellipse(g, x, y + 3.4, 2.5, 3.3, `rgba(${rgb},1)`);
        glow(g, x, y + 3.4, 15, rgb, 0.75 * beat);
      }
    });
  }
  return { sky: still(sky), front, live };
}

/** Wood smoke: it leaves the chimney thin, leans with the air and thins out. */
function smoke(
  g: G,
  at: { x: number; y: number; size: number },
  t: number,
  o: House,
) {
  const LIFE = 5.2,
    EVERY = 0.34;
  const s = Math.max(0.42, at.size);
  g.save();
  for (
    let j = Math.floor((t - LIFE) / EVERY);
    j <= Math.floor(t / EVERY);
    j++
  ) {
    const age = (t - j * EVERY) / LIFE;
    if (age < 0 || age >= 1) continue;
    const h = hash(j + 400, o.salt);
    const x =
      at.x +
      s *
        (46 * age ** 1.35 +
          9 * Math.sin(age * 5 + h * 6) * age +
          (h - 0.5) * 5);
    const y = at.y - s * 124 * age ** 0.86;
    const r = s * (4.5 + 21 * age) * (0.8 + 0.4 * h);
    const a = clamp01(age / 0.08) * (1 - age) ** 1.5 * 0.4 * (1 - 0.45 * o.far);
    const f = g.createRadialGradient(x - r * 0.2, y - r * 0.25, 0, x, y, r);
    f.addColorStop(0, `rgba(196,206,240,${a})`);
    f.addColorStop(0.55, `rgba(160,172,218,${a * 0.6})`);
    f.addColorStop(1, "rgba(140,152,204,0)");
    g.fillStyle = f;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.restore();
}
