import type Phaser from "phaser";
import { addCanvasTexture } from "../canvas-texture";
import { SHADOW_ALPHA, fighterShadow, shadowShade } from "./fighter-shadow";

const TEXTURE = "fighter-shadow";
/** The picture's side: a shadow is 40 to 100 screen pixels wide. */
const SIZE = 128;
/** Color stops along the fade: more than an 8-bit picture can show. */
const STOPS = 24;
const COLOR = "8,31,25";
/** Made with the scene; a fight with more fighters adds what it needs. */
const READY = 8;

function paint(scene: Phaser.Scene) {
  if (scene.textures.exists(TEXTURE)) return;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d")!,
    c = SIZE / 2,
    fade = ctx.createRadialGradient(c, c, 0, c, c, c);
  for (let i = 0; i <= STOPS; i++)
    fade.addColorStop(
      i / STOPS,
      `rgba(${COLOR},${shadowShade(i / STOPS).toFixed(4)})`,
    );
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, SIZE, SIZE);
  addCanvasTexture(scene.textures, TEXTURE, canvas);
}

/**
 * The shadows under a fight's fighters: one soft picture, painted before the
 * match, placed once per fighter. Make it before the graphics the rings are
 * drawn on, so that every ring and warning lies over them.
 */
export class FighterShadows {
  private readonly pool: Phaser.GameObjects.Image[] = [];
  private used = 0;

  constructor(private readonly scene: Phaser.Scene) {
    paint(scene);
    for (let i = 0; i < READY; i++) this.add();
  }

  private add() {
    const image = this.scene.add.image(0, 0, TEXTURE).setVisible(false);
    this.pool.push(image);
    return image;
  }

  /** Start a frame: nobody has a shadow until `place` gives them one. */
  clear() {
    for (let i = 0; i < this.used; i++) this.pool[i].setVisible(false);
    this.used = 0;
  }

  /** `wide` and `jump` as for `fighterShadow`; `shown` is the fighter's own alpha. */
  place(x: number, feetY: number, wide: number, jump: number, shown: number) {
    const { w, h } = fighterShadow(wide, jump);
    (this.pool[this.used++] ?? this.addLate())
      .setPosition(x, feetY)
      .setScale(w / SIZE, h / SIZE)
      .setAlpha(SHADOW_ALPHA * shown)
      .setVisible(true);
  }

  /** One more than were ready, under the others. */
  private addLate() {
    const image = this.add();
    this.scene.children.moveBelow(image, this.pool[0]);
    return image;
  }
}
