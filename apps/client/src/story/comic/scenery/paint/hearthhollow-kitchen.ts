/**
 * Auntie Ladle's soup kitchen, inside (chapter 6, panel 2): the hearth cold
 * under its cauldron, a counter with a row of cold teapots, bowls on the
 * shelves, and the door open on the dusk. A big teapot stands near the
 * camera; its steam is a picture of its own.
 */
import { FRAME } from "../vale-frame";
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  trace,
  veil,
  type Ctx,
  type RGB,
} from "./brush";
import { woodpile } from "./hearthhollow-parts";
import {
  arch,
  blocksAt,
  fadeAcross,
  peaksHouse,
  planksAt,
} from "./peaks-houses";
import {
  DUSK,
  PEAKS,
  ROOFS,
  aired,
  peaksShade,
  type PeaksLight,
} from "./peaks-light";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
/** Where the back wall meets the floor. */
const FLOOR = 640;

/** Indoors at dusk: the window and the door are the only light. */
const INDOORS: PeaksLight = { ...DUSK, dark: 0.12 };

/** The two places light comes in: it falls off along the wall from them. */
const WINDOW = { x: 2010, y: 330, w: 210, h: 250 };
const DOOR = { x: 2500, w: 236, h: 440 };
/** A soft pool of light round a point, 1 at its middle. */
const pool = (dx: number, dy: number, r: number) =>
  Math.exp(-(dx * dx + dy * dy) / (r * r));
const daylight = (x: number, y: number) =>
  0.34 * pool(x - WINDOW.x, (y - WINDOW.y) * 1.3, 420) +
  0.42 * pool(x - DOOR.x, (y - 520) * 0.8, 420) +
  0.24 * pool(x - 760, y - 330, 360);

function room(c: Ctx, light: PeaksLight) {
  // Limewash over stone, worn through in places.
  c.beginPath();
  c.rect(0, 0, W, FLOOR);
  grain(c, { x: 0, y: 0, w: W, h: FLOOR }, 1.7, (x, y) => {
    const lit = daylight(x, y);
    const corner = clamp01(1 - y / 150) * 0.32 + clamp01((y - 560) / 80) * 0.16;
    const k = lit - corner - 0.14;
    const n = fbm(x / 120, y / 90, 401, 4);
    const lime = aired(light, PEAKS.ash, k + (n - 0.5) * 0.4 + 0.06, 0);
    const bare = clamp01((fbm(x / 210, y / 130, 402, 4) - 0.56) * 14);
    if (!bare) return lime;
    return mix(lime, blocksAt(x, y, 38, 403, k - 0.02, light, 0), bare);
  });
  // The plank floor, running away from us.
  c.beginPath();
  c.rect(0, FLOOR, W, H - FLOOR);
  grain(c, { x: 0, y: FLOOR, w: W, h: H - FLOOR }, 1.7, (x, y) => {
    const u = ((x - W / 2) * 300) / (y - 380);
    const depth = (y - FLOOR) / (H - FLOOR);
    const door =
      Math.exp(
        -(((x - DOOR.x - (y - FLOOR) * 0.1) / (190 + depth * 170)) ** 2),
      ) *
      (1 - depth * 0.6);
    return [
      ...planksAt(
        u,
        y * 1.5,
        46,
        404,
        PEAKS.wood,
        0.02 + door * 0.5 - depth * 0.12,
        light,
        0,
      ),
      255,
    ];
  });
  // A skirting board, and the dark it stands in.
  c.beginPath();
  c.rect(-10, FLOOR - 20, W + 20, 22);
  c.fillStyle = css(aired(light, PEAKS.wood, -0.12));
  c.fill();
  ink(c, 1.8, 0.7);
  veil(c, 0, W, FLOOR, FLOOR + 30, light.shade, 0.4, 0);
}

