/**
 * The Lagoon Court with the plug pulled (chapter 2, panels 11 to 13): the
 * fight's own plaza (world-art/lagoon.ts: radial paving, a sea-star mosaic,
 * a running-wave frieze on its wall) seen from the ground, dry; its islands
 * standing up as dunes; and the island the four of them sit on.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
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
  texture,
  tone,
  type Ctx,
  type RGB,
} from "./brush";
import { ground, seaStar, weedClump } from "./shallows-flats";
import { COURT_DUSK } from "./shallows-dusk-sky";
import { longShade, onLayer } from "./shallows-light";
import { SHALLOWS } from "./shallows-palette";
import { reeds } from "./shallows-reeds";
import { reefRock } from "./shallows-sea";
import { masonry } from "./shallows-steps";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
/** The far wall's top and foot. */
const WALL = { top: HY + 52, foot: HY + 92 } as const;

/** The mosaic's middle on the ground: straight ahead, mid-way to the wall. */
const [, STAR_Z] = ground(W / 2, HY + 232);

/** The star's reach at angle `a`, in ground units: five round arms. */
const starReach = (a: number) =>
  78 * (0.36 + 0.64 * ((Math.cos(a * 5) + 1) / 2) ** 1.3);

/** The plaza at (x, y): its stones, a little lighter as they come nearer. */
function pavingAt(x: number, y: number): [number, number, number, number] {
  const [X, Z] = ground(x, y);
  const near = clamp01((y - WALL.foot) / (H - WALL.foot));
  return courtStone(X, (Z - STAR_Z) * 0.62, near, Z);
}

/**
 * The plaza's stones at (u, v) from its star's middle, in the Flats' units:
 * paving in rings, the star, sand blown over both, not a drop on it. `near`
 * (0 to 1): how close to the eye. Seen from anywhere (shallows-practice.ts
 * looks down on it).
 */
export function courtStone(
  u: number,
  v: number,
  near: number,
  Z = v / 0.62 + STAR_Z,
): [number, number, number, number] {
  const X = u;
  const r = Math.hypot(u, v),
    a = Math.atan2(u, v);
  // Rings of slabs, each ring's joints turned from the last one's.
  const ring = Math.floor(r / 30);
  const inRing = r / 30 - ring;
  const count = 8 + ring * 6;
  const slab = ((a / Math.PI / 2 + 1) * count + ring * 0.37) % count;
  const inSlab = slab - Math.floor(slab);
  let col = tone(
    SHALLOWS.ruin,
    0.1 +
      (hash01(Math.floor(slab) + ring * 40, 601) - 0.5) * 0.2 +
      (fbm(X / 7, Z / 7, 602, 3) - 0.5) * 0.3,
  );
  const across = ((Math.PI * 2 * r) / count) * Math.min(inSlab, 1 - inSlab);
  if (Math.min(inRing, 1 - inRing) * 30 < 0.9 || across < 0.9)
    col = tone(col, -0.34);
  // The mosaic: small stones, coral on cream inside a band of teal.
  if (r < 96) {
    const tile =
      (hash01(Math.floor(u / 3.2), Math.floor(v / 3.2) + 90) - 0.5) * 0.3;
    const edge = starReach(a) - r;
    let stone: RGB = SHALLOWS.paintCream;
    if (r > 86) stone = SHALLOWS.lagoon;
    else if (edge > 0)
      stone = mix(SHALLOWS.corals[0], SHALLOWS.corals[1], clamp01(r / 80));
    if (Math.abs(edge) < 2.2 || Math.abs(r - 86) < 1.6)
      stone = SHALLOWS.ruinDeep;
    if (r < 9) stone = SHALLOWS.pearl;
    col = tone(stone, tile + (fbm(X / 9, Z / 9, 603, 3) - 0.5) * 0.24);
  }
  // Sand lies over it in long tongues; where the last of the
  // water stood the stone is still dark.
  const sand = fbm(X / 60 + 7, Z / 34, 604, 4);
  const blown =
    clamp01((sand + (fbm(X / 6, Z / 5, 607, 2) - 0.5) * 0.16 - 0.5) * 3.2) *
    (r < 96 ? 0.4 : 0.85);
  const ripple = Math.sin(
    (Z / 7 + (fbm(X / 24, Z / 24, 605, 3) - 0.5) * 9) * Math.PI,
  );
  col = mix(
    col,
    tone(mix(SHALLOWS.sand, SHALLOWS.sandDry, 0.6), 0.06 + ripple * 0.06),
    blown,
  );
  const damp =
    fbm(X / 40 + 60, Z / 26, 606, 3) + (fbm(X / 7, Z / 6, 608, 2) - 0.5) * 0.14;
  col = tone(col, -0.24 * clamp01((damp - 0.6) * 7));
  return [...tone(col, (near - 0.5) * 0.1), 255] as [
    number,
    number,
    number,
    number,
  ];
}

