/**
 * The paw that holds the fishing rod: the one nearer the water, lifted out
 * from the body so the rod clears the face, and closed round the grip. The
 * body is drawn, then the rod from its fist (`fistOf`), then the paw again
 * over the grip (`drawGrip`), so the rod goes through the paw.
 */
import type { CharacterId } from "@arena/shared";
import type { EmotePose } from "./plaza-emote-moves";
import type { FigureLook } from "./plaza-figure";
import { drawPawOver, pointOn, type Paw } from "./plaza-paw";

interface RodPaw extends Paw {
  /** How far the arm lifts to hold the rod (radians). */
  raise: number;
}
/** An arm that hangs at the side, as most do. */
const ARM: RodPaw = {
  part: "armL",
  fist: [71.5, 152.5],
  raise: 1.2,
  fingers: 2.7,
};
/** Paws of another shape: a wing, a tentacle, claws, a sleeve's small hand. */
const PLAIN = { part: "armL" } as const;
const OTHERS: Partial<Record<CharacterId, RodPaw>> = {
  terradon: { ...ARM, fist: [74, 152] },
  // As it is, its little hand on the cork reads as the sleeve's cut end.
  duskveil: {
    ...PLAIN,
    fist: [65.6, 156.5],
    raise: 0.95,
    fingers: 2.4,
    small: { rx: 5.7, ry: 5, grow: 1.5 },
  },
  wombolder: { ...PLAIN, fist: [65, 155], raise: 1.1 },
  pangrove: { ...PLAIN, fist: [70, 156], raise: 1.2 },
  mossloth: { ...PLAIN, fist: [67.5, 160], raise: 1.1 },
  halcyra: { ...PLAIN, fist: [66, 157], raise: 1.1 },
  glacelle: { ...PLAIN, fist: [50, 138], raise: 0.25 },
  shadopus: { ...PLAIN, fist: [52, 137], raise: 0.2 },
  // Its wings are its arms and don't turn: one closes round the rod as it is.
  mystowl: { part: "wings", fist: [57, 150], raise: 0 },
};
/** The paw that holds the rod (the other is its mirror: champions are drawn
 * even). */
export const rodPawOf = (id: CharacterId) => OTHERS[id] ?? ARM;
/** Round the fist, all of the paw (art units): what closes over the grip. */
const PAW_REACH = 11;
/** The arm goes along with the rod's swing, by this much of it. */
const ARM_SWING = 0.5;

/** Lift the rod's paw in `pose`; `swing`: the rod's angle up from its rest. */
export function holdRod(id: CharacterId, pose: EmotePose, swing: number) {
  const { part, raise } = rodPawOf(id);
  if (part === "armL") pose.armL = raise + swing * ARM_SWING;
}

/** The middle of the fist of `id`, drawn as `look` (Plaza px). */
export const fistOf = (id: CharacterId, look: FigureLook) =>
  pointOn(look, rodPawOf(id));

/** The paw over the grip at `fist`, and its fingers; `along`: the rod's way
 *  out of it (a unit vector). */
export function drawGrip(
  g: CanvasRenderingContext2D,
  look: FigureLook,
  fist: { x: number; y: number },
  along: { x: number; y: number },
) {
  if (!look.rig) return;
  // Its fingers from the paw's lower edge up over the grip.
  const over = { x: -along.y * Math.sign(along.x), y: Math.abs(along.x) };
  drawPawOver(g, look, rodPawOf(look.rig.rig.id), fist, PAW_REACH, along, over);
}