/** The ceiling's beams, end-on to us, with a rail for what hangs. */
function beams(c: Ctx, light: PeaksLight) {
  c.beginPath();
  c.rect(-10, -10, W + 20, 56);
  grain(c, { x: 0, y: 0, w: W, h: 46 }, 1.7, (x, y) => [
    ...planksAt(
      y,
      x / 5,
      24,
      411,
      PEAKS.wood,
      -0.16 + (y / 46) * 0.12,
      light,
      0,
    ),
    255,
  ]);
  c.beginPath();
  c.rect(-10, -10, W + 20, 56);
  ink(c, 2.4, 0.8);
  for (let x = 170; x < W; x += 408) {
    const face = () => {
      c.beginPath();
      c.roundRect(x - 34, -10, 68, 88, 5);
    };
    face();
    c.fillStyle = fadeAcross(c, x - 34, x + 34, PEAKS.wood, light);
    c.fill();
    ink(c, 2.4, 0.82);
  }
}

/** Something hung from the rail on its string. */
function onions(
  c: Ctx,
  x: number,
  top: number,
  n: number,
  seed: number,
  light: PeaksLight,
) {
  c.beginPath();
  c.moveTo(x, 44);
  c.lineTo(x, top + (n - 1) * 20);
  c.lineWidth = pen(3);
  c.strokeStyle = css(aired(light, PEAKS.wax, -0.3));
  c.stroke();
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1;
    const ox = x + side * 12,
      oy = top + i * 20,
      r = 15 + hash01(i, seed) * 4;
    c.beginPath();
    c.moveTo(ox, oy - r * 1.3);
    c.bezierCurveTo(
      ox + r * 0.3,
      oy - r * 0.8,
      ox + r * 1.15,
      oy - r * 0.6,
      ox + r,
      oy + r * 0.2,
    );
    c.bezierCurveTo(
      ox + r * 0.8,
      oy + r,
      ox - r * 0.8,
      oy + r,
      ox - r,
      oy + r * 0.2,
    );
    c.bezierCurveTo(
      ox - r * 1.15,
      oy - r * 0.6,
      ox - r * 0.3,
      oy - r * 0.8,
      ox,
      oy - r * 1.3,
    );
    c.closePath();
    c.fillStyle = fadeAcross(
      c,
      ox - r,
      ox + r,
      seed % 2 ? PEAKS.leafLit : PEAKS.paper,
      light,
    );
    c.fill();
    ink(c, 1.8, 0.8);
    c.beginPath();
    c.moveTo(ox - r * 0.3, oy - r * 0.6);
    c.quadraticCurveTo(ox - r * 0.7, oy + r * 0.1, ox - r * 0.3, oy + r * 0.6);
    c.moveTo(ox + r * 0.3, oy - r * 0.6);
    c.quadraticCurveTo(ox + r * 0.7, oy + r * 0.1, ox + r * 0.3, oy + r * 0.6);
    ink(c, 1.1, 0.35);
  }
}

/** A round-headed window on the dusk, deep in its wall. */
function windowAt(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  light: PeaksLight,
) {
  const foot = y + h / 2;
  arch(c, x, foot + 8, w * 1.26, h * 1.12);
  c.fillStyle = fadeAcross(c, x - w * 0.6, x + w * 0.6, PEAKS.stone, light);
  c.fill();
  ink(c, 2.4, 0.8);
  arch(c, x, foot, w, h);
  duskIn(c, foot - h, foot);
  c.save();
  c.clip();
  outside(c, x - w, x + w, foot);
  c.restore();
  arch(c, x, foot, w, h);
  ink(c, 2.6, 0.85);
  c.beginPath();
  c.moveTo(x, foot - h);
  c.lineTo(x, foot);
  c.moveTo(x - w / 2, foot - h * 0.42);
  c.lineTo(x + w / 2, foot - h * 0.42);
  c.lineWidth = pen(14);
  c.strokeStyle = css(aired(light, PEAKS.basaltDeep, 0));
  c.stroke();
  c.lineWidth = pen(10);
  c.strokeStyle = css(aired(light, PEAKS.wood, 0.12));
  c.stroke();
  c.beginPath();
  c.roundRect(x - w * 0.72, foot, w * 1.44, 22, 5);
  c.fillStyle = css(aired(light, PEAKS.wood, 0.3));
  c.fill();
  ink(c, 2.2, 0.8);
}

