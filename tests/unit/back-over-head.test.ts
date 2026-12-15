import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  creatureSvg,
  SPINNING_WINGS,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { profilePartOrder } from "../../apps/client/src/creature-profile";

/**
 * From behind, everything that belongs to the back is nearer the camera
 * than the head, so the head never covers any part of it (owner, 14 Dec:
 * Lumoth's head hid the top of its wings from behind; "tất cả những gì
 * thuộc về phần lưng đều phải được nằm trên phần đầu"; CLAUDE.md, "Layer
 * each piece by where it really is in each view"). That holds for the
 * champion's own wings, shell, boulder, garden and tail, and for every
 * skin's back piece, which goes on the same layers. Auralynx's ring is no
 * back piece: it orbits the body, its far arc behind the head.
 */
const IDS = Object.keys(CHARACTERS) as CharacterId[];
const HEAD: CreaturePart[] = ["head", "earFar", "ears", "eyes", "flame", "hat"];
const backOf = (id: CharacterId): CreaturePart[] => [
  "backpiece",
  "tail",
  ...(SPINNING_WINGS.has(id) ? [] : (["wings"] as CreaturePart[])),
];

describe("from behind, the back is over the head", () => {
  it.each(IDS)("orders %s's back parts after every part of its head", (id) => {
    const order = profilePartOrder("up", id);
    const lastHead = Math.max(...HEAD.map((p) => order.indexOf(p)));
    for (const part of backOf(id))
      expect(order.indexOf(part), `${id} ${part}`).toBeGreaterThan(lastHead);
  });

  // The battle's rig draws the parts in that order (animation/rig.ts); the
  // pictures (portraits, the Shop, these tests) compose them the same way.
  it.each(IDS)(
    "draws %s's back parts after its head in the picture too",
    (id) => {
      const svg = creatureSvg(id, "up");
      const at = (p: CreaturePart) =>
        svg.indexOf(`class="fighter-${p === "body" ? "torso" : p}"`);
      const lastHead = Math.max(...HEAD.map(at));
      for (const part of backOf(id))
        expect(at(part), `${id} ${part}`).toBeGreaterThan(lastHead);
    },
  );
});
