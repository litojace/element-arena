/**
 * `hollow-glow`: the light of the Crystal Hollow's crystals and of the shaft
 * from its roof (chapter 1, panel 9), alone, so a panel can let it rise and
 * fall (docs/scenery-style.md, 3: light is not painted into a picture of
 * things). It lies over the modeled cave (scripts/comic-blender/hollow), its
 * crystals where NEAR says.
 */
import { FRAME } from "../vale-frame";
import { bloom, hex, type Ctx, type RGB } from "./brush";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
/** Where the floor meets the back wall. */
const FLOOR = H * 0.7;

/** The hole in the roof, and where its light lands. */
const SHAFT = { top: W * 0.33, foot: W * 0.45, half: 150 };

/** The light each kind of crystal gives: the Crystal Hollow court's three. */
const TEAL = hex("#58dcd6"),
  VIOLET = hex("#9a7cff"),
  AMBER = hex("#ffb050");

/** The near crystals: x, foot, height, their light. */
const NEAR: readonly [number, number, number, RGB][] = [
  [0.205, 0.765, 310, VIOLET],
  [0.262, 0.775, 150, AMBER],
  [0.79, 0.762, 280, TEAL],
  [0.843, 0.775, 350, TEAL],
  [0.752, 0.775, 110, AMBER],
];

/** Those by the back wall: x, their light. */
const FAR: readonly [number, RGB][] = [
  [0.385, VIOLET],
  [0.52, AMBER],
  [0.615, TEAL],
  [0.72, AMBER],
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
  g.addColorStop(0, "rgba(246,240,224,.5)");
  g.addColorStop(1, "rgba(226,224,240,.06)");
  c.fillStyle = g;
  c.fill();
  c.restore();
  for (const [k, y, s, light] of NEAR)
    bloom(c, W * k, H * y - s * 0.45, s * 1.25, s * 0.95, light, 0.4);
  for (const [k, light] of FAR)
    bloom(c, W * k, FLOOR - 16, 120, 80, light, 0.22);
}

export const HOLLOW_SET = {
  id: "hollow",
  pictures: {
    // All soft light: half the pixels hold it.
    "hollow-glow": { w: W, h: H, scale: DEN_SCALE / 2, paint: glow },
  },
} satisfies ScenerySet;