/** The evening sky, inside the current path. */
function duskIn(c: Ctx, top: number, foot: number) {
  const g = c.createLinearGradient(0, top, 0, foot);
  DUSK.sky
    .slice(2)
    .forEach(([, col], i, all) =>
      g.addColorStop(i / (all.length - 1), css(col)),
    );
  c.fillStyle = g;
  c.fill();
}

/** The slope across the square, one hill whichever opening shows it. */
function outside(c: Ctx, x0: number, x1: number, foot: number) {
  const rim: [number, number][] = [];
  for (let x = x0; x <= x1; x += 6)
    rim.push([
      x,
      400 - Math.sin((x - 700) / 560) * 34 + fbm(x / 60, 2, 424, 3) * 34,
    ]);
  trace(c, [[x0, foot], ...rim, [x1, foot]]);
  c.save();
  c.clip();
  const g = c.createLinearGradient(0, 380, 0, foot);
  g.addColorStop(0, css(aired(DUSK, PEAKS.basalt, 0.1, 0.5)));
  g.addColorStop(1, css(aired(DUSK, PEAKS.basalt, -0.1, 0.3)));
  c.fillStyle = g;
  c.fillRect(x0, 300, x1 - x0, foot - 300);
  c.restore();
}

/** The door, open on the square: the road's flags and the dusk beyond. */
function doorway(c: Ctx, light: PeaksLight) {
  const { x, w, h } = DOOR,
    y = FLOOR + 6;
  arch(c, x, y, w * 1.24, h + w * 0.13);
  c.fillStyle = fadeAcross(c, x - w * 0.6, x + w * 0.6, PEAKS.stone, light);
  c.fill();
  ink(c, 2.6, 0.82);
  c.beginPath();
  const cy = y - h + w / 2;
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    c.moveTo(x + Math.cos(a) * w * 0.5, cy + Math.sin(a) * w * 0.5);
    c.lineTo(x + Math.cos(a) * w * 0.62, cy + Math.sin(a) * w * 0.62);
  }
  ink(c, 1.6, 0.45);
  arch(c, x, y, w, h);
  duskIn(c, y - h, y - h * 0.24);
  c.save();
  c.clip();
  // Across the square: the slope, a cold house, the flags.
  const street = y - h * 0.24;
  outside(c, x - w, x + w, street);
  c.beginPath();
  c.rect(x - w, street, w * 2, h);
  grain(c, { x: x - w / 2, y: street, w, h: y - street }, 1.6, (tx, ty) => [
    ...aired(
      DUSK,
      PEAKS.ash,
      0.2 + (fbm(tx / 30, ty / 7, 421, 3) - 0.5) * 0.6,
      0.12,
    ),
    255,
  ]);
  peaksHouse(
    c,
    {
      x: x + 34,
      y: street + 4,
      s: 150,
      roof: "slate",
      wood: PEAKS.wood,
      gable: true,
      seed: 423,
      far: 0.12,
    },
    DUSK,
  );
  c.restore();
  arch(c, x, y, w, h);
  ink(c, 2.8, 0.85);
  // Its leaf, swung in against the wall.
  const lx = x + w * 0.62,
    lw = 96;
  const leaf = () =>
    trace(c, [
      [lx, y - 2],
      [lx, y - h * 0.84],
      [lx + lw, y - h * 0.9],
      [lx + lw, y + 26],
    ]);
  leaf();
  grain(c, { x: lx, y: y - h, w: lw, h: h + 30 }, 1.5, (tx, ty) => [
    ...planksAt(tx - lx, ty, 25, 422, [92, 104, 92], -0.06, light, 0),
    255,
  ]);
  leaf();
  ink(c, 2.6, 0.85);
  c.beginPath();
  for (const v of [0.24, 0.64]) {
    c.moveTo(lx, y - h * v);
    c.lineTo(lx + lw * 0.84, y - h * v * 1.03);
  }
  c.lineWidth = pen(8);
  c.strokeStyle = css(aired(light, PEAKS.iron, 0));
  c.stroke();
}

