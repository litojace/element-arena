/**
 * The two who go up a wall or a window, as the room sees them there
 * (docs/den-keepers.md, "Who can be where"). A wall faces us, so what is on
 * it is seen from above: Prismell its shell's back, its whole foot and its
 * stalks, head up; Inkpurr a flat stain with its eyes in it. The shell, the
 * heart, the stalks and the eyes are the raid's own pieces.
 *
 * Drawn round the middle of what touches the wall (0, 0).
 */
import type { Ctx } from "../../../lobby-dens/paint-kit";
import type { KeeperPart } from "./looks";
import { drawPieces, RIGS, type KeeperRig, type RigPiece } from "./rigs";

const PEN = "rgba(74,52,110,.8)";
const PEN_W = 1.3;

const piece = (
  name: string,
  more: Partial<RigPiece> = {},
  k = 1,
): RigPiece => ({
  key: name,
  piece: name,
  x: 0,
  y: 0,
  rot: 0,
  sx: k,
  sy: k,
  alpha: 1,
  ...more,
});
const place = (
  c: Ctx,
  rig: Pick<KeeperRig<never>, "frame">,
  x: number,
  y: number,
  pieces: readonly RigPiece[],
) => drawPieces(c, rig, pieces, x, y, 1);

/* ---- Prismell ---- */

/** The foot's sole, all of it on the wall: broad under the shell, a tail behind. */
const SOLE = new Path2D(
  "M0 -48C8 -48 13 -42 13 -34C13 -28 20 -27 26 -19C31 -12 29 -6 31 -1C34 6 30 10 30 16C30 23 24 25 22 31C20 38 14 39 12 46C10 53 5 60 0 61C-5 60 -10 53 -12 46C-14 39 -20 38 -22 31C-24 25 -30 23 -30 16C-30 10 -34 6 -31 -1C-29 -6 -31 -12 -26 -19C-20 -27 -13 -28 -13 -34C-13 -42 -8 -48 0 -48Z",
);
/** The shell's middle, over the foot's broadest part. */
const SHELL = { x: 0, y: 3, k: 0.375 };

function sole(c: Ctx) {
  const flesh = c.createLinearGradient(-26, -40, 26, 60);
  flesh.addColorStop(0, "#fffbff");
  flesh.addColorStop(0.45, "#e8def7");
  flesh.addColorStop(1, "#b3a2da");
  c.fillStyle = flesh;
  c.fill(SOLE);
  c.save();
  c.clip(SOLE);
  // the skirt's soft folds, and the sole's rim pressed to the wall
  c.lineCap = "round";
  c.strokeStyle = "rgba(152,134,196,.38)";
  c.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    const y = -14 + i * 5.6,
      out = i < 7 ? 34 : 34 - (i - 6) * 4;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(s * out, y + 4);
      c.quadraticCurveTo(s * (out - 7), y + 2, s * (out - 13), y - 3);
      c.stroke();
    }
  }
  c.strokeStyle = "rgba(255,255,255,.85)";
  c.lineWidth = 4.2;
  c.stroke(SOLE);
  // the shell's own shade on its back
  const under = c.createRadialGradient(3, 9, 16, 3, 9, 32);
  under.addColorStop(0, "rgba(84,62,130,.5)");
  under.addColorStop(1, "rgba(84,62,130,0)");
  c.fillStyle = under;
  c.fillRect(-40, -40, 90, 100);
  c.restore();
  c.strokeStyle = PEN;
  c.lineWidth = PEN_W;
  c.lineJoin = "round";
  c.stroke(SOLE);
  // two short feelers at its chin
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(s * 4, -45);
    c.quadraticCurveTo(s * 6, -50, s * 9, -51);
    c.lineCap = "round";
    c.strokeStyle = PEN;
    c.lineWidth = 4.4;
    c.stroke();
    c.strokeStyle = "#efe6fb";
    c.lineWidth = 2.4;
    c.stroke();
  }
  // the light on its forehead
  c.fillStyle = "rgba(255,255,255,.9)";
  c.beginPath();
  c.ellipse(-4.5, -38, 3.4, 2.2, -0.6, 0, 7);
  c.fill();
}

const stalk =
  (side: -1 | 1) =>
  (c: Ctx): void =>
    place(c, RIGS.prismell, side * 7, -40, [
      piece("ant", { rot: side * 0.42 }, 0.62),
    ]);

