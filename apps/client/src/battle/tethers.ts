import { CHARACTERS, type Fighter } from "@arena/shared";
import { state } from "../app/app-state";
import { kit } from "../phaser-runtime";
import type { ArenaScene } from "./arena-scene";
import { rayEnd, type Viewer } from "./stealth";

/** A caster whose line to who it holds is drawn, as this screen shows it. */
export interface TetherShown {
  viewer: Viewer;
  caster: Fighter;
  /** Where its caster is drawn, and how high a jump lifts it off there. */
  at: { x: number; y: number };
  lift: number;
  /** The clock its drawing moves with (held still with less motion). */
  now: number;
}

/**
 * The line from a caster to the fighter it holds: Gill Siphon's stream, Live
 * Wire's wire, Sunlink's ray of sun. None to a fighter this screen hides.
 */
export function drawTether(
  scene: ArenaScene,
  { viewer, caster, at, lift, now }: TetherShown,
) {
  const held = caster.tether;
  if (!held) return;
  const { color, skills } = CHARACTERS[caster.character],
    from = { x: at.x, y: at.y - lift },
    how = skills[held.skill]?.tether,
    to = rayEnd(
      viewer,
      caster,
      from,
      state?.players.find((p) => p.id === held.target),
      scene.positions,
    );
  if (!to) return;
  const line = [scene, from.x, from.y, to.x, to.y, now, color] as const;
  if (how?.ally)
    kit.holdSunlink(scene, caster.id, { ...from, tx: to.x, ty: to.y });
  else if (how?.yank)
    kit.drawLiveWire(
      ...line,
      Math.hypot(to.x - at.x, to.y - at.y) / how.yank.at,
    );
  else kit.drawSiphon(...line);
}
