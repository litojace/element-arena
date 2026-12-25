import { afterEach, describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import {
  creatureParts,
  creatureSvg,
  creatureSvgRenderer,
} from "../../apps/client/src/creature-design";
import { canonicalIds } from "../../apps/client/src/animation/rig-drawings";
import "../../apps/client/src/skins/tailored";
import {
  previewTailored,
  tailoredDirection,
  tailoredFor,
  type Direction,
} from "../../apps/client/src/skins/tailored/preview";
import { drawClassic, drawInUse } from "./classic-cast";

// The tailored costumes (skins/tailored/) come in two directions behind a
// preview switch: off, the game wears the one it settled on; on, each is whole
// in every view, stage and arm pose.
const TRIAL = ["voltkit", "tidefin", "glacelle"] as const;
const DIRECTIONS: Direction[] = ["a", "b"];
const VIEWS = ["down", "left", "right", "up"] as const;
const skinOf = (id: CharacterId) => `${id}-hon-viet`;
const drawn = (id: CharacterId, dir: (typeof VIEWS)[number], stage = 1) =>
  creatureSvg(id, dir, undefined, undefined, "normal", {
    skin: skinOf(id),
    stage,
  });

afterEach(() => TRIAL.forEach((id) => previewTailored(skinOf(id), null)));

describe("tailored costumes behind their preview switch", () => {
  it("wears the direction the game settled on until another is asked for", () => {
    expect(TRIAL.map((id) => tailoredDirection(skinOf(id)))).toEqual([
      "a",
      "b",
      "a",
    ]);
    for (const id of TRIAL)
      expect(drawn(id, "down")).toContain("skin-tailored");
  });
  it("leaves a champion in version 1's body the drawing from before", () => {
    drawClassic(TRIAL);
    for (const id of TRIAL) {
      expect(tailoredFor(skinOf(id))).toBeUndefined();
      expect(drawn(id, "down")).not.toContain("skin-tailored");
    }
    drawInUse();
  });
  it("draws the skin as it was once the preview is over", () => {
    for (const id of TRIAL) {
      const before = canonicalIds(drawn(id, "down"));
      previewTailored(skinOf(id), "untailored");
      expect(canonicalIds(drawn(id, "down"))).not.toBe(before);
      previewTailored(skinOf(id), null);
      expect(canonicalIds(drawn(id, "down"))).toBe(before);
    }
  });
  it("dresses only the skin it was asked for", () => {
    previewTailored(skinOf("voltkit"), "untailored");
    expect(drawn("voltkit", "down")).not.toContain("skin-tailored");
    expect(drawn("tidefin", "down")).toContain("skin-tailored");
  });
  it("says which skin has no directions", () => {
    expect(() => previewTailored("voltkit-nothing", "a")).toThrow(
      /voltkit-nothing has no tailored directions/,
    );
  });
  it.each(
    TRIAL.flatMap((id) => DIRECTIONS.map((direction) => ({ id, direction }))),
  )("draws $id's direction $direction whole", ({ id, direction }) => {
    previewTailored(skinOf(id), direction);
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
});
