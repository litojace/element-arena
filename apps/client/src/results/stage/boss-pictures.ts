/**
 * A raid's boss at the end: down, or still standing. Pictures drawn once by
 * its battle rig and shipped sharp for the largest screen
 * (scripts/boss-redesign/ends.ts makes them), loaded before the fight ends.
 */
import type { RaidBossId } from "../../../../../packages/shared/src/raid";
import { bossRedesignOf } from "../../boss-redesign/registry";

const urls = import.meta.glob<string>(
  "../../boss-redesign/painted/end/*.webp",
  {
    eager: true,
    query: "?url",
    import: "default",
  },
);
/** A boss's picture in the design the raid draws it in. */
export function bossEndUrl(boss: RaidBossId, gilded: boolean, beaten: boolean) {
  const design = bossRedesignOf(boss)?.name;
  return urls[
    `../../boss-redesign/painted/end/${boss}-${design}${gilded ? "-gilded" : ""}-${beaten ? "beaten" : "standing"}.webp`
  ];
}

const LOOKS = [true, false];
export class BossPictures {
  /** Its shade on the floor, then it: beaten, and standing. */
  readonly elements: HTMLElement[];
  private readonly images = new Map<boolean, HTMLImageElement>();
  private waiting = 0;

  constructor(
    private readonly id: RaidBossId,
    private readonly gilded: boolean,
  ) {
    const shade = document.createElement("span");
    shade.className = "rx-boss-shade";
    for (const beaten of LOOKS) {
      const url = bossEndUrl(id, gilded, beaten);
      if (!url) continue;
      const image = new Image();
      image.className = "rx-boss";
      image.alt = "";
      image.dataset.boss = id;
      image.src = url;
      this.waiting++;
      // A picture that can't load leaves the team on its court.
      void image
        .decode()
        // All bosses are drawn at one scale: theirs is the picture's.
        .then(() =>
          image.style.setProperty("--wide", String(image.naturalWidth)),
        )
        .catch(() => image.remove())
        .finally(() => this.waiting--);
      this.images.set(beaten, image);
    }
    this.elements = [shade, ...this.images.values()];
    this.show(true);
  }
  is(boss: { id: RaidBossId; gilded: boolean } | undefined) {
    return boss?.id === this.id && boss.gilded === this.gilded;
  }
  ready() {
    return this.waiting === 0;
  }
  show(beaten: boolean) {
    for (const [is, image] of this.images) image.hidden = is !== beaten;
  }
  dispose() {
    for (const e of this.elements) e.remove();
  }
}
