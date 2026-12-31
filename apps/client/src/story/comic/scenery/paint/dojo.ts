/**
 * The Dojo's picture (docs/story-scenery.md; chapter 5's panel 5,
 * docs/story/chapter-5.md on claude/story-design), painted by
 * scripts/story-paint at the Vale's frame: the Bamboo Dojo's deck, on the
 * Promenade's west side. The Atrium is east, so its light comes from there.
 *
 * - `dojo-far`: the glass roofs and the Atrium over them, opaque;
 * - `dojo`: the deck and its mats, a paper screen, a gravel garden, a
 *   fence and bamboo;
 * - `dojo-glow`: the light over the roofs, on its own so it can breathe.
 */
import { DOJO_BOXES, DOME_X } from "../dojo-places";
import { FRAME } from "../vale-frame";
import { castShade, fbm, mix, type Ctx, type RGB } from "./brush";
import { bambooFence, culm, type Culm } from "./dojo-bamboo";
import { deck } from "./dojo-deck";
import { azalea, eastGlow, gardenStone, gravelBed } from "./dojo-garden";
import { foldingScreen } from "./dojo-screen";
import { palm } from "./promenade-planting";
import { petals } from "./mirror-garden-parts";
import { overTheRoofs } from "./mirror-garden-wide";
import { PROM } from "./promenade-palette";
import { viewFrom } from "./promenade-view";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const VIEW = viewFrom(FRAME.w / 2, {
  haze: PROM.glareHaze,
  half: 3000,
  glare: true,
});
/** Where the fence stands, where the deck begins. */
const FENCE = { top: 478, foot: 622 } as const;
const DECK = 672;

const behind = (col: RGB) => mix(col, PROM.glareHaze, 0.3);

/** `n` stems in a clump round `x`, over the fence and out of the picture. */
const clump = (x: number, wide: number, n: number, seed: number): Culm[] =>
  Array.from({ length: n }, (_, i) => {
    const k = i / Math.max(1, n - 1) - 0.5;
    const own = fbm(i * 3.7, seed, seed, 2);
    return {
      x: x + k * wide + (own - 0.5) * 30,
      foot: FENCE.foot,
      top: -20,
      thick: 24 + own * 20,
      lean: k * 90 + (own - 0.5) * 60,
      seed: seed + i,
    };
  });

/** Over the fence from the street, its tips browned by the light it faces. */
function leaningPalm(c: Ctx) {
  c.save();
  c.translate(1130, FENCE.foot);
  palm(
    c,
    1,
    (col) => mix(col, PROM.glareHaze, 0.12),
    { h: 452, side: 1, tan: true, seed: 12 },
    { lean: 200, foot: 0, browned: 1 },
  );
  c.restore();
}

export function dojo(c: Ctx) {
  for (const stem of [
    ...clump(250, 420, 6, 70),
    ...clump(850, 300, 4, 80),
    ...clump(3330, 420, 6, 90),
  ])
    culm(c, behind, stem);
  culm(c, behind, {
    x: 2950,
    foot: FENCE.foot,
    top: -20,
    thick: 33,
    lean: 46,
    seed: 101,
  });
  culm(c, behind, {
    x: 3024,
    foot: FENCE.foot,
    top: -20,
    thick: 26,
    lean: 96,
    seed: 104,
  });
  leaningPalm(c);
  gravelBed(c, FENCE.foot - 8, DECK + 6);
  castShade(c, (g) => g.fillRect(-20, FENCE.foot - 6, FRAME.w + 40, 18), 8);
  bambooFence(c, { x0: -20, x1: FRAME.w + 20, ...FENCE, seed: 110 });
  azalea(c, { x: 1700, y: 658, half: 118, h: 74, seed: 120 });
  gardenStone(c, { x: 1874, y: 660, half: 62, h: 50, seed: 123 });
  gardenStone(c, { x: 2330, y: 660, half: 84, h: 82, seed: 127 });
  azalea(c, { x: 2474, y: 660, half: 96, h: 60, seed: 130 });
  azalea(c, { x: 3010, y: 658, half: 150, h: 92, seed: 134 });
  azalea(c, { x: 470, y: 658, half: 140, h: 86, seed: 138 });
  // The deck's far edge drops to the gravel: a line of shade, then boards.
  castShade(c, (g) => g.fillRect(-20, DECK - 10, FRAME.w + 40, 14), 6);
  deck(c, VIEW, DECK);
  const screen = { x: 1030, foot: 690, w: 380, h: 330 };
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.moveTo(screen.x + screen.w, screen.foot);
      g.lineTo(screen.x + screen.w / 2, screen.foot + 20);
      g.lineTo(screen.x - 210, screen.foot + 34);
      g.lineTo(screen.x - 190, screen.foot + 2);
      g.closePath();
      g.fill();
    },
    10,
  );
  foldingScreen(c, screen);
  petals(c, { x: 700, y: 720, w: 2300, h: 160, n: 46, seed: 131 });
}

export const DOJO_SET = {
  id: "dojo",
  pictures: {
    "dojo-far": {
      w: FRAME.w,
      h: FRAME.h,
      scale: DEN_SCALE,
      opaque: true,
      paint: (c) => overTheRoofs(c, DOME_X),
    },
    dojo: { w: FRAME.w, h: FRAME.h, scale: DEN_SCALE, paint: dojo },
    "dojo-glow": {
      w: DOJO_BOXES.glow.w,
      h: DOJO_BOXES.glow.h,
      scale: DEN_SCALE,
      paint: (c) => eastGlow(c, DOJO_BOXES.glow.w, DOJO_BOXES.glow.h),
    },
  },
} satisfies ScenerySet;
