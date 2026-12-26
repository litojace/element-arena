import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { OVER_CLOTHES } from "../../apps/client/src/champion-redesign/over-clothes";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureLayers } from "../../apps/client/src/creature-design";

// The owner, 25 Dec: shoulder and neck are one form. The arms come out from
// under the torso, and the torso's line begins at the armpit.
const HANGING = (Object.keys(POLISHED) as CharacterId[]).filter(
  (id) => POLISHED[id]!.armsUnder === true,
);
/** Where the line may begin: the armpits are 129 down, the neck is at 114. */
const ARMPIT = 128;
const bodyOf = (id: CharacterId, skin?: string) => {
  useRedesign(id, POLISHED[id]!);
  return creatureLayers(id, "down", "normal", skin ? { skin } : undefined)
    .layers.body!;
};
afterEach(() => HANGING.forEach((id) => useRedesign(id, null)));

describe("the torso over the arms' roots", () => {
  it("is Mossloth's too, whose long arms hang to the floor", () => {
    expect(HANGING).toContain("mossloth");
  });
  it.each(HANGING)("%s: its line begins at the armpit", (id) => {
    const [, line] = bodyOf(id).match(
      / d="([^"]* 100 168Q[^"]*)" fill="none"/,
    )!;
    const [from, ...neck] = line.split(/(?=M)/);
    expect(from).not.toContain("Z");
    const heights = [...from.matchAll(/[\d.]+ ([\d.]+)/g)].map(([, y]) => +y);
    expect(Math.min(...heights)).toBeGreaterThan(ARMPIT);
    // A champion with a long neck has that neck's two lines, and no more.
    expect([0, 2]).toContain(neck.length);
  });

  it("Terradon's mossy stones lie on its clothes", () => {
    const body = bodyOf("terradon", "terradon-stars-stripes");
    const stones = body.indexOf(OVER_CLOTHES),
      cloth = body.lastIndexOf("skin-");
    expect(cloth).toBeGreaterThan(-1);
    expect(stones).toBeGreaterThan(-1);
    expect(stones).toBeGreaterThan(cloth);
  });
});
