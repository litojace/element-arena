import { describe, expect, it } from "vitest";
import { duskveilSleeves } from "../../apps/client/src/champion-redesign/duskveil-dress";
import { definitions } from "../../apps/client/src/champion-redesign/kit";
import { spineSleeve } from "../../apps/client/src/champion-redesign/plush/sleeve";
import type { Sleeve } from "../../apps/client/src/champion-redesign/registry";

const SLEEVE: Sleeve = { cloth: "#884422", trim: "#ffcc44", cut: "fitted" };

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
const apart = ([ax, ay]: number[], [bx, by]: number[]) =>
  Math.hypot(ax - bx, ay - by);

describe("a sleeve seen from the side", () => {
  it("on Duskveil is outlined all the way round, over the shoulder too", () => {
    const { kit, pieces } = sewingKit();
    duskveilSleeves(kit, "left", SLEEVE);
    const [{ outline }] = pieces;
    expect(apart(outline[0], outline.at(-1)!)).toBeLessThan(0.5);
  });

  it.each(["fitted", "wide"] as const)(
    "on a tentacle is outlined from the shoulder down (%s)",
    (cut) => {
      const { kit, pieces } = sewingKit();
      const arm = [
        [104, 115, 7],
        [107, 130, 8],
        [102, 143, 8],
        [91, 150, 7],
      ] as const;
      spineSleeve(kit, { ...SLEEVE, cut }, arm, "arm");
      const [{ outline }] = pieces;
      for (const end of [outline[0], outline.at(-1)!])
        expect(end[1], "starts at the shoulder").toBeLessThan(119);
    },
  );
});
