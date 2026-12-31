/**
 * The legs a rig shows once its champion sits (seated-leg-art.ts draws them,
 * SEATED places them): pictures of their own over or under the body, since a
 * leg one sits on is seen from another side than one that is stood on. They
 * take over from the standing legs on the way down and give back on the way
 * up. Only a scene whose champions sit has their textures (seat-cloth.ts);
 * without them a rig turns the legs it has.
 */
import type { CharacterId } from "@arena/shared";
import type Phaser from "phaser";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { artOrigins, wornLayers } from "./assets";
import { floatOf } from "./champion-sits";
import type { Facing } from "./controller";
import type { Leg } from "./seated-leg-art";
import { showTexture, sizeByResolution } from "./rig-textures";
import { seatedKey } from "./seat-cloth";
import type { TwinOrder } from "./twin-order";

type Picture = Phaser.GameObjects.Image;
const FEET = WORLD_ART.fighterFeet;
type View = "front" | "side" | "back" | "dressed";
interface Place {
  /** From the body's middle, rig units: ahead (or out to its own side), and
   *  up from the ground the champion sits on. */
  x: number;
  up: number;
  /** Radians: the toes lean out. */
  turn?: number;
  /** Over the body, or under it with the standing legs. */
  over?: boolean;
  /** The far one is in a little shade. */
  shade?: number;
}
/** Where the ground is that a champion's feet stand on, rig units. */
export const SEAT_GROUND = 22.9;
const PLACES: Record<View, Record<Leg, Place>> = {
  side: {
    legL: { x: 5, up: 5.2, shade: 0xe4dcd8 },
    legR: { x: 0.5, up: 4.5, over: true },
  },
  // Under the hem of what it wears round its hips.
  dressed: {
    legL: { x: 10, up: 5.2, shade: 0xe4dcd8 },
    legR: { x: 6.5, up: 4.5 },
  },
  front: {
    legL: { x: 11.2, up: 5.2, turn: -0.3, over: true },
    legR: { x: 11.2, up: 5.2, turn: 0.3, over: true },
  },
  back: {
    legL: { x: 13, up: 5, turn: -0.3 },
    legR: { x: 13, up: 5, turn: 0.3 },
  },
};
/** Folded under one who meditates: both knees out, the shins crossed. */
const FOLDED: Record<View, Record<Leg, Place>> = {
  side: {
    legL: { x: 5.5, up: 4.9, shade: 0xe4dcd8 },
    legR: { x: 0.5, up: 4.2, over: true },
  },
  dressed: {
    legL: { x: 7, up: 4.9, shade: 0xe4dcd8 },
    legR: { x: 2.5, up: 4.2 },
  },
  front: {
    legL: { x: 6.5, up: 3.4, turn: 0.06, over: true },
    legR: { x: 6.5, up: 3.4, turn: -0.06, over: true },
  },
  back: {
    legL: { x: 7.5, up: 4 },
    legR: { x: 7.5, up: 4 },
  },
};
const VIEW: Record<Facing, View> = {
  down: "front",
  up: "back",
  left: "side",
  right: "side",
};
/** Of the way down: the seated legs come in, are solid, and are full size.
 *  Only then do the standing ones go, so no leg is ever see-through. */
const COMES = { from: 0.4, solid: 0.55, grown: 0.85 } as const;
const between = (x: number, from: number, to: number) =>
  Math.max(0, Math.min(1, (x - from) / (to - from)));
const LEGS: readonly Leg[] = ["legL", "legR"];

export class SeatedLegs {
  private readonly pictures = new Map<Leg, Picture>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly order: TwinOrder,
    private readonly champion: CharacterId,
  ) {}

  /** Whether any was laid the last time. */
  get shown() {
    return [...this.pictures.values()].some((p) => p.visible);
  }

  /** Whether this look has legs to sit on, the way its legs are drawn now. */
  has(legs: readonly Picture[]) {
    return legs.some((leg) =>
      this.scene.textures.exists(seatedKey(leg.texture.key)),
    );
  }

  /**
   * Lays them, `depth` (0–1) of the way down, over the legs just posed. The
   * body's settling (`body`) is not theirs: they keep their size, on the
   * ground.
   */
  show(
    dir: Facing,
    depth: number,
    standing: Record<Leg | "body", Picture>,
    body: { sx: number; sy: number; lowered: number },
  ) {
    const float = floatOf(this.champion),
      places = float ? FOLDED : PLACES;
    const onGround = (up: number) =>
      (SEAT_GROUND - float - up - body.lowered - FEET * (1 - body.sy)) /
      body.sy;
    const came = between(depth, COMES.from, COMES.solid),
      grown = between(depth, COMES.from, COMES.grown),
      stands = 1 - between(depth, COMES.solid, COMES.grown);
    const view =
      VIEW[dir] === "side" && wornLayers.has(standing.body.texture.key)
        ? "dressed"
        : VIEW[dir];
    for (const leg of LEGS) {
      const from = standing[leg],
        key = seatedKey(from.texture.key),
        drawn = came > 0 && from.visible && this.scene.textures.exists(key);
      if (!drawn) {
        this.pictures.get(leg)?.setVisible(false);
        from.setAlpha(1);
        continue;
      }
      const seated = this.picture(leg, key),
        place = places[view][leg],
        [originX, originY] = artOrigins.get(key)!,
        out =
          VIEW[dir] === "side"
            ? dir === "right"
              ? 1
              : -1
            : leg === "legL"
              ? -1
              : 1;
      this.order.seat(seated, place.over ? standing.body : from);
      const turnsAt = from.flipX ? 1 - originX : originX;
      showTexture(seated, key, [turnsAt, originY], from.flipX);
      seated
        .setPosition(place.x * out, onGround(place.up))
        .setScale((0.5 * (0.6 + 0.4 * grown)) / body.sx, 0.5 / body.sy)
        .setRotation(place.turn ?? 0)
        .setTint(place.shade ?? 0xffffff)
        .setAlpha(came)
        .setVisible(true);
      from.setAlpha(stands);
    }
  }

  private picture(leg: Leg, key: string) {
    let picture = this.pictures.get(leg);
    if (!picture) {
      picture = sizeByResolution(this.scene.add.image(0, 0, key));
      this.pictures.set(leg, picture);
      this.order.add(picture);
    }
    return picture;
  }
}
