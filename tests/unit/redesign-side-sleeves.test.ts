import { describe, expect, it } from "vitest";
import { duskveilSleeves } from "../../apps/client/src/champion-redesign/duskveil-dress";
import { definitions } from "../../apps/client/src/champion-redesign/kit";
import { mosslothSleeves } from "../../apps/client/src/champion-redesign/mossloth-dress";
import { ARM_POSES } from "../../apps/client/src/champion-redesign/plush/arm-poses";
import {
  restingSleeves,
  spineSleeve,
} from "../../apps/client/src/champion-redesign/plush/sleeve";
import type {
  RedesignView,
  Sleeve,
} from "../../apps/client/src/champion-redesign/registry";
import { sunbaraSleeves } from "../../apps/client/src/champion-redesign/sunbara-dress";

const SLEEVE: Sleeve = {
  front: "#884422",
  cloth: "#995533",
  ink: "#221100",
  trim: "#ffcc44",
  cut: "fitted",
};
const CUTS = ["fitted", "wide"] as const;

/** A kit that notes each piece of cloth and its outline as it is sewn. */
function sewingKit() {
  const pieces: { cloth: number[][]; outline: number[][] }[] = [];
  const points = (d: string) =>
    [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [+x, +y]);
  const kit = definitions("t");
  return {
    pieces,
    kit: {
      ...kit,
      form(...args: Parameters<typeof kit.form>) {
        const [cloth, , , { outline = cloth } = {}] = args;
        pieces.push({ cloth: points(cloth), outline: points(outline) });
        return kit.form(...args);
      },
    },
  };
}
type Kit = ReturnType<typeof sewingKit>["kit"];
/** Every way a sleeve is cut, on the arm at the viewer's right or the near one. */
const SEWN: Record<string, (k: Kit, dir: RedesignView, s: Sleeve) => void> = {
  "on a spine": (k, dir, s) =>
    dir === "left"
      ? spineSleeve(k, s, ARM_POSES.voltkit.side.spine, "arm", {
          lies: "across",
          starts: ARM_POSES.voltkit.side.starts,
        })
      : spineSleeve(k, s, ARM_POSES.voltkit.front.spine, "arm", {
          lies: "grown",
        }),
  "on folded arms": (k, dir, s) => restingSleeves(k, dir, s, { armR: "" }),
  "on Mossloth": (k, dir, s) => mosslothSleeves(k, dir, s, { armR: "" }),
  "on Sunbara": (k, dir, s) => sunbaraSleeves(k, dir, s, { armR: "" }),
};
const apart = ([ax, ay]: number[], [bx, by]: number[]) =>
  Math.hypot(ax - bx, ay - by);
/** Under the chin, and as far down as a shoulder goes. */
const CHIN = 116,
  SHOULDER = 122;

describe.each(Object.entries(SEWN))("a sleeve %s", (_, sew) => {
  it.each(CUTS)("is one with the garment from the front (%s)", (cut) => {
    const { kit, pieces } = sewingKit();
    sew(kit, "down", { ...SLEEVE, cut });
    const { outline } = pieces.at(-1)!;
    const [neck, armpit] = [outline[0], outline.at(-1)!];
    expect(neck[1], "its line comes from the neck").toBeLessThan(CHIN);
    expect(armpit[1], "and ends at the armpit").toBeGreaterThan(SHOULDER);
    expect(
      apart(neck, armpit),
      "with none across the shoulder",
    ).toBeGreaterThan(12);
  });

  it.each(CUTS)("has no line round its shoulder from the side (%s)", (cut) => {
    const { kit, pieces } = sewingKit();
    sew(kit, "left", { ...SLEEVE, cut });
    const { cloth, outline } = pieces.at(-1)!;
    for (const end of [outline[0], outline.at(-1)!])
      expect(end[1], "both its lines start below").toBeGreaterThan(CHIN + 3);
    expect(
      Math.min(...cloth.map(([, y]) => y)),
      "its cloth goes on up under the chin",
    ).toBeLessThan(CHIN);
  });
});

it("Duskveil's sleeve has no line from the armpit up to the neck", () => {
  const { kit, pieces } = sewingKit();
  duskveilSleeves(kit, "down", SLEEVE, { armL: "", armR: "" });
  for (const { outline } of pieces)
    expect(apart(outline[0], outline.at(-1)!)).toBeGreaterThan(12);
});

it("a seam at the armhole is a thin line in darker cloth, never the ink", () => {
  const sewn = (seam: boolean) => {
    const { kit } = sewingKit();
    return Object.values(
      restingSleeves(kit, "down", { ...SLEEVE, seam }, { armR: "" }),
    ).join("");
  };
  const strokes = (svg: string) =>
    [...svg.matchAll(/stroke="(#\w+)"/g)].map(([, color]) => color);
  const extra = strokes(sewn(true)).filter(
    (color) => !strokes(sewn(false)).includes(color),
  );
  expect(new Set(extra).size).toBe(1);
  expect(extra[0]).not.toBe(SLEEVE.ink);
});
