import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  creatureLayers,
  creatureParts,
  proportioned,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { profilePartOrder } from "../../apps/client/src/creature-profile";
import { partLayout } from "../../apps/client/src/animation/assets";
import { FAN_STAGE } from "../../apps/client/src/skins/mythic-art";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { svgReach } from "./svg-reach";

// A Void Knight's Stage III sword fan is worn on the back (owner, 12 Dec:
// "góc sau lưng cánh phải che những gì cần che"; CLAUDE.md, "Layer each
// piece by where it really is in each view"). From the front and the side
// the body and head hide its middle; from behind it is the nearest piece,
// over the back, the shoulders and the head. The head used to hide its two
// inner blades from behind, because it was drawn on "wings" in every view.
const KNIGHTS = CHAMPION_SKINS.filter((s) => SKIN_ART[s.id]?.mythic);
const FAN = /<g data-piece="sword-fan">[\s\S]*?<\/g><\/g>/;
const DIRS = ["down", "left", "right", "up"] as const;
/**
 * Mystowl's "wings" layer is its folded near wing, over the body in profile,
 * and its rig has no other layer behind the body but the tail (which wags):
 * its fan still shows over the body from the side. A follow-up, not this
 * fix (the back view).
 */
const FAN_OVER_BODY_IN_PROFILE = new Set<CharacterId>(["mystowl"]);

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

  it.each(KNIGHTS.map((s) => [s.champion, s.id]))(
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
        } else if (dir === "down" || !FAN_OVER_BODY_IN_PROFILE.has(champ))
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
  // it is cut off in play. From behind the fan is on "scarf", whose own box
  // (x 35..185, y 90..174) is far narrower than the fan.
  it.each(KNIGHTS.map((s) => [s.champion, s.id]))(
    "%s: inside the rig's crop in every view",
    (id, skin) => {
      const champ = id as CharacterId;
      for (const dir of DIRS) {
        const look = { skin, stage: FAN_STAGE };
        const { layers } = creatureLayers(champ, dir, "normal", look);
        const part = fanLayer(champ, skin, dir)!;
        const fan = layers[part].match(FAN)?.[0];
        expect(fan, `${skin} ${dir}`).toBeDefined();
        const pts = svgReach(fan!).map(([x, y]) => proportioned(part, x, y));
        const [x, y, w, h] = partLayout(champ, part, dir, look).box;
        const xs = pts.map((p) => p[0]),
          ys = pts.map((p) => p[1]);
        const where = `${skin} ${dir} on ${part}`;
        expect(Math.min(...xs), `${where}: left`).toBeGreaterThanOrEqual(x);
        expect(Math.max(...xs), `${where}: right`).toBeLessThanOrEqual(x + w);
        expect(Math.min(...ys), `${where}: top`).toBeGreaterThanOrEqual(y);
        expect(Math.max(...ys), `${where}: bottom`).toBeLessThanOrEqual(y + h);
      }
    },
  );
});
