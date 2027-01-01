import type { CharacterId } from "@arena/shared";
import type { SkinLook } from "../creature-design";
import { stageLift } from "../fighter-art";
import { STAGE_FLOOR_Y } from "../ground";
import { sceneBoxOf, type SceneBox, type StageBox } from "../held-box";
import { SIGNATURE_VICTORIES } from "../skins/signature/index";
import { partsFor, skinSuffix } from "./assets";
import { ENTRANCES, VICTORIES, type Move } from "./champion-moves";
import { bodyAt } from "./move-measure";
import { measuredBox, widestBox } from "./rig-bounds";

/**
 * The room a fighter takes on the Shop's stage while it plays its entrance or
 * its victory, in rig units from its middle: all its look draws (the measured
 * crops, rig-bounds.ts), carried through the move.
 */

/** How long a stage holds the move (s), as shop-preview.ts plays it. */
const PLAYED = 3.5;
const STEP = 1 / 30;
/** The feet, which a squash and a lean turn about. */
const FEET = 21;
/** The air the measured crops hold round the ink, in art units. */
const CROP_MARGIN = 2;

/** The look standing still, from the front, on the stage's floor line. */
function standing(champion: CharacterId, skin?: SkinLook | null) {
  const key = champion + skinSuffix(champion, skin),
    raise = stageLift(champion, STAGE_FLOOR_Y),
    boxes = partsFor(champion).flatMap((part) => {
      const box = measuredBox(key, "down", part);
      const at = box === undefined ? widestBox(champion, "down", part) : box;
      return at ? [at] : [];
    });
  const rig = (art: number, origin: number) => (art - origin) / 2;
  return {
    left: rig(Math.min(...boxes.map(([x]) => x)) + CROP_MARGIN, 100),
    right: rig(Math.max(...boxes.map(([x, , w]) => x + w)) - CROP_MARGIN, 100),
    top: rig(Math.min(...boxes.map(([, y]) => y)) + CROP_MARGIN - raise, 130),
    bottom: rig(
      Math.max(...boxes.map(([, y, , h]) => y + h)) - CROP_MARGIN - raise,
      130,
    ),
  };
}

export function fighterBox(
  champion: CharacterId,
  skin: SkinLook | null | undefined,
  action: "entrance" | "victory",
  worn?: string | null,
): SceneBox {
  const at = standing(champion, skin),
    // A victory that lifts its winner (Rockslide's pile) takes the place of
    // the champion's own (rig.ts).
    lift =
      action === "victory" ? SIGNATURE_VICTORIES[worn ?? ""]?.lift : undefined,
    own = (action === "entrance" ? ENTRANCES : VICTORIES)[champion],
    move: Move | undefined = lift ? (s) => s.move(0, -lift(s.t)) : own,
    still: StageBox = {
      left: -at.left,
      right: at.right,
      up: -at.top,
      down: at.bottom,
    };
  if (!move) return sceneBoxOf([still], STEP);
  const frames: StageBox[] = [];
  for (let t = 0; t < PLAYED; t += STEP) {
    const { dx, dy, wide, tall, turn } = bodyAt(move, t),
      cos = Math.cos(turn),
      sin = Math.sin(turn),
      box = {
        left: -Infinity,
        right: -Infinity,
        up: -Infinity,
        down: -Infinity,
      };
    for (const x of [at.left * wide, at.right * wide])
      for (const y of [(at.top - FEET) * tall, (at.bottom - FEET) * tall]) {
        const px = x * cos - y * sin + dx,
          py = x * sin + y * cos + FEET + dy;
        box.left = Math.max(box.left, -px);
        box.right = Math.max(box.right, px);
        box.up = Math.max(box.up, -py);
        box.down = Math.max(box.down, py);
      }
    frames.push(box);
  }
  return sceneBoxOf(frames, STEP);
}