function shell(c: Ctx) {
  const k = SHELL.k;
  place(c, RIGS.prismell, SHELL.x, SHELL.y, [
    piece("shell_4_1", {}, k),
    piece("heart_shut", { y: -2, alpha: 0.85 }, k),
    piece("shield", { y: -2, alpha: 0.9 }, k),
  ]);
}

/**
 * The foot in two, joined under the shell: its tail follows its head round a
 * bend. Together they are the sole, unchanged.
 */
const HALVES = { fore: [-60, 10], tail: [-4, 70] } as const;
type Half = keyof typeof HALVES;
const halfOf =
  (half: Half, paint: (c: Ctx, frame: number) => void) =>
  (c: Ctx, frame = 0) => {
    const [y0, y1] = HALVES[half];
    c.save();
    c.beginPath();
    c.rect(-60, y0, 120, y1 - y0);
    c.clip();
    paint(c, frame);
    c.restore();
  };
/** A slow ripple along the foot, from its tail to its head: light bands. */
export const RIPPLE = { frames: 6, apart: 15 };
function ripple(c: Ctx, frame: number) {
  const { frames, apart } = RIPPLE;
  c.clip(SOLE);
  c.lineCap = "round";
  for (let y = 75; y > -60; y -= apart) {
    const at = y - (frame / frames) * apart;
    for (const [dy, colour] of [
      [0, "rgba(255,255,255,.42)"],
      [4.5, "rgba(120,98,178,.2)"],
    ] as const) {
      c.strokeStyle = colour;
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(-40, at + dy + 5);
      c.quadraticCurveTo(0, at + dy - 7, 40, at + dy + 5);
      c.stroke();
    }
  }
}
const footParts = (half: Half): KeeperPart[] => [
  { name: `wall-${half}`, paint: halfOf(half, sole) },
  {
    name: `wall-${half}-ripple`,
    paint: halfOf(half, ripple),
    frames: RIPPLE.frames,
  },
];
/**
 * Its shade on what it is on, soft: set off by the game (den-keepers.css).
 * In two, one melting into the other, so the tail's turns with the tail.
 */
const SHADE_MELTS = [14, 32] as const;
const shadeOf = (half: Half) => (c: Ctx) => {
  shade(c);
  const [y0, y1] = SHADE_MELTS,
    keep = c.createLinearGradient(0, y0, 0, y1);
  keep.addColorStop(half === "fore" ? 0 : 1, "#000");
  keep.addColorStop(half === "fore" ? 1 : 0, "transparent");
  c.save();
  c.globalCompositeOperation = "destination-in";
  c.fillStyle = keep;
  c.fillRect(-100, -100, 200, 200);
  c.restore();
};
function shade(c: Ctx) {
  const all = sheetLike(c);
  sole(all);
  shell(all);
  wholeSheet(all, () => {
    all.globalCompositeOperation = "source-in";
    all.fillStyle = "rgba(24,12,20,.34)";
    all.fillRect(0, 0, c.canvas.width, c.canvas.height);
  });
  wholeSheet(c, () => {
    c.filter = `blur(${1.7 * c.getTransform().a}px)`;
    c.drawImage(all.canvas, 0, 0);
  });
}

/** Prismell on a wall, head up. */
export const snailOnWall = (): KeeperPart[] => [
  { name: "wall-shade", paint: shadeOf("fore") },
  { name: "wall-tail-shade", paint: shadeOf("tail") },
  { name: "wall-stalk-l", paint: stalk(-1) },
  { name: "wall-stalk-r", paint: stalk(1) },
  ...footParts("tail"),
  ...footParts("fore"),
  { name: "wall-shell", paint: shell },
];

/* ---- Inkpurr ---- */

/** A cat-shaped spill: two ears, and drops that ran before it dried. */
const SPILL = new Path2D(
  "M-35 -6C-38 -18 -33 -27 -29 -39C-28 -42 -25 -42 -23 -39L-14 -28C-6 -30 6 -30 13 -28L22 -40C24 -43 27 -42 28 -39C32 -27 38 -18 36 -5C35 4 38 10 33 15C30 18 30 20 29.5 24L29 33C29 38 24.5 38 24.5 33L23 23C20 25 14 22 10 26C8 28 8.5 36 8 46C7.5 52 1.5 52 1 46C0 34 -2 28 -6 27C-12 25 -15 27 -20 25C-22 25 -22 30 -22.5 36C-23 41 -27.5 41 -27.5 36C-27.5 28 -28 22 -31 18C-36 13 -33 4 -35 -6Z",
);
/** Where it crept along the paper, joined to it; and the drops it threw. */
const CREEP: readonly (readonly [x: number, y: number, r: number])[] = [
  [-36, -13, 5],
  [-34, 10, 7],
  [-31, 17, 4],
  [36, 2, 6],
  [35, -20, 4],
  [32, 12, 5],
  [-14, 25, 5],
  [15, 24, 5],
  [-6, -28, 4.5],
  [7, -28, 3.5],
  [4.5, 47, 4.6],
  [26.7, 34, 3.4],
  [-25, 37, 3.4],
];
const THROWN: readonly (readonly [x: number, y: number, r: number])[] = [
  [-46, 5, 2.4],
  [46, -15, 2],
  [43, 21, 1.7],
  [-41, -29, 1.5],
  [4, 58, 1.8],
];

