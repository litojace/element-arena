/**
 * Draws the arms a scene bends itself (engine/arms.ts) as the game draws its
 * own (built-arm.ts), with or without a chestnut held up in the paw.
 */
import { pyrandaPolished } from "../../../apps/client/src/champion-redesign/plush/pyranda";
import type { BentArm, HeldNut, Point } from "../engine/arms";
import { put, rasterize } from "../engine/paint";
import { drawBuiltArm, type BuiltArm } from "./built-arm";

/** The nut alone, its foot's middle at (0, 0). */
const nutArt = `<defs><linearGradient id="one-nut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d07a35"/><stop offset=".55" stop-color="#9a4d1f"/><stop offset="1" stop-color="#6b3114"/></linearGradient></defs><path d="M0 -13.6C4.4 -11.6 8.6 -7.6 8 -3.2C7 1 -7 1 -8 -3.2C-8.6 -7.6 -4.4 -11.6 0 -13.6Z" fill="url(#one-nut)" stroke="${pyrandaPolished.palette!.dark}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-7.2 -2.4C-4 .4 4 .4 7.2 -2.4C4 -4.2 -4 -4.2 -7.2 -2.4Z" fill="#f6dcae"/><path d="M-4 -7.6C-3.2 -9.2 -2 -10.2 -.8 -10.6" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.8" stroke-linecap="round"/>`;
/** How far its middle is over its foot. */
const NUT_MIDDLE = 6.4;
/** Where a nut's foot is on a paw. */
export const onPaw = (paw: Point, wide: number, nut: HeldNut): Point => ({
  x: paw.x + (nut.out ?? 0),
  y: paw.y - wide * (0.5 - nut.sunk),
});
/** One that is on its own: where its foot stands, or is to stand. */
export interface NutThere extends Point {
  /** How high over that it still is. */
  lifted?: number;
  /** How big, and turned how far, in radians. */
  big?: number;
  turn?: number;
}
/** As big as those in the bag. */
const NUT_SIZE = 1.2;
export async function paintArms() {
  const oneNut = await rasterize(
    "one nut",
    nutArt,
    { x: -10, y: -16, w: 20, h: 18 },
    14,
  );
  const drawNut = (
    c: CanvasRenderingContext2D,
    { x, y }: Point,
    big = 1,
    turn = 0,
  ) => {
    c.save();
    c.translate(x, y);
    c.scale(NUT_SIZE * big, NUT_SIZE * big);
    if (turn) {
      // (About its middle, not its foot.)
      c.translate(0, -NUT_MIDDLE);
      c.rotate(turn);
      c.translate(0, NUT_MIDDLE);
    }
    put(c, oneNut);
    c.restore();
  };
  return {
    /** One in the air, turned so far. */
    flyingNut: drawNut,
    /** A nut that lies about, or comes down there, over its own small
     *  shadow. */
    nut(
      c: CanvasRenderingContext2D,
      { x, y, lifted = 0, big, turn }: NutThere,
    ) {
      c.save();
      c.fillStyle = `rgba(40,18,8,${0.4 / (1 + lifted / 8)})`;
      c.beginPath();
      c.ellipse(x + 1, y - 0.6, 8.4, 2, 0, 0, 7);
      c.fill();
      c.restore();
      drawNut(c, { x, y: y - lifted }, big, turn);
    },
    /** The arm; what it holds stands on its paw. */
    draw(
      c: CanvasRenderingContext2D,
      bent: BentArm,
      { nut, ...built }: { nut?: HeldNut } & Omit<BuiltArm, keyof BentArm>,
    ) {
      const lay = () =>
        nut && drawNut(c, onPaw(bent.paw, bent.wide, nut), nut.big);
      if (!nut?.before) lay();
      drawBuiltArm(c, { ...bent, ...built });
      if (nut?.before) lay();
    },
  };
}
export type Arms = Awaited<ReturnType<typeof paintArms>>;
