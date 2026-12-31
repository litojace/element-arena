/**
 * The small dark shade right under each foot of a villager on four legs. Its
 * soft shadow on the ground (figure-shade.ts) is as wide as its shell: with
 * only that, the feet stood on bare ground, and the whole of it looked a
 * little up in the air (25 Dec). A foot that leaves the ground, in a hop, a
 * step or a wave, leaves its shade behind and it fades.
 */
import type Phaser from "phaser";
import { addCanvasTexture } from "../../../canvas-texture";
import type { PetPart } from "../../../pets/pet-paint";
import type { Mat } from "../../../pets/pet-rig";

const LEGS: readonly PetPart["layer"][] = ["footL", "footR", "legBL", "legBR"];
/** How dark it is under a foot at rest. */
const DARK = 0.42;
/** As wide as the foot: past it each side by its soft edge only. */
const PAST_FOOT = 1.35;
/** How flat: a thin line of dark, the sole over its middle. */
const FLAT = 0.24;
/** A foot this high up (art units) has none, nor a figure this high over the
 *  ground on its way (percent of the panel). */
const GONE_BY = 4,
  ALOFT_GONE_BY = 1.5;

/** A foot's shade: its middle and width (art units), and how dark it is. */
export interface FootShade {
  x: number;
  y: number;
  wide: number;
  dark: number;
}

/** The legs among a view's parts, if it goes on four: else none. */
export const fourLegs = <P extends PetPart>(parts: readonly P[]): P[] => {
  const legs = parts.filter((part) => LEGS.includes(part.layer));
  return legs.length === LEGS.length ? legs : [];
};

/**
 * The shade under the foot of `leg`, drawn by `now`; the art's ground is
 * `ground` down from the figure's anchor. `aloft`: how high the figure is on
 * its way over the ground.
 */
export function footShade(
  leg: Pick<PetPart, "x" | "y" | "w" | "h">,
  now: Mat,
  ground: number,
  aloft: number,
): FootShade {
  const x = leg.x + leg.w / 2,
    sole = leg.y + leg.h;
  const y = sole - ground;
  const up = Math.max(0, y - (now[1] * x + now[3] * sole + now[5]));
  const near =
    Math.max(0, 1 - up / GONE_BY) * Math.max(0, 1 - aloft / ALOFT_GONE_BY);
  return {
    x: now[0] * x + now[2] * sole + now[4],
    y,
    wide: leg.w * PAST_FOOT,
    dark: DARK * near,
  };
}

const KEY = "comic-foot-shade";
/** Px across: it is soft, so few do. */
const SIZE = 96;

/** Its picture, made once a scene: dark in the middle, nothing at the edge. */
export function footShadeImage(scene: Phaser.Scene): Phaser.GameObjects.Image {
  if (!scene.textures.exists(KEY)) {
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = Math.round(SIZE * FLAT);
    const g = canvas.getContext("2d");
    if (!g) throw new Error("foot-shades: no 2D context for the shade");
    g.scale(1, FLAT);
    const half = SIZE / 2;
    const soft = g.createRadialGradient(half, half, 0, half, half, half);
    soft.addColorStop(0, "rgb(24, 14, 20)");
    soft.addColorStop(0.6, "rgba(24, 14, 20, 0.85)");
    soft.addColorStop(1, "rgba(24, 14, 20, 0)");
    g.fillStyle = soft;
    g.fillRect(0, 0, SIZE, SIZE);
    addCanvasTexture(scene.textures, KEY, canvas);
  }
  return scene.add.image(0, 0, KEY);
}

/** Lay `image` where `shade` is, in a container of art units. */
export const layFootShade = (
  image: Phaser.GameObjects.Image,
  { x, y, wide, dark }: FootShade,
) =>
  image
    .setVisible(dark > 0)
    .setPosition(x, y)
    .setScale(wide / SIZE)
    .setAlpha(dark);