/** A picture as large as the part's, in its units. */
function sheetLike(c: Ctx) {
  const canvas = document.createElement("canvas");
  canvas.width = c.canvas.width;
  canvas.height = c.canvas.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.setTransform(c.getTransform());
  return ctx;
}
const wholeSheet = (ctx: Ctx, paint: () => void) => {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  paint();
  ctx.restore();
};

/** The spill and its creep run together, as wet ink does. */
function pooled(c: Ctx) {
  const dabs = sheetLike(c),
    pool = sheetLike(c),
    { width, height } = c.canvas,
    px = c.getTransform().a;
  dabs.fill(SPILL);
  for (const [x, y, r] of CREEP) {
    dabs.beginPath();
    dabs.arc(x, y, r, 0, 7);
    dabs.fill();
  }
  wholeSheet(pool, () => {
    pool.filter = `blur(${1.7 * px}px)`;
    pool.drawImage(dabs.canvas, 0, 0);
    pool.filter = "none";
    const image = pool.getImageData(0, 0, width, height),
      { data } = image;
    for (let i = 3; i < data.length; i += 4)
      data[i] = Math.max(0, Math.min(255, (data[i] - 116) * 9));
    pool.putImageData(image, 0, 0);
  });
  for (const [x, y, r] of THROWN) {
    pool.beginPath();
    pool.arc(x, y, r, 0, 7);
    pool.fill();
  }
  return pool;
}

function stain(c: Ctx) {
  const pool = pooled(c),
    px = c.getTransform().a,
    { width, height } = c.canvas;
  // all that is not ink, to darken the edge from outside
  const dry = sheetLike(c);
  wholeSheet(dry, () => {
    dry.fillStyle = "#160a38";
    dry.fillRect(0, 0, width, height);
    dry.globalCompositeOperation = "destination-out";
    dry.drawImage(pool.canvas, 0, 0);
  });
  pool.globalCompositeOperation = "source-atop";
  const ink = pool.createRadialGradient(-4, -8, 4, 0, 2, 54);
  ink.addColorStop(0, "#4a30a2");
  ink.addColorStop(0.6, "#38227f");
  ink.addColorStop(1, "#281560");
  pool.fillStyle = ink;
  pool.fillRect(-70, -70, 140, 140);
  // the ears' insides, a wash of violet
  pool.fillStyle = "rgba(142,92,214,.5)";
  for (const s of [-1, 1]) {
    pool.beginPath();
    pool.moveTo(s * 25.5, -36);
    pool.lineTo(s * 29, -24);
    pool.lineTo(s * 18, -27);
    pool.closePath();
    pool.fill();
  }
  // tide lines: it dried from its edge inwards
  pool.lineWidth = 1.1;
  pool.strokeStyle = "rgba(134,104,226,.28)";
  for (const k of [0.86, 0.72]) {
    pool.save();
    pool.scale(k, k * 0.96);
    pool.stroke(SPILL);
    pool.restore();
  }
  wholeSheet(pool, () => {
    pool.filter = `blur(${1.5 * px}px)`;
    pool.drawImage(dry.canvas, 0, 0);
  });
  wholeSheet(c, () => c.drawImage(pool.canvas, 0, 0));
}
const stainEyes =
  (look: "idle" | "closed") =>
  (c: Ctx): void =>
    place(c, RIGS.inkpurr, 0, -2, [
      piece(`eyes_0_${look}`, {}, 0.62),
      piece("mouth_0_smirk", {}, 0.62),
    ]);

/** Inkpurr as a stain. */
export const inkOnWall = (): KeeperPart[] => [
  { name: "wall-stain", paint: stain },
  { name: "wall-eyes", paint: stainEyes("idle") },
  { name: "wall-blink", paint: stainEyes("closed") },
];