/** The great hearth: a stone breast to the ceiling, a cauldron on its crane. */
function greatHearth(c: Ctx, x: number, light: PeaksLight) {
  const w = 560,
    mouth = 372,
    tall = 330,
    y = FLOOR + 14;
  const breast = () => {
    trace(c, [
      [x - w / 2, y],
      [x - w / 2, y - tall - 40],
      [x - w * 0.38, y - tall - 170],
      [x - w * 0.36, 0],
      [x + w * 0.36, 0],
      [x + w * 0.38, y - tall - 170],
      [x + w / 2, y - tall - 40],
      [x + w / 2, y],
    ]);
  };
  breast();
  grain(c, { x: x - w / 2, y: 0, w, h: y }, 1.4, (tx, ty) => [
    ...blocksAt(
      tx,
      ty,
      38,
      431,
      daylight(tx, ty) +
        0.04 -
        clamp01(1 - ty / 150) * 0.3 -
        ((tx - x) / w) * -0.1,
      light,
      0,
    ),
    255,
  ]);
  breast();
  ink(c, 2.8, 0.85);
  // The mouth: black with years of fires, the back wall just showing.
  const open = () => {
    c.beginPath();
    c.moveTo(x - mouth / 2, y);
    c.lineTo(x - mouth / 2, y - tall * 0.7);
    c.quadraticCurveTo(x - mouth / 2, y - tall, x, y - tall);
    c.quadraticCurveTo(x + mouth / 2, y - tall, x + mouth / 2, y - tall * 0.7);
    c.lineTo(x + mouth / 2, y);
    c.closePath();
  };
  open();
  grain(
    c,
    { x: x - mouth / 2, y: y - tall, w: mouth, h: tall },
    1.5,
    (tx, ty) => [
      ...blocksAt(
        tx,
        ty,
        30,
        432,
        -0.66 - Math.abs(tx - x) / mouth / 3,
        light,
        0,
      ),
      255,
    ],
  );
  open();
  ink(c, 2.8, 0.85);
  // The mantel shelf, with its jars.
  c.beginPath();
  c.roundRect(x - w * 0.54, y - tall - 52, w * 1.08, 30, 5);
  c.fillStyle = css(aired(light, PEAKS.wood, 0.2));
  c.fill();
  ink(c, 2.6, 0.85);
  [-0.42, -0.3, 0.26, 0.4].forEach((u, i) =>
    jar(c, x + u * w, y - tall - 52, 44 + hash01(i, 434) * 26, i, light),
  );
  // The hearthstone, cold ash on it, logs laid.
  c.beginPath();
  c.ellipse(x, y - 8, mouth * 0.4, 16, 0, 0, Math.PI * 2);
  c.fillStyle = css(aired(light, PEAKS.ash, -0.1), 0.9);
  c.fill();
  woodpile(c, { x, y: y - 6, w: 190, rows: 2, r: 17, seed: 436 }, light);
  c.beginPath();
  c.roundRect(x - w * 0.54, y - 6, w * 1.08, 26, 6);
  c.fillStyle = css(aired(light, PEAKS.ashLit, 0));
  c.fill();
  ink(c, 2.4, 0.8);
  // The crane's arm and the cauldron on its chain.
  const strut = (col: RGB, width: number, k: number) => {
    c.beginPath();
    c.moveTo(x - mouth * 0.46, y - 4);
    c.lineTo(x - mouth * 0.46, y - tall * 0.78);
    c.lineTo(x + 10, y - tall * 0.78);
    c.moveTo(x, y - tall * 0.78);
    c.lineTo(x, y - tall * 0.34 - 100);
    c.lineWidth = pen(width);
    c.strokeStyle = css(aired(light, col, k));
    c.stroke();
  };
  strut(PEAKS.basaltDeep, 13, -0.2);
  strut(PEAKS.iron, 9, 0.24);
  cauldron(c, x, y - tall * 0.34, 90, light);
}

