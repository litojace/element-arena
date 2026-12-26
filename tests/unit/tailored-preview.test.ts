import { afterEach, describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import {
  creatureParts,
  creatureSvg,
  creatureSvgRenderer,
} from "../../apps/client/src/creature-design";
import { frontPartOrder } from "../../apps/client/src/art/creature-part-order";
import { profilePartOrder } from "../../apps/client/src/creature-profile";
import { partsFor } from "../../apps/client/src/animation/assets";
import { canonicalIds } from "../../apps/client/src/animation/rig-drawings";
import "../../apps/client/src/skins/tailored";
import {
  previewUntailored,
  tailoredFor,
  tailoredSkins,
} from "../../apps/client/src/skins/tailored/preview";
import { drawClassic, drawInUse } from "./classic-cast";

// The game wears the tailored costumes (skins/tailored/), whole in every view,
// stage and arm pose; a review can ask for the drawing from before.
const TAILORED = tailoredSkins().map(
  (skin) => skin.slice(0, skin.indexOf("-")) as CharacterId,
);
const VIEWS = ["down", "left", "right", "up"] as const;
const skinOf = (id: CharacterId) => `${id}-hon-viet`;
const drawn = (id: CharacterId, dir: (typeof VIEWS)[number], stage = 1) =>
  creatureSvg(id, dir, undefined, undefined, "normal", {
    skin: skinOf(id),
    stage,
  });

afterEach(() => TAILORED.forEach((id) => previewUntailored(skinOf(id), false)));

describe("tailored costumes behind their preview switch", () => {
  it("are what the game wears", () => {
    for (const id of TAILORED)
      expect(drawn(id, "down")).toContain("skin-tailored");
  });
  it("leaves a champion in version 1's body the drawing from before", () => {
    drawClassic(TAILORED);
    for (const id of TAILORED) {
      expect(tailoredFor(skinOf(id))).toBeUndefined();
      expect(drawn(id, "down")).not.toContain("skin-tailored");
    }
    drawInUse();
  });
  it("draws the skin as it was once the preview is over", () => {
    for (const id of TAILORED) {
      const before = canonicalIds(drawn(id, "down"));
      previewUntailored(skinOf(id), true);
      expect(canonicalIds(drawn(id, "down"))).not.toBe(before);
      previewUntailored(skinOf(id), false);
      expect(canonicalIds(drawn(id, "down"))).toBe(before);
    }
  });
  it("undresses only the skin it was asked for", () => {
    previewUntailored(skinOf("voltkit"), true);
    expect(drawn("voltkit", "down")).not.toContain("skin-tailored");
    expect(drawn("tidefin", "down")).toContain("skin-tailored");
  });
  it("says which skin has no tailored costume", () => {
    expect(() => previewUntailored("voltkit-nothing", true)).toThrow(
      /voltkit-nothing has no tailored costume/,
    );
  });
  it.each(TAILORED)("draws %s's whole", (id) => {
    for (const dir of VIEWS)
      for (const stage of [1, 2, 3])
        for (const arms of ["rest", "raised"] as const) {
          const look = { skin: skinOf(id), stage };
          const render = creatureSvgRenderer(
            id,
            dir,
            "normal",
            look,
            false,
            arms,
          );
          const all = creatureParts
            .map((part) => render(part, "0 0 200 190"))
            .join("");
          const where = `${dir}, stage ${stage}, arms ${arms}`;
          expect(all, where).toContain("skin-tailored");
          expect(all, where).not.toMatch(/NaN|undefined|Infinity/);
        }
    // Every gradient and clip it names is there, once.
    for (const dir of VIEWS) {
      const svg = drawn(id, dir, 3);
      expect(svg).toContain("skin-tailored");
      const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
      expect(new Set(ids).size, `${dir}: ids twice`).toBe(ids.length);
      const missing = [...svg.matchAll(/url\(#([^)]+)\)/g)]
        .map((m) => m[1])
        .filter((ref) => !ids.includes(ref));
      expect(missing, `${dir}: named but not drawn`).toEqual([]);
    }
  });
  // Shadopus's shoulder flaps were on a layer the rig didn't draw: there in
  // every still picture, gone in the game.
  it.each(TAILORED)("puts all of %s's on layers the rig draws", (id) => {
    for (const dir of ["down", "left", "up"] as const) {
      const order =
          dir === "down" ? frontPartOrder(id) : profilePartOrder(dir, id),
        drawnByRig = partsFor(id).filter((part) => order.includes(part));
      for (const arms of ["rest", "raised"] as const) {
        const worn = tailoredFor(skinOf(id))!.dress({
          dir,
          arms,
          small: false,
        });
        const lost = Object.entries(worn)
          .filter(([, { under, over }]) => under || over)
          .map(([part]) => part)
          .filter((part) => !drawnByRig.some((p) => p === part));
        expect(lost, `${dir}, arms ${arms}`).toEqual([]);
      }
    }
  });
});
