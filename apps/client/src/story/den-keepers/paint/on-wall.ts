/**
 * Inkpurr on a wall or a window, as the room sees it there
 * (docs/den-keepers.md, "Who can be where"): a flat stain with its eyes in
 * it, the raid's own.
 *
 * Drawn round the middle of what touches the wall (0, 0).
 */
import type { Ctx } from "../../../lobby-dens/paint-kit";
import type { KeeperPart } from "./looks";
import { drawPieces, RIGS, type KeeperRig, type RigPiece } from "./rigs";
import { sheetLike, wholeSheet } from "./scratch";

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
