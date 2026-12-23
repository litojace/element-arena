import type { Projectile } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { inFrontOf } from "../../fx-bits/around";
import { noteFlight, volleyPlace } from "../../fx-bits/flight";
import { shotLayer } from "../../fx-bits/aimed";
import { fxFor } from "../../fx-engine";
import { ease, type G } from "../../fx-kits";
import { rounded } from "../../ultimate-fx/rounded";
import type { Pt } from "../../ultimate-fx/solids";
import type { HitFx, MoveFx } from "../move";
import { coldFlame, coldOf, letOut, soot, type ColdTones } from "./cold-flame";

/**
 * Ghostfire: three small round ghosts, each with a lick of cold fire on its
 * head and a cheek of its own: one sticks its tongue out, one winks, one
 * grins. One that lands goes "poof"; its fire takes hold of whose feet it hits.
 */
const CHEEKS = ["tongue", "wink", "grin"] as const;
type Cheek = (typeof CHEEKS)[number];
const BLUSH = 0xff8fb8,
  TONGUE = 0xf2608f;
/** The ghost's outline on a circle of radius 1, upright, down its right side
 * and along its hem of three scallops. */
const SHEET: [number, number][] = [
  [0, -1.04],
  [0.72, -0.76],
  [1.02, -0.05],
  [1.0, 0.68],
  [0.72, 1.16],
  [0.38, 0.8],
  [0.02, 1.22],
  [-0.36, 0.8],
  [-0.7, 1.16],
  [-1.0, 0.68],
  [-1.02, -0.05],
  [-0.72, -0.76],
];

function ghost(
  g: G,
  x: number,
  y: number,
  r: number,
  /** 1 looking right, -1 left. */
  face: number,
  /** How far its hem trails behind it, along x and y. */
  trail: Pt,
  cheek: Cheek,
  tones: ColdTones,
) {
  const put = (u: number, v: number): Pt => {
      // The lower it is, the more it is left behind.
      const low = Math.max(0, v + 0.1) ** 1.3;
      return {
        x: x + (u * face + trail.x * low) * r,
        y: y + (v + trail.y * low) * r,
      };
    },
    sheet = rounded(
      SHEET.map(([u, v]) => put(u, v)),
      1,
    );
  g.fillStyle(tones.bone, 1).fillPoints(sheet, true);
  // Its far side is in shade: light falls from the upper left.
  g.fillStyle(0xa79cda, 0.6).fillPoints(
    rounded(
      [
        put(0.72 * face, -0.7),
        put(1 * face, -0.05),
        put(0.98 * face, 0.66),
        put(0.7 * face, 1.1),
        put(0.56 * face, 0.5),
        put(0.66 * face, -0.1),
      ],
      1,
    ),
    true,
  );
  g.lineStyle(2, tones.ink, 1).strokePoints(sheet, true);
  const spot = (u: number, v: number, w: number, h: number, tone: number) => {
    const p = put(u, v);
    g.fillStyle(tone, 1).fillEllipse(p.x, p.y, r * w, r * h);
  };
  for (const u of [-0.42, 0.72]) spot(u, 0.16, 0.32, 0.2, BLUSH);
  spot(-0.16, -0.16, 0.27, 0.42, tones.ink);
  spot(-0.2, -0.24, 0.1, 0.13, 0xffffff);
  if (cheek === "wink") {
    const a = put(0.36, -0.08),
      b = put(0.5, -0.22),
      c = put(0.64, -0.08);
    g.lineStyle(1.8, tones.ink, 1).strokePoints([a, b, c]);
  } else {
    spot(0.5, -0.16, 0.27, 0.42, tones.ink);
    spot(0.46, -0.24, 0.1, 0.13, 0xffffff);
  }
  if (cheek === "grin") spot(0.17, 0.3, 0.5, 0.36, tones.ink);
  else spot(0.17, 0.24, 0.42, 0.22, tones.ink);
  if (cheek === "tongue") spot(0.21, 0.42, 0.26, 0.4, TONGUE);
  if (cheek === "grin") spot(0.17, 0.38, 0.28, 0.16, TONGUE);
}

/** They leave the lantern one behind the other, this far apart (px)... */
const APART = 15;
/** ...until they have fanned out enough to show all three faces (px flown). */
const FANS = [70, 230] as const;