/** The low wall round the court, its frieze of running waves. */
function farWall(c: Ctx) {
  const { top, foot } = WALL;
  masonry(
    c,
    [
      [-10, top],
      [W + 10, top],
      [W + 10, foot + 2],
      [-10, foot + 2],
    ],
    { seed: 610, block: 130, light: -0.06, wet: 0.5 },
  );
  masonry(
    c,
    [
      [-10, top - 9],
      [W + 10, top - 9],
      [W + 10, top + 3],
      [-10, top + 3],
    ],
    { seed: 611, block: 170, light: 0.22 },
  );
  // The frieze, some of it fallen away.
  for (let i = 0; i < 100; i++) {
    const x = i * 36 + 8;
    if (fbm(x / 260, 0.5, 612, 3) < 0.43) continue;
    c.beginPath();
    c.moveTo(x, foot - 9);
    c.bezierCurveTo(x + 8, foot - 9, x + 8, foot - 27, x + 20, foot - 27);
    c.bezierCurveTo(x + 31, foot - 27, x + 30, foot - 14, x + 21, foot - 16);
    c.quadraticCurveTo(x + 27, foot - 10, x + 36, foot - 9);
    c.closePath();
    c.fillStyle = css(
      tone(SHALLOWS.seaDeep, (hash01(i, 613) - 0.5) * 0.4),
      0.9,
    );
    c.fill();
  }
}

/** A dune: sand heaped by water, now dry; grass on some, its lee in shade. */
export function dune(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
) {
  longShade(c, COURT_DUSK.sun, { x, y: y - h * 0.1, w, long: 0.26 });
  const crest = (t: number) =>
    y -
    h *
      Math.sin(Math.PI * t ** (0.75 + hash01(seed, 1) * 0.6)) ** 1.15 *
      (0.86 + 0.28 * fbm(t * 4, seed, 614, 2));
  const shape = () => {
    c.beginPath();
    c.moveTo(x - w / 2, y);
    for (let i = 0; i <= 50; i++)
      c.lineTo(x - w / 2 + (i / 50) * w, crest(i / 50));
    c.quadraticCurveTo(x, y + h * 0.24, x - w / 2, y);
    c.closePath();
  };
  shape();
  c.fillStyle = css(SHALLOWS.sand);
  c.fill();
  shape();
  grain(c, { x: x - w / 2, y: y - h * 1.2, w, h: h * 1.4 }, 1, (tx, ty) => {
    const t = clamp01((tx - x) / w + 0.5);
    const down = clamp01((ty - crest(t)) / h);
    const rip = Math.sin(
      ty / 3.6 + tx / 40 + (fbm(tx / 50, ty / 16, seed, 3) - 0.5) * 10,
    );
    // The sun is behind it: its crest burns, its near side is in shade.
    const low = 0.2 * Math.exp(-down * 12) - 0.3 * clamp01(down * 1.6);
    // The tide's marks: damp bands left as it went down.
    const band = Math.abs(
      ((down * 5 + fbm(tx / 90, 0, seed + 2, 2)) % 1) - 0.5,
    );
    let col = mix(
      SHALLOWS.sandDry,
      SHALLOWS.sandWet,
      clamp01(down * 1.5 - 0.2),
    );
    col = tone(
      col,
      0.1 -
        (t - 0.4) * 0.08 +
        low +
        rip * 0.05 +
        (fbm(tx / 5, ty / 4, seed + 3, 2) - 0.5) * 0.14,
    );
    if (band < 0.07 && down > 0.25) col = mix(col, SHALLOWS.sandDeep, 0.32);
    return [...col, 255] as [number, number, number, number];
  });
  shape();
  ink(c, 1.8, 0.45);
  return crest;
}

