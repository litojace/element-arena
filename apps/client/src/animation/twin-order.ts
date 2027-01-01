import type Phaser from "phaser";

type Picture = Phaser.GameObjects.Image;

/** Puts `picture` right over `part`, both of them in `body`. */
export function moveRightOver(
  body: Phaser.GameObjects.Container,
  picture: Picture,
  part: Picture,
) {
  const at = body.list.indexOf(part);
  // Taking it out from under its part brings the part one lower.
  body.moveTo(picture, body.list.indexOf(picture) < at ? at : at + 1);
}

/**
 * Where a rig's twins lie among its parts. A twin (a light on a costume's
 * glowing pieces, a part in one color) is drawn right over its part and
 * under every part drawn over that one: a necklace's light never shines
 * over the face.
 *
 * Phaser's own `moveAbove` can't hold this: it leaves an object that is
 * already higher where it is, and a twin joins the rig on top of the whole
 * body. A twin moves only when it is out of place, so a frame where nothing
 * turned moves nothing.
 */
export class TwinOrder {
  private readonly twins = new Set<Phaser.GameObjects.GameObject>();

  constructor(private readonly body: Phaser.GameObjects.Container) {}

  /** A new twin joins the body. */
  add(twin: Picture) {
    this.twins.add(twin);
    this.body.add(twin);
  }

  /** Puts a twin right over its part, unless only twins lie between them. */
  seat(twin: Picture, part: Picture) {
    const { list } = this.body;
    const at = list.indexOf(part);
    for (let i = at + 1; this.twins.has(list[i]); i++)
      if (list[i] === twin) return;
    moveRightOver(this.body, twin, part);
  }

  /** Puts a twin right under a part, unless only twins lie between them. */
  seatUnder(twin: Picture, part: Picture) {
    const { list } = this.body;
    const at = list.indexOf(part);
    for (let i = at - 1; this.twins.has(list[i]); i--)
      if (list[i] === twin) return;
    this.body.moveTo(twin, list.indexOf(twin) < at ? at - 1 : at);
  }
}