/** A round-bellied iron pot, its rim at the top of its bail. */
function cauldron(c: Ctx, x: number, y: number, r: number, light: PeaksLight) {
  c.beginPath();
  c.moveTo(x - r * 0.8, y - r * 0.62);
  c.quadraticCurveTo(x, y - r * 1.62, x + r * 0.8, y - r * 0.62);
  c.lineWidth = pen(7);
  c.strokeStyle = css(aired(light, PEAKS.ironLit, 0));
  c.stroke();
  const belly = () => {
    c.beginPath();
    c.moveTo(x - r * 0.84, y - r * 0.6);
    c.bezierCurveTo(
      x - r * 1.24,
      y,
      x - r * 0.7,
      y + r * 0.72,
      x,
      y + r * 0.72,
    );
    c.bezierCurveTo(
      x + r * 0.7,
      y + r * 0.72,
      x + r * 1.24,
      y,
      x + r * 0.84,
      y - r * 0.6,
    );
    c.closePath();
  };
  belly();
  grain(
    c,
    { x: x - r * 1.1, y: y - r, w: r * 2.2, h: r * 1.8 },
    1.5,
    (tx, ty) => {
      const u = (tx - x) / r;
      const glint = Math.exp(-(((u - 0.46) / 0.16) ** 2)) * 0.34;
      return [
        ...aired(
          light,
          PEAKS.iron,
          glint -
            0.12 -
            (ty - y) / r / 5 +
            (fbm(tx / 13, ty / 13, 441, 3) - 0.5) * 0.26,
          0,
        ),
        255,
      ];
    },
  );
  belly();
  ink(c, 2.6, 0.9);
  c.beginPath();
  c.ellipse(x, y - r * 0.6, r * 0.92, r * 0.17, 0, 0, Math.PI * 2);
  c.fillStyle = css(aired(light, PEAKS.ironLit, 0));
  c.fill();
  ink(c, 2.4, 0.85);
  // Cold soup, still as a pond.
  c.beginPath();
  c.ellipse(x, y - r * 0.585, r * 0.76, r * 0.11, 0, 0, Math.PI * 2);
  c.fillStyle = css(aired(light, PEAKS.leaf, -0.06));
  c.fill();
  ink(c, 1.6, 0.6);
}

/** A stoneware jar with a cloth lid, standing at (x, y). */
function jar(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  seed: number,
  light: PeaksLight,
) {
  const w = h * (0.62 + hash01(seed, 451) * 0.2);
  const col = [ROOFS.slate, PEAKS.paperShade, ROOFS.rust, PEAKS.stone][
    seed % 4
  ];
  c.beginPath();
  c.moveTo(x - w * 0.34, y - h * 0.86);
  c.bezierCurveTo(
    x - w * 0.66,
    y - h * 0.7,
    x - w * 0.52,
    y - h * 0.1,
    x - w * 0.4,
    y,
  );
  c.lineTo(x + w * 0.4, y);
  c.bezierCurveTo(
    x + w * 0.52,
    y - h * 0.1,
    x + w * 0.66,
    y - h * 0.7,
    x + w * 0.34,
    y - h * 0.86,
  );
  c.closePath();
  c.fillStyle = fadeAcross(c, x - w * 0.5, x + w * 0.5, col, light);
  c.fill();
  ink(c, 2, 0.8);
  c.beginPath();
  c.roundRect(x - w * 0.42, y - h, w * 0.84, h * 0.17, h * 0.05);
  c.fillStyle = css(aired(light, PEAKS.paper, 0));
  c.fill();
  ink(c, 1.8, 0.8);
}

const bowl = (
  c: Ctx,
  x: number,
  y: number,
  r: number,
  col: RGB,
  light: PeaksLight,
) => {
  c.beginPath();
  c.moveTo(x - r, y - r * 0.62);
  c.quadraticCurveTo(x - r * 0.8, y, x - r * 0.36, y);
  c.lineTo(x + r * 0.36, y);
  c.quadraticCurveTo(x + r * 0.8, y, x + r, y - r * 0.62);
  c.closePath();
  c.fillStyle = fadeAcross(c, x - r, x + r, col, light);
  c.fill();
  ink(c, 1.9, 0.8);
};

