/**
 * The paw that holds the fishing rod: the one nearer the water, lifted out
 * from the body so the rod clears the face, and closed round the grip. The
 * body is drawn, then the rod from its fist (`fistOf`), then the arm and its
 * paw again over the grip (`drawGrip`), so the rod goes through the paw.
 */
import type { CharacterId } from "@arena/shared";
import { rodRaise } from "./plaza-arms";
import type { EmotePose } from "./plaza-emote-moves";
import type { FigureLook } from "./plaza-figure";
import { anglerOf, drawPawOver, pawAt, rodPaw, type Point } from "./plaza-paw";
import type { PlazaRig } from "./plaza-rig";

/** The arm goes along with the rod's swing, by this much of it. */
const ARM_SWING = 0.5;

/** Give the rod to its paw in `pose`; `swing`: the rod's angle up from its
 *  rest, null without a rod. */
export function holdRod(rig: PlazaRig, pose: EmotePose, swing: number | null) {
  const raise = rodRaise(rig.id);
  anglerOf(rig, pose).lift =
    swing === null ? null : raise + (raise ? swing * ARM_SWING : 0);
}

/** The rod's paw on `look`. (Drawn facing away from the water, it is a robe
 *  that is never mirrored.) */
const pawOn = (look: FigureLook, face: number) =>
  rodPaw({ oneWay: look.face !== face }, face);

/** The middle of the fist of `id`, drawn as `look`, for an angler facing
 *  `face` (Plaza px). */
export const fistOf = (id: CharacterId, look: FigureLook, face: number) =>
  pawAt(id, look, pawOn(look, face));

/** How far a rod's grip reaches back past the fist, where not as far as usual:
 *  through Glacelle's clear fin its end would show (Plaza px). */
export const gripBack = (id: CharacterId) =>
  id === "glacelle" ? 5 : undefined;

/** The handle: its reach along the rod to either side of the fist, and half as
 *  wide as it is drawn (Plaza px). */
const HANDLE = { back: 14, out: 7, half: 4 };

/** The arm and its paw over the grip at `fist`; `along`: the rod's way out of
 *  it (a unit vector). */
export const drawGrip = (
  g: CanvasRenderingContext2D,
  look: FigureLook,
  fist: Point,
  along: Point,
  face: number,
) =>
  drawPawOver(
    g,
    look,
    pawOn(look, face),
    fist,
    { ...fist, along, ...HANDLE },
    along,
  );
