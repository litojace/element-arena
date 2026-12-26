import {
  alongSpine,
  group,
  line,
  type Pt,
} from "../../../champion-redesign/kit";
import type { Spine } from "../../../champion-redesign/plush/materials";
import { heldUp } from "../../free-paw";
import type { PlacedArm } from "../arms-in";
import { closedOn, type ClosedPaw } from "../closed-paw";
import type { Piece, TailoredLayer, TailorView } from "../types";
import { goldRod, type Porcelain } from "./porcelain";

/**
 * What a Goldmend carries, by the paw that closes on it: `draw` has the middle
 * of the grip at (0, 0) and the haft upright, its thumb's end up.
 */
export interface Held {
  at: Pt;
  /** The haft's lean from upright, in degrees (ClosedPaw.lean). */
  lean: number;
  draw: Piece;
}
/** The mitt it is held in: the champion's own coat in this skin. */
export type Mitt = Pick<ClosedPaw, "fur" | "claws">;

/** The cord wound round a haft on both sides of the paw. */
export const binding = ({ pool }: Porcelain) =>
  line("M-3 -9L3 -12M-3 -4L3 -7M-3 1L3 -2M-3 6L3 3", pool, 1.6);
interface Haft {
  ink: string;
  ware: Porcelain;
  /** How far it goes on past the paw, up to what it carries and down. */
  above: number;
  below?: number;
  thick?: number;
}
/** A straight gold haft, bound where the paw has it. */
export const haft = ({ ink, ware, above, below = 15, thick = 5 }: Haft) =>
  goldRod(`M0 ${below}V${-above}`, ink, thick) + binding(ware);

/** Half as wide as a paw of the shared build: the closed one's size is 1. */
const PAW_HALF = 7.4;
/**
 * The paw closed round it, at the end of the arm that holds: its wrist and its
 * size are that arm's own. It stays low in a strike, so nothing tips over.
 */
export const inMitt = (
  { dir }: TailorView,
  { part, arm }: PlacedArm,
  mitt: Mitt,
  { at, lean, draw }: Held,
): TailoredLayer => {
  const [{ x, y, half }] = alongSpine(arm.spine as Spine, 1, [
    arm.wrist,
    arm.wrist,
  ]);
  return closedOn(
    { dir, arm: part },
    { ...mitt, at, lean, wrist: [x, y], size: +(half / PAW_HALF).toFixed(2) },
    (k) => heldUp(group(draw(k), `translate(${at.join(" ")}) rotate(${lean})`)),
  );
};