/** A shelf on two brackets, stacked with bowls and jars. */
function shelf(
  c: Ctx,
  x0: number,
  x1: number,
  y: number,
  seed: number,
  light: PeaksLight,
) {
  peaksShade(c, (g) => g.fillRect(x0 + 10, y + 12, x1 - x0 - 8, 16), 0.4, 5);
  for (const x of [x0 + 34, x1 - 34]) {
    trace(c, [
      [x - 6, y + 10],
      [x + 6, y + 10],
      [x + 6, y + 44],
      [x - 6, y + 54],
    ]);
    c.fillStyle = css(aired(light, PEAKS.wood, -0.2));
    c.fill();
    ink(c, 1.8, 0.75);
  }
  c.beginPath();
  c.roundRect(x0, y, x1 - x0, 15, 4);
  c.fillStyle = css(aired(light, PEAKS.wood, 0.22));
  c.fill();
  ink(c, 2.2, 0.82);
  let x = x0 + 44,
    i = 0;
  while (x < x1 - 34) {
    const kind = hash01(i, seed);
    if (kind < 0.62) {
      const col = [PEAKS.paper, ROOFS.honey, ROOFS.slate, ROOFS.brick][
        Math.floor(hash01(i, seed + 1) * 4)
      ];
      const n = 2 + Math.floor(hash01(i, seed + 2) * 3);
      for (let k = 0; k < n; k++) bowl(c, x, y - k * 11, 27, col, light);
      x += 66;
    } else {
      jar(c, x, y, 50 + hash01(i, seed + 3) * 16, i + seed, light);
      x += 56;
    }
    i++;
  }
}

/** A teapot standing at (x, y), its belly `r` in radius. */
export function teapot(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  col: RGB,
  light: PeaksLight,
  faces: 1 | -1 = 1,
) {
  const line = Math.min(3, 1.7 + r / 90);
  const cy = y - r * 0.86;
  c.save();
  c.translate(x, 0);
  c.scale(faces, 1);
  const lit = (x0: number, x1: number) => {
    // The light still comes from the same side when the pot is turned.
    const [a, b] = faces > 0 ? [x0, x1] : [x1, x0];
    return fadeAcross(c, a, b, col, light);
  };
  // The handle, behind the belly.
  c.beginPath();
  c.moveTo(-r * 0.78, cy - r * 0.42);
  c.bezierCurveTo(
    -r * 1.86,
    cy - r * 0.76,
    -r * 1.7,
    cy + r * 0.72,
    -r * 0.72,
    cy + r * 0.36,
  );
  c.lineCap = "round";
  c.lineWidth = pen((r * 0.24) / 0.75 + line * 2);
  c.strokeStyle = css(aired(light, PEAKS.basaltDeep, 0));
  c.stroke();
  c.lineWidth = pen((r * 0.24) / 0.75);
  c.strokeStyle = css(aired(light, col, -0.14));
  c.stroke();
  // The spout, tapering up and out.
  c.beginPath();
  c.moveTo(r * 0.7, cy + r * 0.46);
  c.quadraticCurveTo(r * 1.42, cy + r * 0.2, r * 1.46, cy - r * 0.6);
  c.lineTo(r * 1.72, cy - r * 0.66);
  c.lineTo(r * 1.3, cy - r * 0.86);
  c.quadraticCurveTo(r * 1.2, cy - r * 0.3, r * 0.7, cy - r * 0.2);
  c.closePath();
  c.fillStyle = lit(r * 0.6, r * 1.7);
  c.fill();
  ink(c, line, 0.85);
  // The belly.
  const belly = () => {
    c.beginPath();
    c.moveTo(-r * 0.46, y);
    c.bezierCurveTo(
      -r * 1.2,
      y - r * 0.2,
      -r * 1.16,
      cy - r * 0.74,
      -r * 0.42,
      cy - r * 0.84,
    );
    c.lineTo(r * 0.42, cy - r * 0.84);
    c.bezierCurveTo(r * 1.16, cy - r * 0.74, r * 1.2, y - r * 0.2, r * 0.46, y);
    c.closePath();
  };
  belly();
  grain(
    c,
    { x: -r * 1.2, y: cy - r, w: r * 2.4, h: r * 2 },
    Math.max(1.2, r / 90),
    (tx, ty) => {
      const u = (tx / r) * faces,
        v = (ty - cy) / r;
      const glint =
        Math.exp(-(((u + 0.44) / 0.17) ** 2) - ((v + 0.34) / 0.3) ** 2) * 0.6;
      // A band of thumb-pressed dots round its middle.
      const band =
        Math.abs(v - 0.06) < 0.12 &&
        Math.hypot(((u * 5.5) % 1) - Math.sign(u) * 0.5, (v - 0.06) * 5.5) <
          0.3;
      const base = band ? mix(col, PEAKS.paper, 0.7) : col;
      return [
        ...aired(
          light,
          base,
          0.12 -
            u * 0.36 -
            v * 0.2 +
            glint +
            (fbm(tx / (r * 0.3), ty / (r * 0.3), 461, 3) - 0.5) * 0.16,
          0,
        ),
        255,
      ];
    },
  );
  belly();
  ink(c, line * 1.1, 0.88);
  // The lid and its knob.
  c.beginPath();
  c.moveTo(-r * 0.5, cy - r * 0.82);
  c.quadraticCurveTo(0, cy - r * 1.34, r * 0.5, cy - r * 0.82);
  c.closePath();
  c.fillStyle = lit(-r * 0.5, r * 0.5);
  c.fill();
  ink(c, line, 0.85);
  c.beginPath();
  c.arc(0, cy - r * 1.16, r * 0.13, 0, Math.PI * 2);
  c.fillStyle = css(aired(light, PEAKS.leafLit, 0.1));
  c.fill();
  ink(c, line, 0.85);
  c.restore();
}

