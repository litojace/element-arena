/**
 * Both paws round something held before the belly (AnimationPose.hugs, a
 * story comic's). An arm over the body gets a picture of its own that grows
 * out of the shoulder, with no edge where it does: both from the front, where
 * they hang from under the torso; the near one from the side, where the far
 * one only turns, behind the thing.
 */
import type Phaser from "phaser";
import { artOrigins, artWidths, type RigAsset } from "./assets";
import type { Facing } from "./controller";
import { showTexture, sizeByResolution } from "./rig-textures";
import type { TwinOrder } from "./twin-order";

type Picture = Phaser.GameObjects.Image;
type Arm = "armL" | "armR";
const SVG = "data:image/svg+xml;base64,";
const ARMS: readonly Arm[] = ["armL", "armR"];
/** An arm that lies over its body, own look or worn. */
const OVER_BODY =
  /^rig-[a-z]+-(down-arm[LR]|(left|right)-armR)(-raised)?(~[a-z0-9-]+){0,2}$/;

/** The key of an arm's picture over its own body. */
export const huggingKey = (key: string) => `${key}~hugging`;

/** Down from the shoulder, art units: where the arm comes out of the body. */
const GROWS = { from: -1, to: 13 } as const;
/** Radians each arm turns in; how much of its length is seen while it points
 *  at the reader, too. From the side: the near arm, the far one. */
const TURN = { front: 0.92, near: 0.72, far: 0.8 } as const;
const SEEN = 0.86;

/** The arms of `assets` that lie over their body, to grow out of it. */
export const huggingAssets = (assets: readonly RigAsset[]): RigAsset[] =>
  assets
    .filter(({ key }) => OVER_BODY.test(key))
    .map((a) => {
      const key = huggingKey(a.key);
      artWidths.set(key, a.width);
      artOrigins.set(key, [a.originX, a.originY]);
      return { ...a, key, url: SVG + btoa(grown(a)) };
    });
function grown({ url, x, y }: RigAsset) {
  const svg = atob(url.slice(SVG.length)),
    open = svg.indexOf(">", svg.indexOf("<svg")) + 1,
    close = svg.lastIndexOf("</svg>"),
    shoulder = 130 + y * 2,
    [from, to] = [shoulder + GROWS.from, shoulder + GROWS.to],
    area = `x="${50 + x * 2}" y="60" width="100" height="140"`;
  return (
    svg.slice(0, open) +
    `<defs><linearGradient id="grows" gradientUnits="userSpaceOnUse" x1="0" y1="${from}" x2="0" y2="${to}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>` +
    `<mask id="shoulder" maskUnits="userSpaceOnUse" ${area}><rect ${area} fill="url(#grows)"/></mask></defs>` +
    `<g mask="url(#shoulder)">${svg.slice(open, close)}</g>` +
    svg.slice(close)
  );
}

export class HuggingArms {
  private readonly pictures = new Map<Arm, Picture>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly order: TwinOrder,
  ) {}

  /** Lays both arms round what it holds, or gives them back. */
  show(hugs: boolean, dir: Facing, posed: Record<Arm | "body", Picture>) {
    const side = dir === "left" || dir === "right",
      ahead = dir === "right" ? -1 : 1;
    if (hugs && side) posed.armL.rotation = ahead * TURN.far;
    for (const arm of ARMS) {
      const own = posed[arm],
        key = huggingKey(own.texture.key);
      const lies =
        hugs && dir !== "up" && own.visible && this.scene.textures.exists(key);
      if (!lies) {
        const over = this.pictures.get(arm);
        if (over?.visible) {
          over.setVisible(false);
          own.setAlpha(1);
        }
        continue;
      }
      const over = this.picture(arm, key);
      showTexture(over, key, artOrigins.get(key)!, own.flipX);
      this.order.seat(over, side ? own : posed.body);
      // (Its own turns too: what is drawn along with it follows it.)
      own.rotation = side
        ? ahead * TURN.near
        : arm === "armR"
          ? TURN.front
          : -TURN.front;
      over
        .setPosition(own.x, own.y)
        .setScale(own.scaleX, side ? own.scaleY : 0.5 * SEEN)
        .setRotation(own.rotation)
        .setVisible(true);
      own.setAlpha(0);
    }
  }

  private picture(arm: Arm, key: string) {
    let picture = this.pictures.get(arm);
    if (!picture) {
      picture = sizeByResolution(this.scene.add.image(0, 0, key));
      this.pictures.set(arm, picture);
      this.order.add(picture);
    }
    return picture;
  }
}
