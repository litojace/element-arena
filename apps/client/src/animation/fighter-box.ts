import type { CharacterId } from "@arena/shared";
import type { SkinLook } from "../creature-design";
import {
  roundAll,
  sceneBoxOf,
  type SceneBox,
  type StageBox,
} from "../shop-stage/held-box";
import { MOTIF_BOXES } from "../skins/effect-boxes";
import { MOTIF_MS } from "../skins/motif-cue";
import { entranceLift, sceneSeconds } from "../skins/collection-fx";
import { SIGNATURE_VICTORIES } from "../skins/signature/index";
import { skinSuffix } from "./assets";
import { ENTRANCES, VICTORIES, type Move } from "./champion-moves";
import { FIGHTER_BOXES } from "./fighter-boxes.data";
import { bodyAt } from "./move-measure";

/**
 * The room a fighter takes on the Shop's stage while it plays its entrance or
 * its victory, in rig units from its middle: every part its rig shows through
 * the move (measured: fighter-boxes.data.ts), and the motif its skin summons
 * (MOTIF_BOXES), which goes where the body does.
 */

type Four = readonly [left: number, right: number, up: number, down: number];
/** The whole move's box, and what of it is held (shop-stage/held-box.ts). */
export type FighterRow = readonly [...whole: Four, ...held: Four];
/** By look (the champion's id and its textures' skin suffix), then by move:
 *  "entrance", "victory", or the worn victory that lifts its winner. A look
 *  without a row takes the champion's own. */
export type FighterBoxes = Record<string, Record<string, FighterRow>>;

const STEP = 1 / 30;

function measured(
  champion: CharacterId,
  skin: SkinLook | null | undefined,
  move: string,
): SceneBox {
  const row =
      FIGHTER_BOXES[champion + skinSuffix(champion, skin)]?.[move] ??
      FIGHTER_BOXES[champion]![move]!,
    box = ([left, right, up, down]: readonly number[]) =>
      ({ left, right, up, down }) as StageBox;
  return { ...box(row.slice(0, 4)), held: box(row.slice(4)) };
}

/** A motif carried by the body through `move`, as long as it is out. It keeps
 *  its shape. */
function carried(motif: StageBox, move: Move | undefined): SceneBox {
  const frames: StageBox[] = [];
  for (let t = 0; t * 1000 < MOTIF_MS; t += STEP) {
    const { dx, dy } = move ? bodyAt(move, t) : { dx: 0, dy: 0 };
    frames.push({
      left: motif.left - dx,
      right: motif.right + dx,
      up: motif.up - dy,
      down: motif.down + dy,
    });
  }
  return sceneBoxOf(frames, STEP);
}

/** The fighter's box on top of what the entrance it wears stands it on (a
 *  podium), which comes and goes: it may still be on the floor as it leaps. */
function raisedOn(entrance: string | null | undefined, box: SceneBox) {
  let high = 0;
  for (let t = 0; entrance && t < sceneSeconds(entrance); t += STEP)
    high = Math.max(high, entranceLift(entrance, t));
  const over = (b: StageBox) => ({ ...b, up: Math.ceil(b.up + high) });
  return { ...over(box), held: over(box.held) };
}

export function fighterBox(
  champion: CharacterId,
  skin: SkinLook | null | undefined,
  action: "entrance" | "victory",
  worn?: string | null,
): SceneBox {
  // A victory that lifts its winner (Rockslide's pile) takes the place of the
  // champion's own (rig.ts).
  const lift =
      action === "victory" ? SIGNATURE_VICTORIES[worn ?? ""]?.lift : undefined,
    fighter = raisedOn(
      action === "entrance" ? worn : undefined,
      measured(champion, skin, lift ? worn! : action),
    ),
    motif = MOTIF_BOXES[skin?.skin ?? ""];
  if (!motif) return fighter;
  const move: Move | undefined = lift
      ? (s) => s.move(0, -lift(s.t))
      : (action === "entrance" ? ENTRANCES : VICTORIES)[champion],
    summoned = carried(motif, move);
  return {
    ...roundAll([fighter, summoned]),
    held: roundAll([fighter.held, summoned.held]),
  };
}
