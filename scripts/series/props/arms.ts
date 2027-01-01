/**
 * Draws the arms a scene bends itself (engine/arms.ts) as the game draws its
 * own (built-arm.ts), with or without a chestnut held up in the paw.
 */
import { pyrandaPolished } from "../../../apps/client/src/champion-redesign/plush/pyranda";
import type { BentArm, HeldNut, Point } from "../engine/arms";
import { put, rasterize } from "../engine/paint";
import { bittenOut } from "./bitten";
import { drawBuiltArm, type BuiltArm } from "./built-arm";
import { NUT_MIDDLE, NUT_SIZE, ON_ITS_OWN } from "./nut-size";

/** The nut alone, its foot's middle at (0, 0). */
const NUT_SKIN = ON_ITS_OWN.d;
const nutArt = `<defs><linearGradient id="one-nut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d07a35"/><stop offset=".55" stop-color="#9a4d1f"/><stop offset="1" stop-color="#6b3114"/></linearGradient></defs><path d="${NUT_SKIN}" fill="url(#one-nut)" stroke="${pyrandaPolished.palette!.dark}" stroke-width="${ON_ITS_OWN.line}" stroke-linejoin="round"/><path d="M-7.2 -2.4C-4 .4 4 .4 7.2 -2.4C4 -4.2 -4 -4.2 -7.2 -2.4Z" fill="#f6dcae"/><path d="M-4 -7.6C-3.2 -9.2 -2 -10.2 -.8 -10.6" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.8" stroke-linecap="round"/>`;
export async function paintArms() {
  const paintNut = (name: string, art: string) =>
      rasterize(name, art, { x: -10, y: -16, w: 20, h: 18 }, 14),
    oneNut = await paintNut("one nut", nutArt),
    bittenNut = await paintNut(
      "one nut with a bite gone",
      bittenOut(nutArt, NUT_SKIN, -5),
    );
  const drawNut = (
    c: CanvasRenderingContext2D,
    { x, y }: Point,
    big = 1,
    nut = oneNut,
    turn = 0,
  ) => {
    c.save();
    c.translate(x, y);
    c.scale(NUT_SIZE * big, NUT_SIZE * big);
    if (turn) {
      c.translate(0, -NUT_MIDDLE);
      c.rotate((turn * Math.PI) / 180);
      c.translate(0, NUT_MIDDLE);
    }
    put(c, nut);
    c.restore();
  };
  return {
    /** One in the air. */
    fallingNut: drawNut,
    /** A nut that lies about, on its own small shadow. */
    nut(c: CanvasRenderingContext2D, at: Point) {
      c.save();
      c.fillStyle = "rgba(40,18,8,.4)";
      c.beginPath();
      c.ellipse(at.x + 1, at.y - 0.6, 8.4, 2, 0, 0, 7);
      c.fill();
      c.restore();
      drawNut(c, at);
    },
    /** The arm; what it holds stands on its paw. */
    draw(
      c: CanvasRenderingContext2D,
      bent: BentArm,
      { nut, ...built }: { nut?: HeldNut } & Omit<BuiltArm, keyof BentArm>,
    ) {
      const lay = () =>
        nut &&
        drawNut(
          c,
          {
            x: bent.paw.x + (nut.out ?? 0),
            y: bent.paw.y - bent.wide * (0.5 - nut.sunk),
          },
          nut.big,
          nut.bitten ? bittenNut : oneNut,
          nut.turn,
        );
      if (!nut?.before) lay();
      drawBuiltArm(c, { ...bent, ...built });
      if (nut?.before) lay();
    },
  };
}
export type Arms = Awaited<ReturnType<typeof paintArms>>;
