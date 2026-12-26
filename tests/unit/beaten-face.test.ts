import { describe, expect, it, vi } from "vitest";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { MOODS, creatureSvg } from "../../apps/client/src/creature-design";
import { moodFor } from "../../apps/client/src/animation/expression";
import {
  beatenAssets,
  rigAssets,
} from "../../apps/client/src/animation/assets";
import { RIG_BOUNDS } from "../../apps/client/src/animation/rig-bounds.data";
import { drawEpicSignature } from "../../apps/client/src/skins/epic-signature-fx";
import "../../apps/client/src/skins/tailored/index";
import {
  previewUntailored,
  tailoredSkins,
} from "../../apps/client/src/skins/tailored/preview";
import type { FxContext } from "../../apps/client/src/skins/skin-fx";
import { posedRig } from "../helpers/rig-scene";

vi.mock("phaser", () => ({ default: {} }));

/** A beak has no smile to turn. */
const BEAKED = ["mystowl", "halcyra"];
const head = (id: (typeof FIGHTER_IDS)[number], mood?: "beaten" | "happy") =>
  creatureSvg(id, "down", "head", undefined, mood);

// Owner's lead, 25 Dec 2026: Voltkit lost with a wide open smile.
describe("a beaten champion's face", () => {
  it.each(FIGHTER_IDS)("%s loses its smile, and only then", (id) => {
    expect(head(id, "happy")).toBe(head(id));
    if (BEAKED.includes(id)) expect(head(id, "beaten")).toBe(head(id));
    else expect(head(id, "beaten")).not.toBe(head(id));
  });
  it.each(FIGHTER_IDS)("%s has eyes of its own for it", (id) => {
    const eyes = (mood?: "beaten" | "hurt") =>
      creatureSvg(id, "down", "eyes", undefined, mood);
    expect(eyes("beaten")).not.toBe(eyes());
    expect(eyes("beaten")).not.toBe(eyes("hurt"));
  });
  it("leaves no mark of a mouth in any drawing", () => {
    for (const id of FIGHTER_IDS)
      for (const dir of ["down", "left", "up"] as const)
        for (const mood of ["normal", "beaten"] as const)
          expect(creatureSvg(id, dir, undefined, undefined, mood)).not.toMatch(
            /<!--\/?mouth/,
          );
  });
  it("is made for the results' stage alone, never for a fight", () => {
    expect(moodFor("beaten", {})).toBe("beaten");
    expect(moodFor("hurt", {})).toBe("hurt");
    expect(MOODS).not.toContain("beaten");
    const fight = new Set(rigAssets("voltkit").map((a) => a.key)),
      own = beatenAssets("voltkit", null, "down").map((a) => a.key);
    expect(own).toHaveLength(2);
    expect(own.filter((key) => fight.has(key))).toEqual([]);
  });
  // Its lead again, the same day: the hanging head hid its mouth behind
  // Voltkit's scarf, Sunbara's towel, Lumoth's and Auralynx's ruffs.
  it.each(FIGHTER_IDS)(
    "%s rests its chin over what is round its neck",
    (id) => {
      const { rig, part } = posedRig(id, rigAssets(id)),
        stack: unknown[] = [];
      (rig as any).root.moveTo = (image: unknown, index: number) => {
        const from = stack.indexOf(image);
        if (from >= 0) stack.splice(from, 1);
        stack.splice(index, 0, image);
      };
      const pose = {
        hp: 100,
        speed: 0,
        angle: Math.PI / 2,
        dash: false,
        jump: false,
      };
      const scarfOver = () =>
        stack.indexOf(part("scarf")) > stack.indexOf(part("head"));
      // Turned away and back: its everyday order.
      rig.render({ ...pose, angle: -Math.PI / 2 }, 0, 0, 0, 1, false);
      rig.render(pose, 0, 0, 16, 1, false);
      expect(scarfOver()).toBe(true);
      rig.controller.trigger("beaten", 32, Infinity);
      rig.render(pose, 0, 0, 48, 1, false);
      expect(scarfOver()).toBe(false);
    },
  );
  // Pressed down with the scarf, a belt hid Tidefin's and Wombolder's feet:
  // a belt belongs to the body's drawing.
  it("finds every look's scarf at its neck, never at its waist", () => {
    const CHEST = 138,
      low = Object.entries(RIG_BOUNDS.looks)
        .filter(([, views]) => (views.down?.scarf?.[1] ?? 0) >= CHEST)
        .map(([look]) => look);
    expect(low).toEqual([]);
  });
  it("draws Low's still the same way", () => {
    const parts = (mood?: "beaten") =>
      [
        ...creatureSvg("voltkit", "down", undefined, undefined, mood).matchAll(
          /class="fighter-(scarf|head)"/g,
        ),
      ].map((m) => m[1]);
    expect(parts()).toEqual(["head", "scarf"]);
    expect(parts("beaten")).toEqual(["scarf", "head"]);
  });
  it.each([
    "wa-no-kokoro",
    "arirang",
    "hua-yun",
    "alma-mexicana",
    "hon-viet",
    "stars-stripes",
    "sun-dynasty",
  ])("%s keeps its collar's light off the chin over it", (collection) => {
    const dots = (chinDown: boolean) => {
      let drawn = 0;
      const g: any = new Proxy(
        {},
        {
          get: (_, name) => (x: number) => {
            if (name === "fillCircle" && x === 0) drawn++;
            return g;
          },
        },
      );
      const ctx = {
        g,
        under: new Proxy({}, { get: () => () => ctx.under }),
        emit: () => {},
        chance: () => false,
        x: 0,
        y: 0,
        headX: 0,
        headY: -54,
        sc: 1,
        now: 5000,
        dt: 0.016,
        angle: Math.PI / 2,
        facing: "down",
        groundY: 0,
        noGround: true,
        chinDown,
      } as any as FxContext;
      // A tailored costume (Sunbara's Hồn Việt) has no collar light: judged in
      // the drawing from before.
      const skin = `sunbara-${collection}`,
        tailored = tailoredSkins().includes(skin);
      if (tailored) previewUntailored(skin, true);
      drawEpicSignature(ctx, skin);
      if (tailored) previewUntailored(skin, false);
      return drawn;
    };
    expect(dots(false)).toBe(dots(true) + 1);
  });
});
