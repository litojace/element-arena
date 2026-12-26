import { describe, expect, it } from "vitest";
import { CHARACTERS, ULT_SLOT } from "@arena/shared";
import { playCast } from "../../apps/client/src/skill-effects";
import { fakeScene } from "./ultimate-scene";

describe("Full Moon", () => {
  it("leaves nothing lying where Astrabun was", () => {
    const { scene, outlines, ellipses } = fakeScene();
    playCast(
      scene,
      CHARACTERS.astrabun.skills[ULT_SLOT],
      ...([500, 400, 0, CHARACTERS.astrabun.color, false] as const),
    );
    expect([...outlines, ...ellipses]).toEqual([]);
  });
});