const GLAZES = [
  ROOFS.slate,
  ROOFS.brick,
  ROOFS.honey,
  [92, 122, 112],
  ROOFS.plum,
  PEAKS.paperShade,
] as RGB[];

/** The counter: a long plank top on a boarded front, the pots along it. */
function counter(c: Ctx, x0: number, x1: number, light: PeaksLight) {
  const top = 556,
    foot = 704;
  peaksShade(c, (g) => g.fillRect(x0 - 6, foot - 10, x1 - x0 + 60, 26), 0.6, 9);
  c.beginPath();
  c.rect(x0 + 14, top + 14, x1 - x0 - 28, foot - top - 14);
  grain(c, { x: x0, y: top, w: x1 - x0, h: foot - top }, 1.5, (x, y) => [
    ...planksAt(
      x,
      y,
      38,
      471,
      PEAKS.wood,
      daylight(x, y - 60) * 0.7 -
        0.06 -
        clamp01(1 - (y - top - 20) / 26) * 0.34,
      light,
      0,
    ),
    255,
  ]);
  c.beginPath();
  c.rect(x0 + 14, top + 14, x1 - x0 - 28, foot - top - 14);
  ink(c, 2.6, 0.85);
  c.beginPath();
  c.rect(x0 + 14, foot - 22, x1 - x0 - 28, 22);
  c.fillStyle = css(aired(light, PEAKS.woodShade, 0));
  c.fill();
  ink(c, 2, 0.75);
  c.beginPath();
  c.roundRect(x0, top - 6, x1 - x0, 28, 6);
  grain(c, { x: x0, y: top - 6, w: x1 - x0, h: 28 }, 1.5, (x, y) => [
    ...planksAt(
      y + 3,
      x / 5,
      40,
      472,
      PEAKS.woodLit,
      0.16 + daylight(x, y - 40) * 0.6 - ((y - top) / 28) * 0.2,
      light,
      0,
    ),
    255,
  ]);
  c.beginPath();
  c.roundRect(x0, top - 6, x1 - x0, 28, 6);
  ink(c, 2.6, 0.85);
  const n = 5;
  for (let i = 0; i < n; i++) {
    const x = x0 + 96 + (i / (n - 1)) * (x1 - x0 - 210);
    peaksShade(
      c,
      (g) => {
        g.beginPath();
        g.ellipse(x - 8, top, 36, 5, 0, 0, Math.PI * 2);
        g.fill();
      },
      0.5,
      3,
    );
    teapot(
      c,
      x,
      top + 1,
      31 + hash01(i, 473) * 5,
      GLAZES[i],
      light,
      i % 3 === 1 ? -1 : 1,
    );
  }
}

