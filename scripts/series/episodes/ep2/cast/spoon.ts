/**
 * Cindrake's wooden spoon: one, as long in every shot. Its arms are short, so
 * the handle is too, and a paw holds it at its very end: only a small knob
 * shows behind the paw, and nothing crosses the forearm. Drawn in cm (100 a
 * champion's height), its grip at (0, 0) and its bowl up.
 */
import type { Arms } from "../../../props/arms";
import { bendArm, type ArmPart } from "../../../engine/arms";
import { drawWithin, type Draw } from "../../../engine/within";
import { grown } from "../../../engine/front-arms";
import { layArm } from "../../../engine/lay-arm";
import { put, rasterize, type Picture } from "../../../engine/paint";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";

export interface HeldSpoon {
  arm: ArmPart;
  /** Turned from upright, in degrees; more is to the viewer's right. */
  turn: number;
  /** A bite of cake in its bowl. */
  bite?: boolean;
}
const DENSE = 10;

/** The champions' own outline: as dark and as thick on it as on the paw. */
const OUTLINE = `stroke="#4a2114" stroke-width=".95" stroke-linejoin="round"`;
/** All of it, in cm. */
const COVERS = { x: -9, y: -42, w: 18, h: 50 } as const;

const spoonArt = `
<path d="M-1.7 3.600L-1.5 -18Q0 -20 1.5 -18L1.7 3.600Z" fill="#c98d52" ${OUTLINE}/>
<path d="M-2.4 4.400C-2.4 2.500 2.4 2.500 2.4 4.400C2.4 6.500 -2.4 6.500 -2.4 4.400Z" fill="#c98d52" ${OUTLINE}/>
<path d="M0 -40C5.6 -40 7.4 -34 6.6 -28.5C5.9 -23 2.6 -19 0 -17.5C-2.6 -19 -5.9 -23 -6.6 -28.5C-7.4 -34 -5.6 -40 0 -40Z" fill="#dba468" ${OUTLINE}/>
<path d="M0 -37.5C3.9 -37.5 5 -33 4.5 -29C4 -25 1.8 -22.4 0 -21.4C-1.8 -22.4 -4 -25 -4.5 -29C-5 -33 -3.9 -37.5 0 -37.5Z" fill="#a86c38"/>
<path d="M-2.9 -24.5C-1.5 -22.6 1.5 -22.6 2.9 -24.5C3.9 -26.5 4.5 -29 4.3 -31C2 -26.5 -1 -25 -2.9 -24.5Z" fill="#c98d52"/>
<path d="M.9 2.500V-17" fill="none" stroke="#9c6433" stroke-width=".9" opacity=".7"/>
<path d="M-.7 2.500V-15" fill="none" stroke="#f0c48c" stroke-width=".8" stroke-linecap="round"/>`;
/** A torn-off lump of sponge with its layer of cream, in the bowl's hollow. */
const biteArt = `
<path d="M-5.2 -26C-6.4 -29 -5 -30.4 -5.6 -33C-5.6 -36.4 -2.8 -36 -1.4 -37.6C1 -39 2.6 -36.8 4.4 -36.6C6.4 -35 4.9 -32.4 5.8 -30.2C6.2 -27.4 4 -27 3 -25C.8 -23.4 -.8 -25 -2.4 -24C-4 -24 -4.6 -25 -5.2 -26Z" fill="#f3cf8c" ${OUTLINE}/>
<path d="M-5.3 -30.2C-3 -31.8 -1.4 -29.4 .8 -30.6C2.8 -31.8 4 -30 5.5 -31.200L5.4 -28.800C3.6 -27.6 2.6 -29.2 .6 -28C-1.6 -26.8 -3 -29 -5.4 -27.800Z" fill="#fff8ec"/>
<path d="M-1.8 -31C-1.6 -33.4 2 -33.6 2.2 -31.200C2.2 -29.2 -1.6 -28.8 -1.8 -31Z" fill="#dd3b46" stroke="#4a2114" stroke-width=".6"/>
<path d="M-3.4 -34.200h.1M1 -35.600h.1M3.4 -33.800h.1M-2.8 -26.200h.1M2 -26.200h.1" stroke="#c99a55" stroke-width="1" stroke-linecap="round"/>
<path d="M-3.8 -34.800C-3 -36 -1.8 -35.8 -1 -36.6" fill="none" stroke="#fff0c9" stroke-width=".8" stroke-linecap="round"/>`;

export async function paintSpoon() {
  const spoon = await rasterize("Cindrake's spoon", spoonArt, COVERS, DENSE),
    bite = await rasterize("A bite of cake", biteArt, COVERS, DENSE);
  /** In the paw of whoever is just drawn at `p`. */
  return (studio: Studio, arms: Arms, p: Placed, held: HeldSpoon) => {
    const pose = p.arms?.find(({ arm }) => arm === held.arm);
    if (!pose) throw new Error(`${p.id}: no ${held.arm} to hold the spoon`);
    const { c } = studio,
      { paw } = bendArm(studio, p, pose);
    const laid =
      (what: readonly Picture[]): Draw =>
      (on) => {
        on.save();
        on.translate(paw.x, paw.y);
        on.rotate((held.turn * Math.PI) / 180);
        on.scale(p.tall / 100, p.tall / 100);
        for (const it of what) put(on, it);
        on.restore();
      };
    laid(held.bite ? [spoon, bite] : [spoon])(c);
    // The forearm again, over the handle its paw is closed round.
    drawWithin(
      c,
      (on) =>
        void layArm(studio, arms, p, pose, {
          ...{ on, inked: true },
          only: studio.figures.facing(p.id) === "down" ? "forearm" : undefined,
        }),
      (on) => grown(on, () => laid([spoon])(on)),
    );
  };
}
