import type {
  CharacterId,
  Fighter,
} from "../../../../../packages/shared/src/index";
import { fighterPack } from "../../animation/pack-config";
import { myId, reducedMotion, state } from "../../app/app-state";
import type { ArenaScene } from "../arena-scene";
import { badgeClear, raidCameraHudBottom } from "../battle-state";
import { $, battleQuality } from "../scene-deps";
import {
  calloutPlace,
  toPage,
  toWorld,
  UltCallout,
  type TopHud,
} from "../ult-callout";

/** A plate not drawn yet: about its height, and how far above the spot it
 * stands (world px), by the fighter's kind of art. */
const PLATE_HEIGHT = 46;
const plateAbove = (character: CharacterId) =>
  fighterPack(character)?.kind === "layered" ? 68 : 90;

/** The score and the line under it, or a raid's bars, as the last layout
 * measured them (hud-layout.ts, raid-ui.ts): nothing is measured here. */
export const topHud = (width: number, css: number): TopHud[] =>
  state?.raid
    ? [{ left: 0, right: width, bottom: raidCameraHudBottom * css }]
    : (badgeClear?.parts ?? []);

/**
 * Show an ultimate's name over its caster's head (ult-callout.ts), in its
 * moves' colour. It follows the caster's plate, which the frame has just
 * placed; while that plate is hidden (stealth, off screen) the name stays
 * where it last was on the court, so it gives nobody away.
 */
export function showUltimateName(
  scene: ArenaScene,
  owner: Fighter,
  name: string,
  color: number,
) {
  if (!scene.aimView) return;
  const callout = new UltCallout($("game").parentElement!, {
    name,
    champion: owner.character,
    color,
    mine: owner.id === myId,
    plain: battleQuality.current() === "low",
    still: reducedMotion,
  });
  const cast = scene.positions.get(owner.id) ?? owner;
  /** The top of the caster's plate, on the court. */
  let over = { x: cast.x, y: cast.y - plateAbove(owner.character) };
  let plateSeen = false;
  scene.callouts.show(owner.id, {
    lifeMs: callout.lifeMs,
    place: () => {
      const view = scene.aimView,
        stage = scene.scale,
        plate = scene.plates.get(owner.id);
      if (!view) return;
      if (plate && plate.w > 0) {
        plateSeen = true;
        over = toWorld(plate.x, plate.bottom - plate.h, view, stage);
      }
      const scale = view.zoomY * stage.zoom,
        at = toPage(over.x, over.y, view, stage);
      const { x, y } = calloutPlace(
        { x: at.x, y: at.y - (plateSeen ? 0 : PLATE_HEIGHT) },
        {
          width: callout.size.width * scale,
          height: callout.size.height * scale,
        },
        stage.width * stage.zoom,
        topHud(stage.width * stage.zoom, stage.zoom),
      );
      callout.place(x, y, scale);
    },
    remove: () => callout.remove(),
  });
}
