/**
 * Draws the arms a scene bends itself (engine/arms.ts) as the game draws its
 * own (soft-arm.ts), with or without a chestnut held up in the paw.
 */
import { pyrandaPolished } from "../../../apps/client/src/champion-redesign/plush/pyranda";
import type { BentArm, HeldNut, Point } from "../engine/arms";
import { put, rasterize } from "../engine/paint";
import { drawBuiltArm } from "./built-arm";
import { drawSoftArm, type SoftArm } from "./soft-arm";

/** The nut alone, its foot's middle at (0, 0). */
const nutArt = `<defs><linearGradient id="one-nut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d07a35"/><stop offset=".55" stop-color="#9a4d1f"/><stop offset="1" stop-color="#6b3114"/></linearGradient></defs><path d="M0 -13.6C4.4 -11.6 8.6 -7.6 8 -3.2C7 1 -7 1 -8 -3.2C-8.6 -7.6 -4.4 -11.6 0 -13.6Z" fill="url(#one-nut)" stroke="${pyrandaPolished.palette!.dark}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-7.2 -2.4C-4 .4 4 .4 7.2 -2.4C4 -4.2 -4 -4.2 -7.2 -2.4Z" fill="#f6dcae"/><path d="M-4 -7.6C-3.2 -9.2 -2 -10.2 -.8 -10.6" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.8" stroke-linecap="round"/>`;
/** As big as those in the bag. */
const NUT_SIZE = 1.2;
export async function paintArms() {
  const oneNut = await rasterize(
    "one nut",
    nutArt,
    { x: -10, y: -16, w: 20, h: 18 },
    14,
  );
  const drawNut = (c: CanvasRenderingContext2D, { x, y }: Point, big = 1) => {
    c.save();
    c.translate(x, y);
    c.scale(NUT_SIZE * big, NUT_SIZE * big);
    put(c, oneNut);
    c.restore();
  };
  return {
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
      lies: SoftArm["lies"],
      {
        nut,
        built,
        forearm,
        ...more
      }: {
        nut?: HeldNut;
        /** On its bones; and only from the elbow on. */
        built?: { far: boolean };
        forearm?: boolean;
      } & Pick<SoftArm, "inked" | "itsBody"> = {},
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
        );
      if (!nut?.before) lay();
      if (built)
        drawBuiltArm(c, {
          ...{ ...bent, ...built, lies, forearm },
          inked: more.inked,
        });
      else drawSoftArm(c, { ...bent, lies, ...more });
      if (nut?.before) lay();
    },
  };
}
export type Arms = Awaited<ReturnType<typeof paintArms>>;