function flight(g: G, pr: Projectile, now: number) {
  noteFlight(g.scene, pr);
  const fx = fxFor(g.scene),
    flown = pr.ability.range - pr.remaining,
    ahead =
      (1 - volleyPlace(g.scene, pr)) * APART * (1 - smoothstep(...FANS, flown)),
    layer = shotLayer(fx, pr),
    r = pr.ability.radius * 0.86,
    dir = Math.atan2(pr.vy, pr.vx),
    tones = coldOf(pr.color),
    seconds = now / 1000 + pr.id * 0.37,
    bob = fx.reduced ? 0 : Math.sin(seconds * 11) * 1.6,
    x = pr.x + Math.cos(dir) * ahead,
    y = pr.y - 2 + bob + Math.sin(dir) * ahead;
  fx.floorSolid
    .fillStyle(0x17132b, 0.22)
    .fillEllipse(x, y + 21, r * 2.1, r * 0.8);
  if (!fx.reduced) fx.glow(x, y, r * 2.4, tones.flame, 0.16);
  // The fire on its head streams back, low enough to leave the next one's
  // face clear.
  coldFlame(
    layer,
    x - Math.cos(dir) * r * 0.5,
    y - r * (0.62 + 0.2 * Math.abs(Math.sin(dir))),
    r * 0.44,
    Math.atan2(-Math.sin(dir) * 0.7 - 0.5, -Math.cos(dir)),
    fx.reduced ? pr.id : seconds,
    tones,
  );
  ghost(
    layer,
    x,
    y,
    r,
    pr.vx < 0 ? -1 : 1,
    {
      x: -Math.cos(dir) * 0.55,
      y:
        -Math.sin(dir) * 0.35 + (fx.reduced ? 0 : 0.06 * Math.sin(seconds * 9)),
    },
    CHEEKS[Math.abs(pr.id) % CHEEKS.length],
    tones,
  );
  if (fx.lavish)
    fx.trail(`gf${pr.id}`, 0.11, () =>
      soot(fx, x - Math.cos(dir) * r * 2, y, 1),
    );
}

const POOFS = 260;
/** The one small cloud it leaves: its three lobes, on its own size. */
const LOBES = [
  { u: -0.75, v: 0.18, r: 0.62 },
  { u: 0.75, v: 0.14, r: 0.66 },
  { u: 0, v: -0.22, r: 0.84 },
];
const poof: NonNullable<MoveFx["impact"]> = (scene, a, x, y, color, shot) => {
  const fx = fxFor(scene),
    tones = coldOf(color),
    shade = mixColour(tones.bone, 0xa79cda, 0.55);
  soot(fx, x, y, 1);
  shot(fx.reduced ? 180 : POOFS, (k) => {
    const g = fx.stand(inFrontOf(y)),
      fade = 1 - smoothstep(0.35, 1, k),
      size = a.radius * (0.72 + 0.4 * ease(k)),
      lobes = LOBES.map((l) => ({
        x: x + l.u * size,
        y: y + l.v * size - 7 * k,
        r: l.r * size * (1 - 0.35 * k * k),
      }));
    // One silhouette, then each lobe lit from above on it.
    for (const [tone, grow, up, share] of [
      [tones.ink, 1.9, 0, 1],
      [shade, 0, 0, 1],
      [tones.bone, 0, 0.18, 0.78],
    ]) {
      g.fillStyle(tone, fade);
      for (const l of lobes)
        g.fillCircle(l.x - l.r * up * 0.7, l.y - l.r * up, l.r * share + grow);
    }
  });
};

const BURNS = 420;
/** Its fire at the feet, so whoever burns keeps their face. */
const burns: HitFx = (scene, x, y, color, shot) => {
  const fx = fxFor(scene),
    tones = coldOf(color);
  shot(fx.reduced ? 220 : BURNS, (k) => {
    for (const [dx, dy, r] of [
      [-19, 17, 5.5],
      [20, 18, 6],
      [4, 25, 4.5],
    ])
      coldFlame(
        fx.stand(inFrontOf(y)),
        x + dx,
        y + dy,
        r * (1 - 0.4 * k),
        -Math.PI / 2 + dx * 0.008,
        fx.reduced ? 0 : k * 0.42 + dx,
        tones,
        smoothstep(-0.1, 0.1, k) * (1 - smoothstep(0.5, 1, k)),
      );
  });
};

export const ghostfire: MoveFx = {
  cast: letOut(8),
  projectile: flight,
  impact: poof,
  hit: burns,
};
