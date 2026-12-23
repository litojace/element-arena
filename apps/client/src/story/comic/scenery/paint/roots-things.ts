/**
 * Small things the finale's cast has about it, each a picture of its own:
 * the yuzu Sunbara lends Fawnfare, the snail that has taken Mossloth for a
 * rock, the leaf Pangrove's sprout opens; the mochi by Fawnfare's nose, its
 * last gray dream, and the ring of light where two of them touch.
 */
import { bloom, css, grain, ink, mix, pen, type Ctx, type RGB } from "./brush";
import type { ScenerySet } from "./scene-picture";

const YUZU = { w: 150, h: 150 } as const;
/** Sunbara's own fruit (creature-design.ts, its gradient and its leaf). */
const PEEL: RGB = [255, 206, 74],
  PEEL_LIT: RGB = [255, 246, 194],
  PEEL_DEEP: RGB = [224, 138, 22],
  LEAF: RGB = [124, 196, 106];

const ball = (
  c: Ctx,
  { x, y, rx, ry }: { x: number; y: number; rx: number; ry: number },
  colour: (turn: number) => RGB,
) => {
  const shape = () => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  };
  shape();
  grain(
    c,
    { x: x - rx, y: y - ry, w: rx * 2, h: ry * 2 },
    1.5,
    // Lit from its upper left.
    (px, py) =>
      colour(Math.hypot((px - x) / rx + 0.32, (py - y) / ry + 0.4) / 1.5),
  );
  shape();
};

function yuzu(c: Ctx) {
  ball(c, { x: 72, y: 94, rx: 52, ry: 48 }, (away) =>
    away < 0.5
      ? mix(PEEL_LIT, PEEL, away * 2)
      : mix(PEEL, PEEL_DEEP, Math.min(1, away * 2 - 1)),
  );
  ink(c, 4, 0.9);
  bloom(c, 54, 74, 20, 12, [255, 255, 255], 0.6);
  c.beginPath();
  c.moveTo(72, 48);
  c.quadraticCurveTo(94, 6, 138, 22);
  c.quadraticCurveTo(114, 56, 72, 48);
  c.closePath();
  c.fillStyle = css(LEAF);
  c.fill();
  ink(c, 3.6, 0.9);
}

const SNAIL = { w: 170, h: 120 } as const;
const SKIN: RGB = [214, 196, 150],
  SHELL: RGB = [186, 122, 74],
  SHELL_LIT: RGB = [232, 184, 126],
  SHELL_DEEP: RGB = [116, 68, 48];

function snail(c: Ctx) {
  // Its foot, its neck and head up at the left, two stalks.
  for (const [x, y] of [
    [20, 18],
    [42, 14],
  ] as const) {
    c.beginPath();
    c.moveTo(36, 56);
    c.quadraticCurveTo(x + 6, 40, x, y);
    ink(c, 4, 0.9);
    c.beginPath();
    c.arc(x, y, 5, 0, Math.PI * 2);
    c.fillStyle = css(SKIN);
    c.fill();
    ink(c, 3, 0.9);
  }
  c.beginPath();
  c.moveTo(20, 64);
  c.bezierCurveTo(16, 44, 44, 42, 48, 60);
  c.bezierCurveTo(54, 84, 74, 92, 98, 94);
  c.bezierCurveTo(124, 96, 146, 100, 164, 111);
  c.quadraticCurveTo(110, 117, 48, 113);
  c.bezierCurveTo(28, 110, 24, 84, 20, 64);
  c.closePath();
  c.fillStyle = css(SKIN);
  c.fill();
  ink(c, 3.6, 0.9);
  ball(c, { x: 100, y: 66, rx: 44, ry: 42 }, (away) =>
    away < 0.45
      ? mix(SHELL_LIT, SHELL, away / 0.45)
      : mix(SHELL, SHELL_DEEP, Math.min(1, (away - 0.45) / 0.55)),
  );
  ink(c, 3.8, 0.9);
  c.beginPath();
  for (let i = 0; i <= 70; i++) {
    const a = i * 0.17 + 2.6,
      r = 40 * (1 - i / 74);
    c.lineTo(100 + Math.cos(a) * r, 66 + Math.sin(a) * r * 0.95);
  }
  ink(c, 2.8, 0.7);
}

const SPROUT_LEAF = { w: 130, h: 90 } as const;
/** The greens of Pangrove's own sprout (creature-design.ts). */
const LEAF_LIT: RGB = [178, 226, 122];

function sproutLeaf(c: Ctx) {
  c.beginPath();
  c.moveTo(6, 84);
  c.bezierCurveTo(14, 30, 62, 4, 122, 12);
  c.bezierCurveTo(116, 62, 66, 92, 6, 84);
  c.closePath();
  grain(c, { x: 0, y: 0, w: 130, h: 90 }, 1.5, (x, y) =>
    mix(LEAF_LIT, LEAF, Math.min(1, Math.max(0, (y - x * 0.35 + 10) / 70))),
  );
  ink(c, 4, 0.9);
  c.beginPath();
  c.moveTo(12, 80);
  c.quadraticCurveTo(52, 50, 96, 28);
  ink(c, 2.4, 0.5);
}

