import type Phaser from "phaser";
import { addCanvasTexture } from "../canvas-texture";
import { redesignOf } from "../champion-redesign/registry";
import { moveColor } from "../skins/skin-art";
import type { FighterLook } from "./fighter-loading";
import {
  castLightShade,
  type CastLight,
  type CastLightKind,
} from "../champion-redesign/cast-light";
import { RIG_TIER } from "./rig-depth";

/** The picture's side: a light is 20 to 70 world pixels wide, and soft. */
const SIZE = 64;
/** Color stops from the middle to the edge. */
const STOPS = 24;
/** The layer each light lies on, from the one furthest back. */
const TIERS: Record<CastLightKind, number> = {
  round: RIG_TIER.under,
  behind: RIG_TIER.under,
  over: RIG_TIER.front,
};
const KINDS = Object.keys(TIERS) as CastLightKind[];

export const castLightKey = (color: number, kind: CastLightKind) =>
  `cast-light-${kind}-${color.toString(16)}`;

function paint(
  textures: Phaser.Textures.TextureManager,
  color: number,
  kind: CastLightKind,
) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d")!,
    c = SIZE / 2,
    fade = ctx.createRadialGradient(c, c, 0, c, c, c);
  for (let i = 0; i <= STOPS; i++) {
    const { rgb, alpha } = castLightShade(color, kind, i / STOPS);
    fade.addColorStop(
      i / STOPS,
      `rgba(${rgb.map(Math.round).join()},${alpha.toFixed(4)})`,
    );
  }
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, SIZE, SIZE);
  addCanvasTexture(textures, castLightKey(color, kind), canvas);
}

/** Paints a color's pictures, unless they are there. */
function prepare(textures: Phaser.Textures.TextureManager, color: number) {
  for (const kind of KINDS)
    if (!textures.exists(castLightKey(color, kind)))
      paint(textures, color, kind);
}

/**
 * The lights of all these looks, ahead of the fight: a climb's Echoes step in
 * mid-fight, and their rigs with them.
 */
export function addCastLights(
  textures: Phaser.Textures.TextureManager,
  looks: Iterable<FighterLook>,
) {
  for (const { character, look } of looks)
    if (redesignOf(character)) prepare(textures, moveColor(character, look));
}

/**
 * The lights at a redesigned champion's hand as it casts, each one picture
 * painted before the fight. Laid down disc by disc in every frame, an
 * ultimate's covered nearly twice the pixels of the champion, and a squad
 * casting took half as long again to draw as version 1's (25 Dec 2026).
 */
export class CastLightImages {
  private readonly images = new Map<CastLightKind, Phaser.GameObjects.Image>();
  private visible = true;

  /** Make it after the layer behind the body, and before the one in front. */
  constructor(
    private readonly scene: Phaser.Scene,
    color: number,
  ) {
    this.prepare(color);
    for (const kind of KINDS)
      this.images.set(
        kind,
        scene.add.image(0, 0, castLightKey(color, kind)).setVisible(false),
      );
  }

  /** Paints a color's pictures, once: a costume can have its own. */
  prepare(color: number) {
    prepare(this.scene.textures, color);
  }

  /** Start a frame: no light until `place` puts one there. */
  clear() {
    for (const image of this.images.values()) image.setVisible(false);
  }

  place(x: number, y: number, color: number, lights: readonly CastLight[]) {
    if (!this.visible) return;
    this.prepare(color);
    for (const { kind, reach, lit } of lights)
      this.images
        .get(kind)!
        .setTexture(castLightKey(color, kind))
        .setPosition(x, y)
        .setScale((reach * 2) / SIZE)
        .setAlpha(lit)
        .setVisible(true);
  }

  setDepth(depth: number) {
    for (const [kind, image] of this.images)
      image.setDepth(depth + TIERS[kind]);
  }

  setVisible(visible: boolean) {
    this.visible = visible;
    if (!visible) this.clear();
  }

  destroy() {
    for (const image of this.images.values()) image.destroy();
  }
}
