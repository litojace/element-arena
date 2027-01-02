import type { CharacterId } from "@arena/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { astrabunPolished } from "../../apps/client/src/champion-redesign/plush/astrabun";
import { CREASES } from "../../apps/client/src/champion-redesign/plush/closed-mitt";
import { GRIPS } from "../../apps/client/src/champion-redesign/plush/mallet-grip";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { LANDMARKS } from "../../apps/client/src/fx-bits/landmarks";
import "../../apps/client/src/skins/tailored/index";
import {
  tailoredFor,
  tailoredSkins,
} from "../../apps/client/src/skins/tailored/preview";

/**
 * The owner chose how Astrabun's bare paw closes on its mallet (26 Dec 2026).
 * The skins that show that paw have it too; one with sleeves keeps its own.
 */
const id: CharacterId = "astrabun";
beforeAll(() => useRedesign(id, astrabunPolished));
afterAll(() => useRedesign(id, null));
const DIRS = ["down", "left", "up"] as const;
const arm = (skin: string | null, dir: (typeof DIRS)[number]) =>
  creatureLayers(id, dir, "normal", skin ? { skin, stage: 1 } : null).layers
    .armR;
const BARE = [null, "astrabun-clover", "astrabun-mochi-maker"];
/** With a sleeve of the kit's, and with a costume's own. */
const SLEEVED = ["astrabun-rainy-day", "astrabun-wa-no-kokoro"];
/** Its fur comes in along the fist, one outline with the arm. */
const FIST = /url\(#[^)]*-fist\)/;

describe("Astrabun's paw on its mallet", () => {
  it.each(BARE)("closes over the handle from the front, in %s", (skin) => {
    const drawn = arm(skin, "down");
    expect(drawn.lastIndexOf(CREASES)).toBeGreaterThan(
      drawn.lastIndexOf("data-held"),
    );
  });

  // Its forearm was cut level over the paw: as the arm came up, the line of its
  // underside ended in the air beside the fist (1 Jan).
  it.each(BARE)("has the arm's lower line run into the fist, in %s", (skin) => {
    const last = arm(skin, "down")
      .split("data-held")[0]
      .match(/ ([\d.]+) ([\d.]+)" fill="none"[^>]*\/>(?=<g[^>]*><g )/)!;
    const [x, y] = GRIPS.down,
      off = Math.hypot(Number(last[1]) - x, Number(last[2]) - y);
    expect(off).toBeLessThan(7);
  });

  it.each(BARE)("is one outline with its arm elsewhere, in %s", (skin) => {
    for (const dir of ["left", "up"] as const) {
      const drawn = arm(skin, dir);
      expect(drawn, dir).toMatch(FIST);
      expect(drawn, dir).not.toContain(CREASES);
      expect(drawn.search(FIST), dir).toBeGreaterThan(
        // The first: a skin's pattern is cut to the arm, mallet and all.
        drawn.indexOf("data-held"),
      );
    }
  });

  it.each(SLEEVED)("stays as it was in the sleeves of %s", (skin) => {
    for (const dir of DIRS) expect(arm(skin, dir), dir).not.toMatch(FIST);
  });

  it("is on every costume that leaves its arms as they are, and no other", () => {
    for (const skin of tailoredSkins().filter((s) => s.startsWith(id))) {
      const costume = tailoredFor(skin)!;
      for (const dir of DIRS) {
        const { armR } = costume.dress({
          dir,
          facing: dir,
          armsDir: dir,
          arms: "rest",
          stage: 1,
          small: false,
        });
        expect(!!costume.bareArms, `${skin} ${dir}`).toBe(!armR);
      }
    }
  });

  it("is where its casts and its grown mallet start from", () => {
    const { castHand } = astrabunPolished,
      [, x, y, views] = LANDMARKS.astrabun.pawR;
    for (const dir of DIRS) expect(castHand![dir].at).toEqual(GRIPS[dir]);
    expect([x, y]).toEqual(GRIPS.down);
    expect(views).toMatchObject({ side: GRIPS.left, back: GRIPS.up });
  });

  // This file asks for the champion first: its art once asked for the
  // costumes', which ask for all champions, and it was missing among them.
  it("leaves Astrabun among the champions, whatever loads first", () => {
    expect(POLISHED.astrabun).toBe(astrabunPolished);
  });
});
