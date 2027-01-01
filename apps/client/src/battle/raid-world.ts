/**
 * The painted world round a raid court (world-art/, or a story court's own),
 * as the battle scene shows it. Only one is kept, like the floor: the last
 * arena's goes. It is one canvas, shown as four bands round the court
 * (above, below, left, right) and never under it: the court's own floor
 * covers the middle, so drawing the world there too would paint most of the
 * screen twice every frame (+11–15% frame time on every raid, measured at
 * Low on 844×390). The camera's background takes the painting's edge
 * colour, so a view even wider than the painting (a tall portrait screen)
 * carries on in the same tone.
 */
import type Phaser from "phaser";
import { RULES } from "@arena/shared";
import type { WorldJob } from "../court-paint/jobs";
import { kit } from "../phaser-runtime";
import { ARENA_BACKGROUND } from "./scene-draw";

export class RaidWorld {
  readonly bands: Phaser.GameObjects.Image[] = [];
  private key = "";

  constructor(private scene: Phaser.Scene) {}

  /** Whether this world is the one on show. */
  shows(world: WorldJob) {
    return kit.paintJobKey(world) === this.key;
  }

  /** Show it (undefined: none). It is painted by then (court-paint/). */
  show(world: WorldJob | undefined) {
    const { textures, cameras, add } = this.scene;
    const key = world ? kit.paintJobKey(world) : "";
    if (key === this.key) {
      for (const band of this.bands) band.setVisible(!!key);
      return;
    }
    const old = this.key;
    this.key = key;
    for (const band of this.bands)
      band.setTexture("__DEFAULT").setVisible(false);
    if (old && textures.exists(old)) {
      const source = textures.get(old).getSourceImage();
      textures.remove(old);
      kit.releasePicture(source);
    }
    if (!world) {
      cameras.main.setBackgroundColor(ARENA_BACKGROUND);
      return;
    }
    const s = kit.paintJobDensity(world);
    const texture = textures.get(key);
    // The four bands, in world px: everything it covers but the court.
    const { width: W, height: H } = RULES;
    const round = kit.worldRect(world);
    const right = round.x + round.w,
      bottom = round.y + round.h;
    const bands: [string, number, number, number, number][] = [
      ["top", round.x, round.y, round.w, -round.y],
      ["bottom", round.x, H, round.w, bottom - H],
      ["left", round.x, 0, -round.x, H],
      ["right", W, 0, right - W, H],
    ];
    bands.forEach(([name, x, y, w, h], i) => {
      texture?.add(
        name,
        0,
        Math.round((x - round.x) * s),
        Math.round((y - round.y) * s),
        Math.round(w * s),
        Math.round(h * s),
      );
      this.bands[i] ??= add.image(0, 0, key, name).setOrigin(0).setDepth(-12);
      this.bands[i]
        .setTexture(key, name)
        .setPosition(x, y)
        .setDisplaySize(w, h)
        .setName(`raid-world-${name}`)
        .setVisible(true);
    });
    cameras.main.setBackgroundColor(kit.worldEdge(world));
  }
}
