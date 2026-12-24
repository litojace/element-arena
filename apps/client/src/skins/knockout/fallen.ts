/* What a finish knows of the fighter it plays over, and does to it: shared by
 * a match (battle/knockout-finish.ts) and the Wardrobe's stage
 * (shop-preview.ts). */
import type Phaser from "phaser";
import type { CharacterId } from "@arena/shared";
import type { InkCircle, PosedHead } from "../../animation/ink-circle";
import { type SkinLook, paletteFor } from "../../creature-design";
import { hexToNumber } from "../skin-art";
import { EDGE_STEPS, type Fallen } from "./finish";

/** The part of a fighter's rig a finish reads. */
export interface PosedRig {
  readonly character: CharacterId;
  inkCircle(): InkCircle;
  inkReach(from: { x: number; y: number }, steps: number): number[];
  inkHead(): PosedHead;
  root: Phaser.GameObjects.Container;
}

/** The fighter as this frame poses it. `down`: how far its root is below the
 * ground under it, in rig units, before any lift. `look`: the skin worn. */
export function fallenOf(
  rig: PosedRig,
  down: number,
  look: SkinLook | null | undefined,
): Fallen {
  const c = rig.inkCircle(),
    head = rig.inkHead();
  return {
    ...c,
    y: c.y + down,
    head: {
      ...head,
      y: head.y + down,
      mouth: { x: head.mouth.x, y: head.mouth.y + down },
    },
    edge: rig.inkReach(c, EDGE_STEPS),
    color: hexToNumber(paletteFor(rig.character, look).mid),
  };
}

/** The dark a fighter's own light goes out to: warm, never black. */
const UNLIT = [0x4a, 0x33, 0x3c] as const;
/** Darkens a fighter for this frame (the rig sets its tint each render). */
export function dimFighter(root: Phaser.GameObjects.Container, k: number) {
  const [r, g, b] = UNLIT.map((c) => Math.round(255 + (c - 255) * k));
  const tint = (r << 16) | (g << 8) | b;
  for (const child of root.list)
    if ("list" in child) dimFighter(child as Phaser.GameObjects.Container, k);
    else (child as Phaser.GameObjects.Image).setTint?.(tint);
}
