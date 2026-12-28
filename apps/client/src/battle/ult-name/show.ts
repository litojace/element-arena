import type {
  CharacterId,
  Fighter,
} from "../../../../../packages/shared/src/index";
import { fighterPack } from "../../animation/pack-config";
import { myId, reducedMotion, state } from "../../app/app-state";
import type { ArenaScene } from "../arena-scene";
import type { CameraView } from "../../follow-camera";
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

/** The top of the caster's plate, on the court, as the last frame drew it.
 * A plate that is hidden (stealth, off screen) or not drawn yet: about where
 * it would be. */
function overHead(scene: ArenaScene, view: CameraView, caster: Fighter) {
  const stage = scene.scale,
    plate = scene.plates.get(caster.id);
  if (plate && plate.w > 0)
    return toWorld(plate.x, plate.bottom - plate.h, view, stage);
  const cast = scene.positions.get(caster.id) ?? caster,
    foot = toPage(cast.x, cast.y - plateAbove(caster.character), view, stage);
  return toWorld(foot.x, foot.y - PLATE_HEIGHT, view, stage);
}

/**
 * Show an ultimate's name over its caster's head (ult-callout.ts), in its
 * moves' colour. Its spot on the court is taken once, at the cast, and it
 * stays there however the caster moves on (owner, 27 Dec): the camera moves
 * past it, and a caster who slips into stealth is not given away.
 */
export function showUltimateName(
  scene: ArenaScene,
  owner: Fighter,
  name: string,
  color: number,
) {
  if (!scene.aimView) return;
  const spot = overHead(scene, scene.aimView, owner);
  const callout = new UltCallout($("game").parentElement!, {
    name,
    champion: owner.character,
    color,
    mine: owner.id === myId,
    plain: battleQuality.current() === "low",
    still: reducedMotion,
  });
  scene.callouts.show(owner.id, {
    lifeMs: callout.lifeMs,
    place: () => {
      const view = scene.aimView,
        stage = scene.scale;
      if (!view) return;
      const scale = view.zoomY * stage.zoom;
      const { x, y } = calloutPlace(
        toPage(spot.x, spot.y, view, stage),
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
