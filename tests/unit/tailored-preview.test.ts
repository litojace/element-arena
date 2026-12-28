import { afterEach, describe, expect, it } from "vitest";
import {
  creatureParts,
  creatureSvg,
  creatureSvgRenderer,
} from "../../apps/client/src/creature-design";
import { BACK_WEAPON_LAYER } from "../../apps/client/src/champion-redesign/back-weapon";
import { redesignOf } from "../../apps/client/src/champion-redesign/registry";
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
import { armsDrawnAs } from "../../apps/client/src/skins/tailored/wear";
import { championOf } from "../../scripts/costumes-2-0/groups";
import { drawClassic, drawInUse } from "./classic-cast";

// The game wears the tailored costumes (skins/tailored/), whole in every view,
// stage and arm pose; a review can ask for the drawing from before.
const TAILORED = tailoredSkins();
const VIEWS = ["down", "left", "right", "up"] as const;
const drawn = (skin: string, dir: (typeof VIEWS)[number], stage = 1) =>
  creatureSvg(championOf(skin), dir, undefined, undefined, "normal", {
    skin,
    stage,
  });

afterEach(() => TAILORED.forEach((skin) => previewUntailored(skin, false)));

describe("tailored costumes behind their preview switch", () => {
  it("are what the game wears", () => {
    for (const skin of TAILORED)
      expect(drawn(skin, "down")).toContain("skin-tailored");
  });
  it("leaves a champion in version 1's body the drawing from before", () => {
    drawClassic(TAILORED.map(championOf));
    for (const skin of TAILORED) {
      expect(tailoredFor(skin)).toBeUndefined();
      expect(drawn(skin, "down")).not.toContain("skin-tailored");
    }
    drawInUse();
  });
  it("draws the skin as it was once the preview is over", () => {
    for (const skin of TAILORED) {
      const before = canonicalIds(drawn(skin, "down"));
      previewUntailored(skin, true);
      expect(canonicalIds(drawn(skin, "down"))).not.toBe(before);
      previewUntailored(skin, false);
      expect(canonicalIds(drawn(skin, "down"))).toBe(before);
    }
  });
  it("undresses only the skin it was asked for", () => {
    previewUntailored("voltkit-hon-viet", true);
    expect(drawn("voltkit-hon-viet", "down")).not.toContain("skin-tailored");
    expect(drawn("tidefin-hon-viet", "down")).toContain("skin-tailored");
  });
  it("says which skin has no tailored costume", () => {
    expect(() => previewUntailored("voltkit-nothing", true)).toThrow(
      /voltkit-nothing has no tailored costume/,
    );
  });
  it.each(TAILORED)("draws %s whole", (skin) => {
    const id = championOf(skin);
    for (const dir of VIEWS)
      for (const stage of [1, 2, 3])
        for (const arms of ["rest", "raised"] as const) {
          const look = { skin, stage };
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
      const svg = drawn(skin, dir, 3);
      expect(svg).toContain("skin-tailored");
      const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
      expect(new Set(ids).size, `${dir}: ids twice`).toBe(ids.length);
      const missing = [...svg.matchAll(/url\(#([^)]+)\)/g)]
        .map((m) => m[1])
        .filter((ref) => !ids.includes(ref));
      expect(missing, `${dir}: named but not drawn`).toEqual([]);
    }
  });
  /** Whole costumes with a weapon of their own there, for the paw to draw. */
  const OWN_WEAPON = ["tidefin-hydro-frame"];
  // Tidefin draws the blade on its back to strike: the great shell and the
  // leviathan's jaws were on that layer, and swung round in its paw.
  it.each(
    TAILORED.filter(
      (s) => redesignOf(championOf(s))?.backWeapon && !OWN_WEAPON.includes(s),
    ),
  )("leaves nothing of %s's back for the paw to take", (skin) => {
    const costume = tailoredFor(skin)!;
    if (!costume.whole) return;
    for (const dir of ["down", "left", "up"] as const)
      for (const stage of [1, 2, 3]) {
        const worn = costume.dress({
          dir,
          facing: dir,
          armsDir: armsDrawnAs(championOf(skin), dir),
          arms: "raised",
          stage,
          small: false,
        });
        expect(worn[BACK_WEAPON_LAYER], `${dir}, stage ${stage}`).toBe(
          undefined,
        );
      }
  });
  // Shadopus's shoulder flaps were on a layer the rig didn't draw: there in
  // every still picture, gone in the game.
  it.each(TAILORED)("puts all of %s on layers the rig draws", (skin) => {
    const id = championOf(skin);
    for (const dir of ["down", "left", "up"] as const) {
      const order =
          dir === "down" ? frontPartOrder(id) : profilePartOrder(dir, id),
        drawnByRig = partsFor(id).filter((part) => order.includes(part));
      for (const arms of ["rest", "raised"] as const)
        for (const stage of [1, 2, 3]) {
          const worn = tailoredFor(skin)!.dress({
            dir,
            facing: dir,
            armsDir: armsDrawnAs(id, dir),
            arms,
            stage,
            small: false,
          });
          const lost = Object.entries(worn)
            .filter(([, { under, over }]) => under || over)
            .map(([part]) => part)
            .filter((part) => !drawnByRig.some((p) => p === part));
          expect(lost, `${dir}, stage ${stage}, arms ${arms}`).toEqual([]);
        }
    }
  });
});
