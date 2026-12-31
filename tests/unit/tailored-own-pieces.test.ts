import { describe, expect, it } from "vitest";
import { HEAD_MARK } from "../../apps/client/src/art/head-mark";
import {
  creatureParts,
  creatureSvgRenderer,
} from "../../apps/client/src/creature-design";
import "../../apps/client/src/skins/tailored";
import { takenOffBy } from "../../apps/client/src/skins/tailored/older-look";
import { previewUntailored } from "../../apps/client/src/skins/tailored/preview";

// What a tailored costume does with a champion's own small pieces.
type Dir = "down" | "left" | "right" | "up";
const head = (id: "pyranda" | "halcyra", skin: string, dir: Dir) => {
  const render = creatureSvgRenderer(id, dir, "normal", { skin, stage: 1 });
  return creatureParts.map((part) => render(part, "0 0 200 190")).join("");
};

describe("a costume over the mark on one temple", () => {
  it.each(["pyranda-harvest-moon", "pyranda-goldmend"])(
    "leaves it out in profile, so both sides are one picture: %s",
    (skin) => {
      for (const dir of ["left", "right"] as const)
        expect(head("pyranda", skin, dir), dir).not.toContain(HEAD_MARK);
    },
  );
  it("shows it again in the drawing from before", () => {
    previewUntailored("pyranda-goldmend", true);
    expect(head("pyranda", "pyranda-goldmend", "left")).toContain(HEAD_MARK);
    previewUntailored("pyranda-goldmend", false);
  });
});

describe("a costume that takes one more piece off", () => {
  it("adds it to what the skin's older drawing takes off", () => {
    expect(takenOffBy("halcyra-goldmend", ["scarf"])).toEqual([
      "scarf",
      "flame",
    ]);
    expect(takenOffBy("halcyra-starfletch", ["scarf"])).toEqual(["scarf"]);
  });
});
