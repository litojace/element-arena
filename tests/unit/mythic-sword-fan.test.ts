import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  creatureLayers,
  creatureParts,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { profilePartOrder } from "../../apps/client/src/creature-profile";
import { FAN_STAGE } from "../../apps/client/src/skins/mythic-art";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { isRedrawn } from "./redrawn-mythicals";

// A Void Knight's Stage III sword fan is worn on the back (owner, 12 Dec:
// "góc sau lưng cánh phải che những gì cần che"; CLAUDE.md, "Layer each
// piece by where it really is in each view"). From the front and the side
// the body and head hide its middle; from behind it is the nearest piece,
// over the back, the shoulders and the head. The head used to hide its two
// inner blades from behind, because it was drawn on "wings" in every view.
const KNIGHTS = CHAMPION_SKINS.filter((s) => SKIN_ART[s.id]?.mythic);
const DIRS = ["down", "left", "right", "up"] as const;

/** The layer a look's sword fan is drawn on, in a view (none: ""). */
function fanLayer(
  id: CharacterId,
  skin: string,
  dir: (typeof DIRS)[number],
  stage = FAN_STAGE,
) {
  const { layers } = creatureLayers(id, dir, "normal", { skin, stage });
  return (Object.keys(layers) as CreaturePart[]).find((p) =>
    layers[p].includes('data-piece="sword-fan"'),
  );
}
const order = (id: CharacterId, dir: (typeof DIRS)[number]) =>
  dir === "down" ? creatureParts : profilePartOrder(dir, id);

describe("a Void Knight's sword fan", () => {
  it("covers 18 Void Knights", () => {
    expect(KNIGHTS.length).toBe(18);
  });

  // One drawn anew holds its weapon (redrawn-mythicals.test.ts).
  it.each(
    KNIGHTS.filter((s) => !isRedrawn(s.id)).map((s) => [s.champion, s.id]),
  )(
    "%s: over the head from behind, behind the body from the front and side",
    (id, skin) => {
      const champ = id as CharacterId;
      for (const dir of DIRS) {
        const part = fanLayer(champ, skin, dir);
        expect(part, `${skin} ${dir}`).toBeDefined();
        const o = order(champ, dir);
        const at = o.indexOf(part!);
        if (dir === "up") {
          for (const p of ["body", "head", "hat"] as CreaturePart[])
            if (o.includes(p))
              expect(at, `${skin} up: over ${p}`).toBeGreaterThan(o.indexOf(p));
        } else
          expect(at, `${skin} ${dir}: behind the body`).toBeLessThan(
            o.indexOf("body"),
          );
      }
    },
  );

  it("comes at Stage III only", () => {
    for (const s of KNIGHTS)
      for (const dir of DIRS)
        expect(
          fanLayer(s.champion, s.id, dir, FAN_STAGE - 1),
          `${s.id} ${dir}`,
        ).toBeUndefined();
  });

  // The rig and the Plaza draw each layer from its crop box: a blade past
  // it is cut off in play. The boxes are measured from the drawn pixels
  // (animation/rig-bounds.ts); tests/visual/rig-crops.spec.ts holds every
  // Void Knight's fan inside them in every view.
});