/** Panel 11: the court from wall to wall, not a cup of water in it. */
export function dryCourt(c: Ctx) {
  // Beyond the wall the reef stands out of its own mud.
  c.fillStyle = css(SHALLOWS.sandWet);
  c.fillRect(0, HY + 40, W, 30);
  for (const [k, w, h, seed] of [
    [0.06, 260, 62, 620],
    [0.17, 190, 88, 621],
    [0.3, 300, 40, 622],
    [0.42, 150, 26, 623],
    [0.64, 230, 34, 624],
    [0.76, 280, 74, 625],
    [0.87, 170, 100, 626],
    [0.96, 260, 54, 627],
  ] as const)
    reefRock(c, W * k, HY + 56, w, h, seed, 0.08);
  farWall(c);
  texture(c, 0, WALL.foot, W, H - WALL.foot, 1, pavingAt);
  const lip = c.createLinearGradient(0, WALL.foot, 0, WALL.foot + 16);
  lip.addColorStop(0, css(SHALLOWS.ruinDeep, 0.6));
  lip.addColorStop(1, css(SHALLOWS.ruinDeep, 0));
  c.fillStyle = lip;
  c.fillRect(0, WALL.foot, W, 16);
}

/** The four islands round the star, none like another. */
export function islands(c: Ctx) {
  for (const [k, dy, w, h, seed] of [
    [0.335, 134, 300, 54, 630],
    [0.69, 128, 250, 42, 631],
    [0.2, 232, 560, 112, 632],
    [0.815, 246, 620, 96, 633],
  ] as const) {
    const x = W * k,
      y = HY + dy;
    dune(c, x, y, w, h, seed);
    if (seed !== 631)
      reeds(
        c,
        x + w * (hash01(seed, 5) - 0.5) * 0.4,
        y - h * 0.72,
        w * 0.16,
        h * 0.9,
        seed + 10,
      );
    const at = hash01(seed, 7) - 0.5;
    weedClump(
      c,
      x + w * at * 0.7,
      y - h * (0.1 + hash01(seed, 8) * 0.12),
      w * (0.05 + hash01(seed, 9) * 0.05),
      seed + 20,
    );
  }
  seaStar(c, W * 0.395, H - 44, 58, 0);
}

// ── Panels 12 and 13: one island, level with the eye ──

/** Where the island's foot meets the floor, and how far it runs each way. */
const ISLE = { y: HY + 352, half: W * 0.265, top: HY + 152 } as const;

/** The island's outline: a long low back, flat where they sit. */
function isle(c: Ctx) {
  const { y, half, top } = ISLE;
  const m = W * 0.5;
  c.beginPath();
  c.moveTo(m - half, y - 60);
  c.bezierCurveTo(
    m - half * 0.82,
    top + 58,
    m - half * 0.62,
    top + 4,
    m - half * 0.3,
    top,
  );
  c.bezierCurveTo(
    m + half * 0.1,
    top - 6,
    m + half * 0.5,
    top + 2,
    m + half * 0.72,
    top + 26,
  );
  c.bezierCurveTo(
    m + half * 0.9,
    top + 50,
    m + half * 0.96,
    y - 100,
    m + half,
    y - 66,
  );
  c.bezierCurveTo(m + half * 1.03, y - 8, m + half * 0.5, y + 6, m, y + 4);
  c.bezierCurveTo(
    m - half * 0.5,
    y + 2,
    m - half * 1.06,
    y - 12,
    m - half,
    y - 60,
  );
  c.closePath();
}

/** The reeds at either end: they stand out of the water when it returns. */
function isleReeds(c: Ctx) {
  reeds(c, W * 0.277, ISLE.y - 97, 150, 170, 644);
  reeds(c, W * 0.722, ISLE.y - 108, 110, 120, 645);
}

