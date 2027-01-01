import { describe, expect, it } from "vitest";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { raisedArmsOf } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { ACTS, mirrored } from "../../scripts/app-store/figures";
import { inThisBody, staysHeld } from "../../scripts/app-store/arms";
import { posedSvg } from "../../scripts/store-art/pose";
import { withBentArms } from "../../scripts/store-art/bent-arms";

// A 2.0 champion's arms hang from under its body, so the old pictures' turned
// arms stayed hidden: whoever cheers there must be seen to cheer
// (docs/app-store-screenshots.md, "Arms that act").
const fronts = FIGHTER_IDS.map((id) => ({
  id,
  body: inThisBody(id, ACTS.cheer, "down"),
}));
/** The champion as the pictures draw it, acting. */
const drawn = (id: (typeof FIGHTER_IDS)[number]) => {
  const body = inThisBody(id, ACTS.cheer, "down");
  const draw = () => posedSvg(id, "down", "happy", body.pose);
  const svg = body.arms ? withBentArms(id, body.arms, "down", draw) : draw();
  return body.tweaks.reduce((art, tweak) => tweak(art), svg);
};

describe("arms in the App Store pictures", () => {
  it.each(fronts)("$id raises the paws it can, in sight", ({ id, body }) => {
    const sides = { armL: "left", armR: "right" } as const;
    for (const arm of raisedArmsOf(id, "down")) {
      const raise = body.arms?.[sides[arm]];
      expect(raise, arm).toBeDefined();
      expect(raise!.up).toBeGreaterThanOrEqual(60);
      expect(raise!.up).toBeLessThanOrEqual(108);
      // "Anatomy first" (CLAUDE.md): at most 1.1 times its resting length.
      expect(raise!.length).toBeLessThanOrEqual(1.1);
    }
  });

  it.each(FIGHTER_IDS)("%s looks different when it cheers", (id) => {
    const { armL: _l, armR: _r, ...still } = ACTS.cheer;
    expect(drawn(id)).not.toBe(posedSvg(id, "down", "happy", still));
  });

  it("opens each of Mystowl's wings on its own side", () => {
    const resting = creatureSvg("mystowl", "down");
    const wave = (act: typeof ACTS.wave) =>
      inThisBody("mystowl", act, "down").tweaks.reduce(
        (art, tweak) => tweak(art),
        resting,
      );
    const turns = (svg: string) =>
      [...svg.matchAll(/rotate\((-?[\d.]+) 116 119\)/g)].map((m) =>
        Math.abs(Number(m[1])),
      );
    // The wing on the picture's right is drawn first.
    expect(turns(wave(ACTS.wave))).toEqual([38, 0]);
    expect(turns(wave(mirrored(ACTS.wave) as typeof ACTS.wave))).toEqual([
      0, 38,
    ]);
  });

  it("keeps Astrabun's mallet paw low, and lets Pyranda let go of its chestnut", () => {
    expect(staysHeld("astrabun", "armR", "down")).toBe(true);
    expect(staysHeld("pyranda", "armL", "down")).toBe(false);
    expect(staysHeld("duskveil", "tail", "down")).toBe(true);
  });
});
