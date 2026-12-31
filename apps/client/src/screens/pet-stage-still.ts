/**
 * A Mythical pet on its stage where nothing moves (Reduce motion, Low
 * graphics): one picture with its aura and head sprites round it, held still
 * (pets/mythic-still.ts), drawn once and again only when its size changes.
 * It takes the place of the svg's figure as the moving rig does
 * (pet-stage-rig.ts). Any other pet needs none: the svg shows all it has.
 */
import {
  PET_SKIN_BY_ID,
  PETS,
  type PetSkin,
} from "../../../../packages/shared/src/pets";
import { petStandX } from "../pets/pet-art";
import { petShade } from "../pets/pet-gait";
import { PET_FX_FRAME, petFrameVars } from "../pets/pet-frame";
import type { MythicSprite } from "../pets/mythic-fx";
import { standAt } from "../pets/mythic-fx-canvas";
import { drawStillPet } from "../pets/mythic-still";
import { paintPet, petPaintRes } from "../pets/pet-paint";
import {
  drawStageShadow,
  RIG_CANVAS_CLASS,
  RIGGED_CLASS,
  type StageEnv,
} from "./pet-stage-rig";

/** How high a flier floats over its floor, as the svg's does (pets.css). */
const FLOAT = 11;

export function createPetStageStill(env: StageEnv) {
  let svg: SVGSVGElement | null = null;
  let skin: PetSkin | null = null;
  let canvas: HTMLCanvasElement | null = null;
  const sprites: MythicSprite[] = [];
  const sizer = new ResizeObserver(() => void paint());

  function teardown() {
    sizer.disconnect();
    canvas?.remove();
    svg?.classList.remove(RIGGED_CLASS);
    svg = skin = canvas = null;
  }
  /** Paints it as finely as the stage shows it, then draws it. */
  async function paint() {
    const mine = canvas,
      pet = skin;
    if (!mine || !pet) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const px = Math.max(1, Math.round(mine.clientWidth * dpr));
    const k = px / PET_FX_FRAME.size;
    const picture = await paintPet(pet, "front", petPaintRes(k));
    if (!picture || canvas !== mine) return;
    mine.width = mine.height = px;
    const g = mine.getContext("2d");
    if (!g) return;
    g.setTransform(k, 0, 0, k, -PET_FX_FRAME.x * k, -PET_FX_FRAME.y * k);
    const lift = PETS[pet.species].flies ? FLOAT : 0;
    drawStageShadow(g, pet, "front", petShade(lift));
    const standX = petStandX(pet, "front");
    const ground = standAt(g, 1, standX);
    // Where it stands, not its box's middle, on the ring.
    g.translate(-standX, -lift);
    drawStillPet(g, pet, picture, "front", sprites, { ground, lift });
    svg?.classList.add(RIGGED_CLASS);
  }
  return {
    /** After each render, and when motion or graphics change. */
    sync() {
      const next = env.still() ? env.pet() : null;
      const id = next?.getAttribute("data-pet-skin");
      const pet = id ? PET_SKIN_BY_ID[id] : undefined;
      if (next === svg && pet === (skin ?? undefined)) return;
      teardown();
      const host = next?.parentElement;
      if (!next || !host || !pet?.mythic) return;
      svg = next;
      skin = pet;
      canvas = document.createElement("canvas");
      canvas.className = RIG_CANVAS_CLASS;
      petFrameVars(canvas);
      canvas.setAttribute("aria-hidden", "true");
      host.append(canvas);
      // (Told its first size at once: painted then.)
      sizer.observe(canvas);
    },
    stop: teardown,
  };
}
