import type Phaser from "phaser";
import type { HuggedArt } from "./assets";
import { huggedPose, type DrawnArm } from "./hugged-pose";
import { showTexture, sizeByResolution } from "./rig-textures";
import type { TwinOrder } from "./twin-order";

type Picture = Phaser.GameObjects.Image;
/** A rig image's size at rest, and a rig pixel in art units. */
const HALF = 0.5;

/**
 * The picture of what a rig's champion hugs, where that has an up: it goes
 * with the paw and stays upright (hugged-pose.ts), and takes the arm's fades
 * and colors. Made at the first look that has such a thing.
 */
export class HuggedThing {
  private image?: Picture;
  /** The soft light it lies on, which stays behind the arm. */
  private light?: Picture;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly twins: TwinOrder,
  ) {}

  /** Its own, once made, for what is laid over a rig's pictures. */
  readonly pictures: Picture[] = [];

  /** Once its arm is posed, turned `turn` by the pose itself. `leans`: how far
   *  the body carries the arm round. */
  show(
    art: HuggedArt | undefined,
    arm: Picture,
    { raised, turn }: Pick<DrawnArm, "raised" | "turn">,
    leans: number,
  ) {
    if (!art || !this.scene.textures.exists(art.key)) return this.hide();
    const image = (this.image ??= this.made(art.key)),
      light = art.light ? (this.light ??= this.made(art.light)) : undefined;
    if (!light) this.light?.setVisible(false);
    const at = huggedPose(
      art.grip,
      {
        rotation: arm.rotation,
        scaleX: arm.scaleX / HALF,
        scaleY: arm.scaleY / HALF,
        raised,
        turn,
      },
      leans,
    );
    if (at.over) this.twins.seat(image, arm);
    else this.twins.seatUnder(image, arm);
    if (light) this.twins.seatUnder(light, at.over ? arm : image);
    for (const [picture, key] of [
      [image, art.key],
      [light, art.light],
    ] as const) {
      if (!picture || !key) continue;
      if (picture.texture.key !== key || picture.flipX !== art.flipX)
        showTexture(picture, key, art.origin, art.flipX);
      picture
        .setPosition(arm.x + at.x * HALF, arm.y + at.y * HALF)
        .setRotation(at.rotation)
        .setScale(HALF)
        .setTint(arm.tintTopLeft)
        .setAlpha(arm.alpha)
        .setVisible(arm.visible);
    }
  }

  hide() {
    for (const picture of this.pictures) picture.setVisible(false);
  }

  private made(key: string) {
    const image = sizeByResolution(this.scene.add.image(0, 0, key));
    this.twins.add(image);
    this.pictures.push(image);
    return image;
  }
}