export function island(c: Ctx) {
  const { y, half, top } = ISLE;
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(W * 0.51, y - 22, half * 1.04, 44, 0, 0, Math.PI * 2);
      g.fill();
    },
    12,
  );
  isle(c);
  c.fillStyle = css(SHALLOWS.sand);
  c.fill();
  isle(c);
  grain(
    c,
    { x: W * 0.22, y: top - 12, w: W * 0.56, h: y - top + 24 },
    1,
    (x, ty) => {
      const down = clamp01((ty - top) / (y - top));
      const [X, Z] = ground(x, ty);
      const rip = Math.sin(
        (Z / 6 + (fbm(X / 22, Z / 20, 640, 3) - 0.5) * 8) * Math.PI,
      );
      let col = mix(
        SHALLOWS.sandDry,
        SHALLOWS.sandWet,
        clamp01(down * 2.4 - 1.35 + (fbm(x / 130, ty / 26, 641, 3) - 0.5)),
      );
      col = tone(
        col,
        0.1 +
          rip * 0.07 +
          (fbm(x / 5, ty / 3, 642, 2) - 0.5) * 0.14 -
          0.22 * clamp01(down * 1.8 - 0.8),
      );
      return [...col, 255] as [number, number, number, number];
    },
  );
  isle(c);
  ink(c, 2, 0.45);
  const r = rng(643);
  isleReeds(c);
  for (let i = 0; i < 4; i++)
    weedClump(
      c,
      W * (0.3 + (i + r()) * 0.1),
      y - 22 - r() * 60,
      18 + r() * 34,
      646 + i,
    );
  seaStar(c, W * 0.355, y - 52, 20, 1);
  seaStar(c, W * 0.612, y - 40, 16, 2);
}

/**
 * The water come back: `sea` everywhere but on the island, its edge a soft
 * line of foam that has crept a little way up the sand.
 */
export function returned(c: Ctx, sea: (c: Ctx) => void) {
  sea(c);
  c.save();
  c.globalCompositeOperation = "destination-out";
  // Cut the island out, a little smaller than it is: the sand runs under.
  c.translate(W * 0.5, ISLE.y);
  c.scale(0.965, 0.9);
  c.translate(-W * 0.5, -ISLE.y - 6);
  isle(c);
  c.fillStyle = "#000";
  c.filter = "blur(3px)";
  c.fill();
  c.restore();
  // The sand it has just run over, dark and wet, dry again a step higher.
  onLayer(c, (s) => {
    s.save();
    s.translate(W * 0.5, ISLE.y);
    s.scale(0.965, 0.9);
    s.translate(-W * 0.5, -ISLE.y - 6);
    isle(s);
    s.restore();
    s.clip();
    s.save();
    s.translate(W * 0.5, ISLE.y);
    s.scale(0.955, 0.875);
    s.translate(-W * 0.5, -ISLE.y - 6);
    isle(s);
    s.restore();
    s.filter = `blur(${9 * s.getTransform().a}px)`;
    s.lineWidth = pen(58);
    s.strokeStyle = css(SHALLOWS.duskGround, 0.34);
    s.stroke();
    s.filter = "none";
  });
  // The foam: a thin lace, broken by noise where a ripple has let go.
  onLayer(c, (s) => {
    s.save();
    s.translate(W * 0.5, ISLE.y);
    s.scale(0.968, 0.903);
    s.translate(-W * 0.5, -ISLE.y - 6);
    isle(s);
    s.restore();
    s.filter = "blur(1.6px)";
    s.lineWidth = pen(13);
    s.strokeStyle = css(mix(SHALLOWS.foam, SHALLOWS.duskMid, 0.36), 0.85);
    s.stroke();
    s.filter = "none";
    s.globalCompositeOperation = "destination-in";
    texture(s, 0, 0, W, H, 1.2, (x, y) => {
      const lace = fbm(x / 26, y / 7, 650, 4) - 0.44;
      const swash = fbm(x / 210, y / 60, 651, 2);
      return [255, 255, 255, 215 * clamp01(lace * 7 + (swash - 0.56) * 5)];
    });
  });
  c.save();
  c.globalCompositeOperation = "destination-out";
  onLayer(c, isleReeds);
  c.restore();
}
