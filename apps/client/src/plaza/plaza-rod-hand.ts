/**
 * The paw that holds the fishing rod: the one nearer the water, lifted out
 * from the body so the rod clears the face, and closed round the grip. The
 * body is drawn, then the rod from its fist (`fistOf`), then the paw again
 * over the grip (`drawGrip`), so the rod goes through the paw.
 */
import type { CharacterId } from "@arena/shared";
import type { CreaturePart } from "../creature-design";
import { PLAZA_SPRITE_PX, PLAZA_SPRITE_TOP } from "./plaza-cosmetics";
import type { EmotePose } from "./plaza-emote-moves";
import type { FigureLook } from "./plaza-figure";
import { drawPlazaRig, rigScale } from "./plaza-rig";

interface RodPaw {
  /** The part the paw is on. */
  part: CreaturePart;
  /** The middle of the fist with the arm at rest (art units). */
  fist: readonly [x: number, y: number];
  /** How far the arm lifts to hold the rod (radians). */
  raise: number;
  /** A round paw: its fingers show, closed over the grip, this long (Plaza
   *  px, from the fist's middle to the paw's lower edge). */
  fingers?: number;
  /** A hand too small to close round the grip, an ellipse about the fist (art
   *  units, its outline too): how much larger it is drawn there. */
  small?: { rx: number; ry: number; grow: number };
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
const pawOf = (id: CharacterId) => OTHERS[id] ?? ARM;
/** Round the fist, all of the paw (art units): what closes over the grip. */
const PAW_REACH = 11;
/** The arm goes along with the rod's swing, by this much of it. */
const ARM_SWING = 0.5;

/** Lift the rod's paw in `pose`; `swing`: the rod's angle up from its rest. */
export function holdRod(id: CharacterId, pose: EmotePose, swing: number) {
  const { part, raise } = pawOf(id);
  if (part === "armL") pose.armL = raise + swing * ARM_SWING;
}

/** The middle of the fist of `id`, drawn as `look` (Plaza px): on its rig from
 *  the front, else where that paw rests on its picture. */
export function fistOf(id: CharacterId, look: FigureLook) {
  const { part, fist } = pawOf(id),
    { A, Ay, tx, ty } = rigScale(PLAZA_SPRITE_PX, PLAZA_SPRITE_TOP),
    pose = look.rig?.pose,
    arm = look.rig?.rig.parts.find((p) => p.part === part);
  let x = tx(fist[0]),
    y = ty(fist[1]);
  if (pose && arm) {
    // As drawPlazaRig turns that part.
    const turn = part === "armL" ? pose.armL : pose.wings,
      dx = (fist[0] - arm.jx) * A,
      dy = (fist[1] - arm.jy) * Ay,
      cos = Math.cos(turn),
      sin = Math.sin(turn);
    x = (tx(arm.jx) + dx * cos - dy * sin) * pose.sx + pose.x * 2 * A;
    y = (ty(arm.jy) + dx * sin + dy * cos) * pose.sy + pose.y * 2 * A;
  }
  return { x: look.x + (look.face > 0 ? -x : x), y: look.feet + y };
}

/** The paw over the grip at `fist`, and its fingers; `along`: the rod's way
 *  out of it (a unit vector). */
export function drawGrip(
  g: CanvasRenderingContext2D,
  look: FigureLook,
  fist: { x: number; y: number },
  along: { x: number; y: number },
) {
  // (A picture, until its parts are painted: the rod lies on the paw.)
  if (look.rig?.rig.view !== "down") return;
  const { rig, pose } = look.rig,
    paw = pawOf(rig.id),
    { A } = rigScale(PLAZA_SPRITE_PX, PLAZA_SPRITE_TOP);
  g.save();
  g.beginPath();
  g.arc(fist.x, fist.y, PAW_REACH * A, 0, 7);
  g.clip();
  const drawArm = () =>
    drawPlazaRig(
      g,
      rig,
      pose,
      look.x,
      look.feet,
      PLAZA_SPRITE_PX,
      PLAZA_SPRITE_TOP,
      look.face,
      paw.part,
    );
  drawArm();
  if (paw.small) {
    const { rx, ry, grow } = paw.small,
      turn = look.face > 0 ? -pose.armL : pose.armL;
    g.save();
    g.translate(fist.x, fist.y);
    g.scale(grow, grow);
    g.translate(-fist.x, -fist.y);
    g.beginPath();
    g.ellipse(fist.x, fist.y, rx * A, ry * A, turn, 0, 7);
    g.clip();
    drawArm();
    g.restore();
  }
  if (paw.fingers) {
    // Between three fingers, from the paw's lower edge up over the grip.
    const down = { x: -along.y * Math.sign(along.x), y: Math.abs(along.x) };
    g.strokeStyle = "rgba(40,18,24,.5)";
    g.lineWidth = 0.55;
    g.lineCap = "round";
    g.beginPath();
    for (const at of [-1.1, 1.1]) {
      const x = fist.x + along.x * at,
        y = fist.y + along.y * at;
      g.moveTo(x + down.x * 0.2, y + down.y * 0.2);
      g.lineTo(x + down.x * paw.fingers, y + down.y * paw.fingers);
    }
    g.stroke();
  }
  g.restore();
}
