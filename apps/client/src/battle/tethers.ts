import { CHARACTERS, type Fighter } from "@arena/shared";
import { state } from "../app/app-state";
import { kit } from "../phaser-runtime";
import type { ArenaScene } from "./arena-scene";
import { skillInSlot } from "./owned-moves";
import { moveColorOf } from "./scene-draw";
import { rayEnd, type Viewer } from "./stealth";

/** A caster whose line to who it holds is drawn, as this screen shows it. */
export interface TetherShown {
  viewer: Viewer;
  caster: Fighter;
  /** Where its caster is drawn, and how high a jump lifts it off there. */
  at: { x: number; y: number };
  lift: number;
}

/**
 * The line from a caster to the fighter it holds: Live Wire's wire,
 * Sunlink's ribbon, or the move's own drawing (Gill Siphon's hose). None to a
 * fighter this screen hides: each is held (ultimate-fx/held.ts), so it lets
 * go where it last was.
 */
export function drawTether(
  scene: ArenaScene,
  { viewer, caster, at, lift }: TetherShown,
) {
  const held = caster.tether;
  if (!held) return;
  const from = { x: at.x, y: at.y - lift },
    how = CHARACTERS[caster.character].skills[held.skill]?.tether,
    to = rayEnd(
      viewer,
      caster,
      from,
      state?.players.find((p) => p.id === held.target),
      scene.positions,
    );
  if (!to) return;
  if (how?.ally)
    kit.holdSunlink(scene, caster.id, {
      ...{ ...from, tx: to.x, ty: to.y },
      ally: held.target,
    });
  else if (how?.yank)
    kit.holdLiveWire(scene, {
      owner: caster.id,
      ...from,
      target: held.target,
      tx: to.x,
      ty: to.y,
      color: moveColorOf(caster),
      strain: Math.hypot(to.x - at.x, to.y - at.y) / how.yank.at,
    });
  else
    kit.drawLasting(scene, skillInSlot(caster, held.skill), {
      id: caster.id,
      ...from,
      other: to,
      color: moveColorOf(caster),
      at: kit.fxFor(scene).follow(caster.id),
    });
}
