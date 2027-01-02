/**
 * A tail that is a magnet at work glows (AnimationPose.tailCharge, a story
 * comic's Coilemur): a soft light in its champion's own glow color lies round
 * the tail's outline and a little over it, and goes wherever the tail does.
 */
import type Phaser from "phaser";
import { addCanvasTexture } from "../canvas-texture";
import { artOrigins, artWidths } from "./assets";
import {
  pivotOf,
  sizeByResolution,
  textureResolution,
  turnAbout,
} from "./rig-textures";
import type { TwinOrder } from "./twin-order";

type Picture = Phaser.GameObjects.Image;
/** How far the light reaches past the tail, art units. */
const REACH = 34;
/** Each light that is laid round it: how wide it blurs (art units), and how
 *  often, for its strength. */
const LIGHTS = [
  { wide: 32, times: 1 },
  { wide: 12, times: 1 },
] as const;
/** How much of the light lies over the tail itself. */
const OVER = 0.3;

export class TailCharge {
  /** Under the tail and over it. */
  private pictures?: { halo: Picture; sheen: Picture };

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly order: TwinOrder,
  ) {}

  /** Lays the light, `strength` (0–1) of it, round `tail` as it is posed now. */
  show(tail: Picture, color: string, strength = 0) {
    if (strength <= 0 || !tail.visible) {
      this.pictures?.halo.setVisible(false);
      this.pictures?.sheen.setVisible(false);
      return;
    }
    const key = this.paint(tail, color);
    this.pictures ??= { halo: this.picture(key), sheen: this.picture(key) };
    const { halo, sheen } = this.pictures;
    this.order.seatUnder(halo, tail);
    this.order.seat(sheen, tail);
    for (const light of [halo, sheen]) {
      if (light.texture.key !== key) light.setTexture(key);
      turnAbout(light, artOrigins.get(key)!, tail.flipX);
      light
        .setPosition(tail.x, tail.y)
        .setScale(tail.scaleX, tail.scaleY)
        .setRotation(tail.rotation)
        .setVisible(true);
    }
    halo.setAlpha(tail.alpha * strength);
    sheen.setAlpha(tail.alpha * strength * OVER);
  }

  private picture(key: string) {
    const picture = sizeByResolution(
      this.scene.add.image(0, 0, key),
    ).setBlendMode("ADD");
    this.order.add(picture);
    return picture;
  }

  /** The tail's shape as light alone, painted once for each tail it shows. */
  private paint(tail: Picture, color: string) {
    const key = `${tail.texture.key}-charge`;
    if (this.scene.textures.exists(key)) return key;
    const { width, height, source } = tail.frame,
      dense = textureResolution(tail.texture.key, source.width),
      past = Math.ceil(REACH * dense),
      canvas = document.createElement("canvas");
    canvas.width = width + 2 * past;
    canvas.height = height + 2 * past;
    const g = canvas.getContext("2d");
    if (!g) throw new Error(`tail-charge: no 2D context for ${key}`);
    // Only its shadow falls in the picture; the tail itself is off its side.
    const aside = canvas.width + 4 * past;
    g.shadowColor = color;
    g.shadowOffsetX = aside;
    for (const { wide, times } of LIGHTS) {
      g.shadowBlur = wide * dense;
      for (let i = 0; i < times; i++)
        g.drawImage(source.image as HTMLCanvasElement, past - aside, past);
    }
    const [x, y] = pivotOf(tail),
      across = width / dense,
      down = height / dense;
    artWidths.set(key, canvas.width / dense);
    artOrigins.set(key, [
      (x * across + REACH) / (across + 2 * REACH),
      (y * down + REACH) / (down + 2 * REACH),
    ]);
    addCanvasTexture(this.scene.textures, key, canvas);
    return key;
  }
}
