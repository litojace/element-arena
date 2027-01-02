/**
 * What the comic still paints for the Lantern Yard (chapter 3, panels 8 to
 * 12), whose own pictures are modeled in Blender
 * (scripts/comic-blender/lantern_yard): Duskveil's lantern, hung on one of its
 * posts; the eye line and floor the gate's close-ups share with it; and the
 * post and niche the story map's yard borrows.
 */
import { FRAME } from "../vale-frame";
import { castShade, css, hex, ink, mix, tone, trace, type Ctx } from "./brush";
import {
  duskveilLantern,
  OWN,
  OWN_FLAME,
  type LanternFlame,
} from "./duskveil-lantern";
import { litPaper, stoneBlock, type Pt, rod } from "./gardens-build";
import { glowPoint } from "./gardens-lanterns";
import { GARDEN } from "./gardens-palette";
import type { Lamp } from "./night";

const { w: W } = FRAME;

/** Eye level, and the wall's foot. */
export const EYE = 520,
  FOOT = 628;

/**
 * The far post at the left, where Duskveil's lantern is hung
 * (scripts/comic-blender/lantern_yard/lamps.py stands all four).
 */
const POST = { x: 1330, y: 664 };

/** A flagstone's side, and the world units in one step of depth. */
export const FLAG = 300,
  DEEP = 700;

/** An arched niche with its small flame. */
export function niche(c: Ctx, x: number, y: number, s: number): Lamp {
  c.beginPath();
  c.moveTo(x - s, y);
  c.lineTo(x - s, y - s * 1.7);
  c.quadraticCurveTo(x, y - s * 3.1, x + s, y - s * 1.7);
  c.lineTo(x + s, y);
  c.closePath();
  c.fillStyle = css(GARDEN.stoneDeep);
  c.fill();
  ink(c, 1.8, 0.8);
  return glowPoint(x, y - s * 0.9, s * 0.8, 0.5);
}

/** The lantern's glass and flame, drawn at a post's scale. */
export function lanternPost(c: Ctx, x: number, y: number, h: number): Lamp {
  const s = h / 100;
  const at = (dx: number, up: number): Pt => [x + dx * s, y - up * s];
  const metal = (pts: Pt[], bronze: boolean, line = 1.8) => {
    const xs = pts.map((p) => p[0]);
    const g = c.createLinearGradient(Math.min(...xs), 0, Math.max(...xs), 0);
    const [lit, plain] = bronze
      ? [GARDEN.bronzeLit, GARDEN.bronze]
      : [GARDEN.ironLit, GARDEN.iron];
    g.addColorStop(0, css(lit));
    g.addColorStop(0.35, css(plain));
    g.addColorStop(1, css(tone(plain, -0.5)));
    trace(c, pts);
    c.fillStyle = g;
    c.fill();
    ink(c, line, 0.8);
  };
  castShade(
    c,
    (g) => {
      g.beginPath();
      // Away from the moon in the middle, and from Duskveil's lantern.
      const away = Math.sign(x - W / 2);
      g.ellipse(
        x + away * 8 * s,
        y + 2 * s,
        24 * s,
        4.4 * s,
        away * 0.08,
        0,
        Math.PI * 2,
      );
      g.fill();
    },
    6,
  );
  stoneBlock(c, [at(-15, 9), at(15, 9), at(17, 0), at(-17, 0)], 201, 0, 0.12);
  stoneBlock(c, [at(-11, 15), at(11, 15), at(12, 9), at(-12, 9)], 202, 0.06);
  metal([at(-3.2, 47), at(3.2, 47), at(3.6, 15), at(-3.6, 15)], false);
  metal([at(-6, 18), at(6, 18), at(6.6, 14.5), at(-6.6, 14.5)], true);
  metal([at(-4.6, 33), at(4.6, 33), at(4.6, 30.5), at(-4.6, 30.5)], true);
  metal([at(-13, 50), at(13, 50), at(12, 46.5), at(-12, 46.5)], true);
  const glass: Pt[] = [at(-14, 77), at(14, 77), at(11.4, 50), at(-11.4, 50)];
  const bars = (g: Ctx) => {
    for (const k of [-1, -0.34, 0.34, 1]) {
      g.beginPath();
      g.moveTo(...at(14 * k, 77));
      g.lineTo(...at(11.4 * k, 50));
      g.lineCap = "butt";
      rod(g, 1.9 * s, css(tone(GARDEN.iron, -0.35)));
    }
  };
  trace(c, glass);
  c.fillStyle = css(mix(GARDEN.waterDeep, GARDEN.iron, 0.4));
  c.fill();
  trace(c, [at(-12, 76), at(-7, 76), at(-9.4, 55), at(-11, 55)]);
  c.fillStyle = css(GARDEN.moonGlow, 0.45);
  c.fill();
  bars(c);
  metal(
    [at(-15.6, 80.5), at(15.6, 80.5), at(14.6, 76.6), at(-14.6, 76.6)],
    true,
  );
  metal(
    [at(-19, 81), at(-6, 91), at(-3, 95), at(3, 95), at(6, 91), at(19, 81)],
    false,
  );
  c.beginPath();
  c.arc(x, y - 98 * s, 2.6 * s, 0, Math.PI * 2);
  rod(c, 1.5 * s, css(GARDEN.bronze));
  return {
    x,
    y: y - 62 * s,
    reach: 190 * s,
    pool: { x, y: y + 6, rx: 225 * s, ry: 46 * s },
    power: 0.66,
    halo: 90 * s,
    shine: (g) => {
      g.save();
      trace(g, glass);
      g.clip();
      litPaper(g, x - 14 * s, y - 77 * s, 28 * s, 27 * s, 0.6);
      g.restore();
      bars(g);
    },
  };
}

/**
 * Duskveil's lantern (duskveil-lantern.ts), hung on the far post at the
 * left by an arm: the only light once the rest are out. What it throws is
 * warm, as it has been all night; its flame is the champion's own teal, and
 * turns amber once it hangs there (`hungWarm`, faded in by the comic).
 */
const HUNG = { x: POST.x + 64, y: POST.y - 100, s: 1.5 };
/** The post's lower rim (lanternPost), where the arm is clamped on. */
const RIM = { x: POST.x + 27, y: POST.y - 114 };

function hungLantern(g: Ctx, flame: LanternFlame) {
  const { x, s } = HUNG;
  const frame = css(hex(OWN.dark));
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(RIM.x, RIM.y);
  g.lineTo(RIM.x + 10, RIM.y);
  g.quadraticCurveTo(x, RIM.y - 1, x, RIM.y + 9);
  rod(g, 2.4 * s, frame);
  // The clamp round the rim; the ring the lantern hangs by.
  g.fillStyle = frame;
  g.fillRect(RIM.x - 5, RIM.y - 7, 9, 14);
  g.beginPath();
  g.arc(x, RIM.y + 11, 2.6 * s, 0, Math.PI * 2);
  rod(g, 1.3 * s, frame);
  duskveilLantern(g, HUNG, flame);
}

/** The lantern as it is hung up, its flame the champion's own. */
export const hungOwn = (c: Ctx) => hungLantern(c, OWN_FLAME);

/** The same lantern with its flame gone amber, to lie over the teal one. */
export const hungWarm = (c: Ctx) =>
  hungLantern(c, { glow: GARDEN.amber, heart: GARDEN.flame, air: 1 });
