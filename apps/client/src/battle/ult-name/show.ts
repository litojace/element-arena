import type {
  CharacterId,
  Fighter,
} from "../../../../../packages/shared/src/index";
import { fighterPack } from "../../animation/pack-config";
import { myId, reducedMotion, state } from "../../app/app-state";
import type { ArenaScene } from "../arena-scene";
import { badgeClear, raidCameraHudBottom } from "../battle-state";
import { calloutBox } from "../callout-cover";
import { $, battleQuality } from "../scene-deps";
import { toPage, toWorld, UltCallout } from "../ult-callout";
import { nameSpot, type Box } from "./spot";

/** A plate not drawn yet: about its height, and how far above the spot it
 * stands (world px), by the fighter's kind of art. */
const PLATE_HEIGHT = 46;
const plateAbove = (character: CharacterId) =>
  fighterPack(character)?.kind === "layered" ? 68 : 90;
/** A name moves to a new line in about three times this (ms). */
const LINE_EASE_MS = 60;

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
  const mine = owner.id === myId;
  const callout = new UltCallout($("game").parentElement!, {
    name,
    champion: owner.character,
    color,
    mine,
    plain: battleQuality.current() === "low",
    still: reducedMotion,
  });
  const cast = scene.positions.get(owner.id) ?? owner;
  /** The top of the caster's plate, on the court. */
  let over = { x: cast.x, y: cast.y - plateAbove(owner.character) };
  let plateSeen = false;
  let lift: number | null = null;
  let placedAt = 0;
  scene.callouts.show(owner.id, {
    mine,
    lifeMs: callout.lifeMs,
    element: callout.element,
    box: () => callout.box,
    place: (names, now) => {
      const view = scene.aimView,
        stage = scene.scale,
        plate = scene.plates.get(owner.id);
      if (!view) return;
      if (plate && plate.w > 0) {
        plateSeen = true;
        over = toWorld(plate.x, plate.bottom - plate.h, view, stage);
      }
      const css = stage.zoom,
        scale = view.zoomY * css,
        at = toPage(over.x, over.y, view, stage);
      const spot = nameSpot({
        anchor: { x: at.x, top: at.y - (plateSeen ? 0 : PLATE_HEIGHT) },
        width: callout.size.width * scale,
        height: callout.size.height * scale,
        viewWidth: stage.width * css,
        hud: hudBoxes(stage.width * css, css),
        names,
        lift,
        ease: 1 - Math.exp((placedAt - now) / LINE_EASE_MS),
      });
      lift = spot.lift;
      placedAt = now;
      callout.place(spot.x, spot.y, scale * spot.shrink);
    },
    remove: () => callout.remove(),
  });
}