/** Crates and a sack of roots, by the wall. */
function stores(c: Ctx, x: number, light: PeaksLight) {
  const crate = (cx: number, y: number, s: number, seed: number) => {
    c.beginPath();
    c.rect(cx - s / 2, y - s * 0.72, s, s * 0.72);
    grain(
      c,
      { x: cx - s / 2, y: y - s * 0.72, w: s, h: s * 0.72 },
      1.5,
      (tx, ty) => [
        ...planksAt(
          ty - y,
          tx / 4,
          s * 0.24,
          seed,
          PEAKS.woodLit,
          daylight(tx, ty) - 0.1,
          light,
          0,
        ),
        255,
      ],
    );
    c.beginPath();
    c.rect(cx - s / 2, y - s * 0.72, s, s * 0.72);
    ink(c, 2.6, 0.85);
    for (const e of [-1, 1]) {
      c.beginPath();
      c.rect(cx + e * s * 0.42 - s * 0.05, y - s * 0.72, s * 0.1, s * 0.72);
      c.fillStyle = css(aired(light, PEAKS.wood, 0));
      c.fill();
      ink(c, 2, 0.75);
    }
  };
  peaksShade(c, (g) => g.fillRect(x - 120, FLOOR + 34, 330, 16), 0.55, 8);
  crate(x, FLOOR + 44, 190, 481);
  crate(x + 190, FLOOR + 40, 150, 482);
  crate(x + 26, FLOOR + 44 - 137, 142, 483);
}

function kitchen(c: Ctx, light: PeaksLight) {
  room(c, light);
  windowAt(c, WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h, light);
  windowAt(c, 760, 330, 200, 240, light);
  shelf(c, 1600, 1846, 262, 491, light);
  shelf(c, 1600, 1846, 402, 495, light);
  shelf(c, 2166, 2336, 318, 499, light);
  shelf(c, 280, 590, 300, 503, light);
  shelf(c, 280, 590, 446, 507, light);
  greatHearth(c, 1270, light);
  doorway(c, light);
  shelf(c, 2860, 3240, 330, 511, light);
  stores(c, 2970, light);
  stores(c, 330, light);
  counter(c, 1590, 2310, light);
  beams(c, light);
  onions(c, 1640, 96, 5, 1, light);
  onions(c, 2392, 90, 6, 2, light);
  onions(c, 900, 90, 6, 3, light);
  onions(c, 2850, 100, 5, 4, light);
  veil(c, 0, W, 820, H, light.shade, 0, 0.42);
}

/** The near teapot: its own small picture, at the panel's left foot. */
const POT = { w: 620, h: 900 } as const;

const wide = (paint: (c: Ctx) => void, opaque = false): ScenePicture => ({
  w: W,
  h: H,
  opaque,
  scale: DEN_SCALE,
  paint,
});

export const HEARTHHOLLOW_KITCHEN_SET = {
  id: "hearthhollow-kitchen",
  pictures: {
    "hearthhollow-kitchen": wide((c) => kitchen(c, INDOORS), true),
    "hearthhollow-teapot": {
      ...POT,
      scale: DEN_SCALE,
      paint: (c) => teapot(c, 270, 930, 150, ROOFS.brick, INDOORS),
    },
    "hearthhollow-steam": {
      ...POT,
      scale: DEN_SCALE,
      paint: (c) => {
        for (let i = 0; i < 14; i++) {
          const t = i / 13;
          bloom(
            c,
            520 + Math.sin(t * 5) * 26 * t,
            690 - t * 300,
            16 + t * 44,
            20 + t * 40,
            PEAKS.paper,
            0.4 * (1 - t) ** 0.8,
          );
        }
      },
    },
  },
} satisfies ScenerySet;