const MOCHI = { w: 150, h: 100 } as const;
const RICE: RGB = [255, 250, 242],
  RICE_SHADE: RGB = [226, 206, 204];

function mochi(c: Ctx) {
  ball(c, { x: 75, y: 56, rx: 66, ry: 38 }, (away) =>
    mix(RICE, RICE_SHADE, Math.min(1, away * away)),
  );
  ink(c, 3.8, 0.9);
  bloom(c, 52, 38, 20, 9, [255, 255, 255], 0.8);
}

const DREAM = { w: 220, h: 170 } as const;
const DREAM_GRAY: RGB = [150, 148, 162],
  DREAM_LIT: RGB = [206, 204, 214];

/** A small sulk of a cloud, curling at its tail. */
function dream(c: Ctx) {
  const shape = () => {
    c.beginPath();
    c.moveTo(38, 116);
    c.bezierCurveTo(2, 104, 14, 58, 52, 64);
    c.bezierCurveTo(56, 18, 122, 10, 134, 50);
    c.bezierCurveTo(178, 34, 216, 74, 188, 104);
    c.bezierCurveTo(176, 122, 140, 122, 118, 118);
    c.bezierCurveTo(112, 142, 92, 154, 66, 156);
    c.bezierCurveTo(84, 144, 88, 130, 84, 118);
    c.closePath();
  };
  shape();
  grain(c, { x: 0, y: 0, w: 220, h: 170 }, 2, (x, y) =>
    mix(DREAM_LIT, DREAM_GRAY, Math.min(1, Math.max(0, (y - 26) / 96))),
  );
  shape();
  ink(c, 3.6, 0.75);
}

const AURA = { w: 240, h: 240 } as const;

/** One thin ring of light, every element's colour faintly in it. */
function auraRing(c: Ctx) {
  const turn = c.createConicGradient(0, 120, 120);
  // Pale enough to be light: an eighth of the wheel each.
  for (let i = 0; i <= 8; i++)
    turn.addColorStop(i / 8, `hsl(${(i * 45) % 360} 90% 84%)`);
  c.strokeStyle = turn;
  for (const [width, alpha] of [
    [30, 0.12],
    [16, 0.22],
    [6, 0.95],
  ] as const) {
    c.globalAlpha = alpha;
    c.lineWidth = pen(width);
    c.beginPath();
    c.arc(120, 120, 100, 0, Math.PI * 2);
    c.stroke();
  }
  c.globalAlpha = 1;
}

const CUSHION = { w: 216, h: 90 } as const;
const CUSHION_LIT: RGB = [166, 214, 142],
  CUSHION_SHADE: RGB = [86, 142, 88];

/** Somebody's small cushion, plump, a button in its middle. */
function cushion(c: Ctx) {
  const shape = () => {
    c.beginPath();
    c.moveTo(12, 26);
    c.bezierCurveTo(60, 6, 156, 6, 204, 26);
    c.bezierCurveTo(196, 44, 198, 58, 206, 74);
    c.bezierCurveTo(150, 90, 66, 90, 10, 74);
    c.bezierCurveTo(18, 58, 20, 44, 12, 26);
    c.closePath();
  };
  shape();
  grain(c, { x: 0, y: 0, w: 216, h: 90 }, 2, (_x, y) =>
    mix(CUSHION_LIT, CUSHION_SHADE, Math.min(1, Math.max(0, (y - 14) / 66))),
  );
  shape();
  ink(c, 5, 0.85);
  // The button, and the folds it pulls.
  c.beginPath();
  c.moveTo(66, 40);
  c.quadraticCurveTo(88, 44, 100, 42);
  c.moveTo(150, 40);
  c.quadraticCurveTo(128, 44, 116, 42);
  ink(c, 3.4, 0.6);
  c.beginPath();
  c.ellipse(108, 42, 8, 5.5, 0, 0, Math.PI * 2);
  c.fillStyle = css(CUSHION_SHADE);
  c.fill();
  ink(c, 3.4, 0.8);
}

export const ROOTS_THINGS_SET = {
  id: "roots-things",
  pictures: {
    "lent-yuzu": { ...YUZU, paint: yuzu },
    "resting-snail": { ...SNAIL, paint: snail },
    "sprout-leaf": { ...SPROUT_LEAF, paint: sproutLeaf },
    "hall-mochi": { ...MOCHI, paint: mochi },
    "gray-dream": { ...DREAM, paint: dream },
    "buzz-cushion": { ...CUSHION, paint: cushion },
    "aura-ring": { ...AURA, paint: auraRing },
  },
} satisfies ScenerySet;
