/**
 * What Halcyra polishes its beak with (chapter 5's Shade and doorstep):
 * pictures of their own, so they lie, or are held, anywhere.
 *
 * - `lens-cushion`: its little lens on Trinket's velvet cushion;
 * - `polish-lens`: the lens by itself; `polish-cloth`: the cloth, held by its
 *   middle; `polish-cloth-draped`: the cloth lying over the top of a shell.
 */
import {
  bloom,
  castShade,
  css,
  fbm,
  grain,
  hex,
  ink,
  mix,
  pen,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { PROM } from "./promenade-palette";
import { TAU, glint } from "./promenade-props";
import type { ScenerySet } from "./scene-picture";

const BOX = { w: 220, h: 140 } as const;
const LENS_BOX = { w: 116, h: 84 } as const;
const CLOTH_BOX = { w: 110, h: 96 } as const;
/** The cloth over the top of something round, and that round's middle. */
const DRAPED_BOX = { w: 130, h: 84 } as const;
const ROUND = { x: 65, y: 135, r: 132 } as const;
const VELVET: RGB = hex("#8d3f63");
const CLOTH: RGB = hex("#a9c4e6");

/** A bright line along the current path, in the pen's own thinness. */
function shine(c: Ctx, w: number, col: string) {
  c.lineWidth = pen(w);
  c.strokeStyle = col;
  c.stroke();
}

/** The cushion: plump in the middle, pinched to its four corners. */
function cushion(c: Ctx) {
  castShade(
    c,
    (s) => {
      s.beginPath();
      s.ellipse(106, 122, 96, 13, 0, 0, TAU);
      s.fill();
    },
    5,
  );
  c.beginPath();
  c.moveTo(12, 78);
  c.quadraticCurveTo(110, 40, 208, 78);
  c.quadraticCurveTo(196, 98, 210, 122);
  c.quadraticCurveTo(110, 138, 10, 122);
  c.quadraticCurveTo(24, 98, 12, 78);
  c.closePath();
  grain(c, { x: 0, y: 40, w: BOX.w, h: 100 }, 1, (x, y) => {
    // Light from above; the pile catches it along the top of the plump.
    const across = (x - 110) / 100;
    const top = 78 - 17 * (1 - across * across);
    const down = (y - top) / 56;
    const pile = (fbm(x / 5, y / 9, 31, 3) - 0.5) * 0.24;
    const lit = 0.34 - down * 0.86 - across * across * 0.16;
    return tone(VELVET, lit + pile);
  });
  ink(c, 2.2);
  // The welt: gold cord along the seam, front.
  c.beginPath();
  c.moveTo(14, 101);
  c.quadraticCurveTo(110, 122, 206, 101);
  ink(c, 5.4);
  c.beginPath();
  c.moveTo(14, 100.5);
  c.quadraticCurveTo(110, 121.5, 206, 100.5);
  c.setLineDash([4.5, 1.6]);
  shine(c, 3.2, css(PROM.gold));
  c.setLineDash([]);
}

/** A tassel at a corner. */
function tassel(c: Ctx, x: number, y: number, lean: number) {
  trace(c, [
    [x - 3, y + 4],
    [x + 3, y + 4],
    [x + 6 + lean, y + 19],
    [x - 5 + lean, y + 20],
  ]);
  const g = c.createLinearGradient(x - 5, y, x + 6, y);
  g.addColorStop(0, css(PROM.goldLit));
  g.addColorStop(1, css(PROM.goldShade));
  c.fillStyle = g;
  c.fill();
  ink(c, 1.6);
  c.beginPath();
  c.arc(x, y, 4.6, 0, TAU);
  c.fillStyle = css(PROM.gold);
  c.fill();
  ink(c, 1.6);
}

/** The lens: thick crystal in a gold ring, its middle at `(x, y)`, handle and all. */
function lens(c: Ctx, x: number, y: number) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.12);
  // Handle, turned gold, to the right.
  trace(c, [
    [27, 10],
    [31, 3],
    [66, 21],
    [63, 29],
  ]);
  const h = c.createLinearGradient(44, 8, 40, 26);
  h.addColorStop(0, css(PROM.goldLit));
  h.addColorStop(0.5, css(PROM.gold));
  h.addColorStop(1, css(PROM.goldShade));
  c.fillStyle = h;
  c.fill();
  ink(c, 1.8);
  const ring = c.createLinearGradient(-26, -30, 26, 30);
  ring.addColorStop(0, css(PROM.goldLit));
  ring.addColorStop(0.5, css(PROM.gold));
  ring.addColorStop(1, css(PROM.goldShade));
  c.beginPath();
  c.ellipse(0, 0, 33, 31, 0, 0, TAU);
  c.fillStyle = ring;
  c.fill();
  ink(c, 1.9);
  c.beginPath();
  c.ellipse(0, 0, 26, 24, 0, 0, TAU);
  const glass = c.createRadialGradient(-8, -9, 2, 0, 0, 28);
  glass.addColorStop(0, css(PROM.white));
  glass.addColorStop(0.5, css(PROM.glass));
  glass.addColorStop(1, css(mix(PROM.glassDeep, PROM.prism[4], 0.4)));
  c.fillStyle = glass;
  c.fill();
  c.save();
  c.clip();
  // Light split where the crystal is thick.
  PROM.prism.forEach((col, i) => {
    c.beginPath();
    c.arc(0, 0, 23 - i * 1.7, 0.25, 1.45);
    shine(c, 2.2, css(col, 0.95));
  });
  c.restore();
  c.beginPath();
  c.ellipse(0, 0, 26, 24, 0, 0, TAU);
  ink(c, 1.5);
  c.beginPath();
  c.arc(0, 0, 18, Math.PI * 1.08, Math.PI * 1.42);
  shine(c, 4, css(PROM.white, 0.95));
  c.restore();
  glint(c, x + 20, y - 18, 11);
}

