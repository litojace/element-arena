import type {
  CharacterId,
  Fighter,
} from "../../../../../packages/shared/src/index";
import { fighterPack } from "../../animation/pack-config";
import { myId, reducedMotion, state } from "../../app/app-state";
import type { ArenaScene } from "../arena-scene";
import { badgeClear, raidCameraHudBottom, touchBoxes } from "../battle-state";
import { calloutBox } from "../callout-cover";
import { $, battleQuality } from "../scene-deps";
import { toPage, toWorld, UltCallout } from "../ult-callout";
import { nameSpot, type Box } from "./spot";

/** The caster's feet reach this far under its spot (world px). */
const FEET_PX = 26;
/** Half of a fighter's body across (world px). */
const BODY_HALF_PX = 28;
/** A plate not drawn yet: about its size, and how far above the spot it
 * stands (world px), by the fighter's kind of art. */
const PLATE = { width: 90, height: 46 };
const plateAbove = (character: CharacterId) =>
  fighterPack(character)?.kind === "layered" ? 68 : 90;

/** The score badge, and in a raid the boss's bars and the line under them. */
function hudBoxes(width: number, css: number): Box[] {
  const boxes: Box[] = [];
  if (badgeClear) boxes.push(...badgeClear.boxes);
  if (state?.raid)
    boxes.push({
      left: width * 0.22,
      right: width * 0.78,
      top: 0,
      bottom: raidCameraHudBottom * css,
    });
  const line = calloutBox();
  if (line) boxes.push(line);
  return boxes;
}

/**
 * Show an ultimate's name by its caster (ult-callout.ts), in its moves'
 * colour, where it covers no score, health bar or name as it is cast
 * (spot.ts). It keeps that place on the court, and nothing waits for it.
 */
export function showUltimateName(
  scene: ArenaScene,
  owner: Fighter,
  name: string,
  color: number,
) {
  const view = scene.aimView,
    stage = scene.scale,
    css = stage.zoom;
  if (!view) return;
  const callout = new UltCallout($("game").parentElement!, {
    name,
    champion: owner.character,
    color,
    mine: owner.id === myId,
    plain: battleQuality.current() === "low",
    still: reducedMotion,
  });
  const plates = [...scene.plates]
    .filter(([, p]) => p.w > 0)
    .map(([id, p]) => ({
      id,
      left: p.x - p.w / 2,
      right: p.x + p.w / 2,
      top: p.bottom - p.h,
      bottom: p.bottom,
    }));
  const pos = scene.positions.get(owner.id) ?? owner,
    feet = toPage(pos.x, pos.y + FEET_PX, view, stage).y,
    foot = toPage(pos.x, pos.y - plateAbove(owner.character), view, stage);
  const bodyOf = (at: { x: number; y: number }, top: number): Box => {
    const from = toPage(at.x - BODY_HALF_PX, at.y, view, stage),
      to = toPage(at.x + BODY_HALF_PX, at.y + FEET_PX, view, stage);
    return { left: from.x, right: to.x, top, bottom: to.y };
  };
  const plate = plates.find((p) => p.id === owner.id) ?? {
      left: foot.x - PLATE.width / 2,
      right: foot.x + PLATE.width / 2,
      top: foot.y - PLATE.height,
      bottom: foot.y,
    },
    others = plates.filter((p) => p.id !== owner.id);
  const spot = nameSpot({
    plate,
    feet,
    width: callout.size.width * view.zoomY * css,
    height: callout.size.height * view.zoomY * css,
    view: { width: stage.width * css, height: stage.height * css },
    hud: hudBoxes(stage.width * css, css),
    controls: touchBoxes,
    plates: others,
    names: scene.callouts.boxes(owner.id),
    body: bodyOf(pos, plate.bottom),
    bodies: others.flatMap((p) => {
      const at = scene.positions.get(p.id);
      return at ? [bodyOf(at, p.bottom)] : [];
    }),
  });
  const at = toWorld(spot.x, spot.y, view, stage);
  scene.callouts.show(owner.id, {
    lifeMs: callout.lifeMs,
    element: callout.element,
    box: () => callout.box,
    place: () => {
      if (scene.aimView)
        callout.place(
          at.x,
          at.y,
          scene.aimView,
          scene.scale,
          hudBoxes(scene.scale.width * scene.scale.zoom, scene.scale.zoom),
        );
    },
    remove: () => callout.remove(),
  });
}
