import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";

type View = "down" | "left" | "right" | "up";
const part = (
  id: CharacterId,
  dir: View,
  skin: string,
  name: "armR" | "body",
  pose?: "raised",
) =>
  creatureSvgRenderer(
    id,
    dir,
    "normal",
    { skin: `${id}-${skin}` },
    false,
    pose,
  )(name);

/** What only the prop's drawing has in it. */
const PROPS = [
  ["terradon", "hero-squad", "#8a8694"],
  ["terradon", "neon-campus", "#f07a24"],
  ["cindrake", "neon-campus", "#c8956a"],
  ["lumoth", "neon-campus", "#8ab4d8"],
  ["wombolder", "neon-campus", "#9fd8a8"],
] as const;

afterEach(() => {
  for (const [id] of PROPS) useRedesign(id, null);
});

describe("a big prop on arms that hang", () => {
  it.each(PROPS)("%s, %s: is in the paw, and goes with it", (id, skin, own) => {
    for (const dir of ["down", "left", "right"] as const) {
      expect(part(id, dir, skin, "body"), `${dir}, today`).toContain(own);
      expect(part(id, dir, skin, "armR"), `${dir}, today`).not.toContain(own);
    }
    useRedesign(id, POLISHED[id]!);
    for (const dir of ["down", "left", "right"] as const) {
      expect(part(id, dir, skin, "armR"), dir).toContain(own);
      expect(part(id, dir, skin, "body"), dir).not.toContain(own);
    }
    expect(part(id, "down", skin, "armR", "raised"), "raised").toContain(own);
  });

  it("Voltkit's firecrackers hang where its sleeve doesn't hide them", () => {
    const lamp = 'fill="#fff36a"';
    expect(part("voltkit", "left", "hua-yun", "body")).toContain(lamp);
    useRedesign("voltkit", POLISHED.voltkit!);
    try {
      for (const dir of ["down", "left"] as const) {
        expect(part("voltkit", dir, "hua-yun", "armR"), dir).toContain(lamp);
        expect(part("voltkit", dir, "hua-yun", "body"), dir).not.toContain(
          lamp,
        );
      }
    } finally {
      useRedesign("voltkit", null);
    }
  });

  it("a kimono's far drape stays behind the body where no far arm shows", () => {
    const from = (id: CharacterId) =>
      Number(
        /M([\d.]+) [\d.]+q-9 0 -14 4/.exec(
          part(id, "left", "moonlit-tea", "body"),
        )![1],
      );
    for (const id of ["cindrake", "coilemur"] as const) {
      const today = from(id);
      useRedesign(id, POLISHED[id]!);
      try {
        expect(from(id) - today, id).toBeGreaterThan(10);
      } finally {
        useRedesign(id, null);
      }
    }
  });
});