/** The cloth: held by its middle, so it falls in soft folds. */
function cloth(c: Ctx) {
  const outline = () => {
    c.beginPath();
    c.moveTo(48, 6);
    c.quadraticCurveTo(66, 2, 72, 12);
    c.quadraticCurveTo(84, 40, 104, 66);
    c.quadraticCurveTo(92, 68, 86, 80);
    c.quadraticCurveTo(74, 74, 64, 90);
    c.quadraticCurveTo(52, 78, 40, 88);
    c.quadraticCurveTo(32, 74, 7, 74);
    c.quadraticCurveTo(34, 44, 48, 6);
    c.closePath();
  };
  outline();
  grain(c, { x: 0, y: 0, w: CLOTH_BOX.w, h: CLOTH_BOX.h }, 1, (x, y) => {
    // Folds run out from where it is pinched.
    const turn = Math.atan2(x - 59, y + 6);
    const fold = Math.sin(turn * 15) * 0.17;
    const weave = (fbm(x / 3, y / 3, 61, 2) - 0.5) * 0.12;
    return tone(CLOTH, 0.12 + fold + weave - y / 620);
  });
  c.save();
  outline();
  c.clip();
  // A gold line woven in along its edge.
  c.beginPath();
  c.moveTo(12, 67);
  c.quadraticCurveTo(36, 66, 43, 79);
  c.quadraticCurveTo(53, 71, 64, 81);
  c.quadraticCurveTo(73, 67, 84, 71);
  c.quadraticCurveTo(88, 62, 98, 60);
  shine(c, 4, css(PROM.gold));
  c.restore();
  outline();
  ink(c, 2);
}

/** The cloth over the top of a shell: along its curve, then down in folds. */
function drapedCloth(c: Ctx) {
  const outline = () => {
    c.beginPath();
    c.moveTo(6, 17);
    c.quadraticCurveTo(ROUND.x, -11, 124, 17);
    c.quadraticCurveTo(125, 42, 121, 62);
    c.quadraticCurveTo(108, 60, 101, 72);
    c.quadraticCurveTo(88, 64, 77, 79);
    c.quadraticCurveTo(65, 68, 52, 80);
    c.quadraticCurveTo(42, 66, 28, 72);
    c.quadraticCurveTo(20, 60, 8, 62);
    c.quadraticCurveTo(4, 42, 6, 17);
    c.closePath();
  };
  outline();
  grain(c, { x: 0, y: 0, w: DRAPED_BOX.w, h: DRAPED_BOX.h }, 1, (x, y) => {
    // Down from the edge it turns over: flat there, folding as it falls.
    const down = Math.hypot(x - ROUND.x, y - ROUND.y) - ROUND.r;
    const fall = Math.min(1, Math.max(0, -down / 60));
    const turn = Math.atan2(x - ROUND.x, ROUND.y - y);
    const fold = Math.sin(turn * 34) * 0.18 * fall;
    const weave = (fbm(x / 3, y / 3, 61, 2) - 0.5) * 0.12;
    return tone(CLOTH, 0.2 + fold + weave - fall * 0.2);
  });
  c.save();
  outline();
  c.clip();
  // The same gold line along its edge.
  c.beginPath();
  c.moveTo(4, 54);
  c.quadraticCurveTo(20, 52, 29, 64);
  c.quadraticCurveTo(43, 58, 52, 71);
  c.quadraticCurveTo(65, 60, 77, 70);
  c.quadraticCurveTo(88, 56, 100, 64);
  c.quadraticCurveTo(108, 52, 126, 54);
  shine(c, 4, css(PROM.gold));
  c.restore();
  outline();
  ink(c, 2);
}

export const LENS_CUSHION_SET: ScenerySet = {
  id: "lens-cushion",
  pictures: {
    "lens-cushion": {
      ...BOX,
      scale: 2,
      paint(c) {
        cushion(c);
        tassel(c, 12, 77, -3);
        tassel(c, 208, 77, 3);
        tassel(c, 10, 121, -2);
        tassel(c, 210, 121, 2);
        // The dent the lens lies in.
        bloom(c, 112, 72, 50, 12, tone(VELVET, -0.6), 0.75);
        lens(c, 104, 44);
      },
    },
    "polish-lens": {
      ...LENS_BOX,
      scale: 2,
      paint: (c) => lens(c, 38, 42),
    },
    "polish-cloth": { ...CLOTH_BOX, scale: 2, paint: cloth },
    "polish-cloth-draped": { ...DRAPED_BOX, scale: 2, paint: drapedCloth },
  },
};
