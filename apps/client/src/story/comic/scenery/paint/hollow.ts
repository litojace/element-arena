/**
 * `hollow-glow`: the light of the Crystal Hollow's crystals and of the shaft
 * from its roof (chapter 1, panel 9), alone, so a panel can let it rise and
 * fall (docs/scenery-style.md, 3: light is not painted into a picture of
 * things). It lies over the modeled cave (scripts/comic-blender/hollow), its
 * crystals where NEAR says.
 */
import { FRAME } from "../vale-frame";
import { bloom, type Ctx } from "./brush";
import { VALE } from "./palette";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
/** Where the floor meets the back wall. */
const FLOOR = H * 0.7;

/** The hole in the roof, and where its light lands. */
const SHAFT = { top: W * 0.33, foot: W * 0.45, half: 150 };

/** The near crystals: x, foot, height. */
const NEAR: readonly [number, number, number][] = [
  [0.205, 0.765, 310],
  [0.262, 0.775, 150],
  [0.79, 0.762, 280],
  [0.843, 0.775, 350],
  [0.752, 0.775, 110],
];

/** Only light: the crystals' and the shaft's. See-through everywhere else. */
function glow(c: Ctx) {
  c.beginPath();
  c.moveTo(SHAFT.top - SHAFT.half * 0.6, 0);
  c.lineTo(SHAFT.top + SHAFT.half * 0.6, 0);
  c.lineTo(SHAFT.foot + SHAFT.half * 1.7, H * 0.86);
  c.lineTo(SHAFT.foot - SHAFT.half * 0.8, H * 0.86);
  c.closePath();
  c.save();
  c.filter = "blur(26px)";
  const g = c.createLinearGradient(0, 0, 0, H * 0.86);
  g.addColorStop(0, "rgba(255,240,206,.5)");
  g.addColorStop(1, "rgba(255,226,170,.06)");
  c.fillStyle = g;
  c.fill();
  c.restore();
  for (const [k, y, s] of NEAR)
    bloom(c, W * k, H * y - s * 0.45, s * 1.25, s * 0.95, VALE.amber, 0.4);
  for (const k of [0.24, 0.52, 0.585])
    bloom(c, W * k, FLOOR - 16, 120, 80, VALE.amber, 0.22);
}

export const HOLLOW_SET = {
  id: "hollow",
  pictures: {
    // All soft light: half the pixels hold it.
    "hollow-glow": { w: W, h: H, scale: DEN_SCALE / 2, paint: glow },
  },
} satisfies ScenerySet;
