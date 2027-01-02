/**
 * The painted world round a raid court (world-art/, or a story court's own),
 * as the battle scene shows it. Only one is kept, like the floor: the last
 * arena's goes. It is one canvas, shown as four bands round the court
 * (above, below, left, right) and never under it: the court's own floor
 * covers the middle, so drawing the world there too would paint most of the
 * screen twice every frame (+11–15% frame time on every raid, measured at
 * Low on 844×390). The camera's background takes the painting's edge
 * colour, so a view even wider than the painting (a tall portrait screen)
 * carries on in the same tone. An arena with crisp strips beside its floor
 * (courts/raid-crisp.ts) shows them from the same canvas, over the bands.
 */
import type Phaser from "phaser";
import { RULES, type Rect } from "@arena/shared";
import type { WorldJob } from "../court-paint/jobs";
import { kit } from "../phaser-runtime";
import { ARENA_BACKGROUND } from "./scene-draw";

export class RaidWorld {
  /** What shows the world: the four bands, then an arena's crisp strips. */
  readonly bands: Phaser.GameObjects.Image[] = [];
  /** How many of them the world on show has. */
  private used = 0;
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
      this.bands.forEach((band, i) => band.setVisible(i < this.used));
      return;
    }
    const old = this.key;
    this.key = key;
    this.used = 0;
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
    const around: [string, Rect][] = [
      ["top", { x: round.x, y: round.y, w: round.w, h: -round.y }],
      ["bottom", { x: round.x, y: H, w: round.w, h: bottom - H }],
      ["left", { x: round.x, y: 0, w: -round.x, h: H }],
      ["right", { x: W, y: 0, w: right - W, h: H }],
    ];
    const bands = [
      ...around.map(([name, at]) => ({
        name,
        at,
        from: {
          x: Math.round((at.x - round.x) * s),
          y: Math.round((at.y - round.y) * s),
          w: Math.round(at.w * s),
          h: Math.round(at.h * s),
        },
      })),
      ...kit
        .worldCrisp(world)
        .map(({ at, from }, i) => ({ name: `crisp-${i}`, at, from })),
    ];
    this.used = bands.length;
    bands.forEach(({ name, at, from }, i) => {
      texture?.add(name, 0, from.x, from.y, from.w, from.h);
      this.bands[i] ??= add.image(0, 0, key, name).setOrigin(0).setDepth(-12);
      this.bands[i]
        .setTexture(key, name)
        .setPosition(at.x, at.y)
        .setDisplaySize(at.w, at.h)
        .setName(`raid-world-${name}`)
        .setVisible(true);
    });
    cameras.main.setBackgroundColor(kit.worldEdge(world));
  }
}
