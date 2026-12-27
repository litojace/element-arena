import { describe, expect, it } from "vitest";
import { drawSkinFx } from "../../apps/client/src/skins/skin-fx";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { STILL_AT_MS } from "../../apps/client/src/skins/still-skin";
import { paintStillCosmetics } from "../../apps/client/src/art/still-cosmetics-paint";
import {
  drawWornBehind,
  drawWornFront,
} from "../../apps/client/src/plaza/plaza-cosmetics";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { recorder } from "./fx-recorder";

/**
 * The scan line of 18 Epic skins sweeps from the head's top to the chin.
 * Held at one moment (Reduce motion, and Low's still fighters) it lay just
 * under the eyes, from cheek to cheek (Champions 2.0's review of #1592). A
 * still fighter wears it across the chest.
 */
const SCANNED = Object.entries(SKIN_ART).filter(
  ([, art]) => art.detail === "scan",
);
const NECK = 300,
  HEAD = 220;

/** The heights of the lines a skin draws, held or at `now` of its sweep. */
function lines(skin: string, now: number, held: boolean) {
  const at: number[] = [];
  const g: any = new Proxy(
    {},
    {
      get:
        (_, method) =>
        (...a: number[]) => {
          if (method === "lineBetween" && a[1] === a[3]) at.push(a[1]);
          return g;
        },
    },
  );
  drawSkinFx(
    {
      g,
      under: g,
      emit: () => {},
      chance: () => false,
      x: 200,
      y: NECK,
      headX: 200,
      headY: HEAD,
      sc: 2,
      now,
      dt: 0,
      angle: Math.PI / 2,
      moving: false,
      dashing: false,
      hurt: false,
      defeated: false,
      greeting: false,
      celebrating: false,
      knockedOut: false,
      ultimate: false,
      ambient: false,
      held,
    },
    SKIN_ART[skin],
    1,
  );
  return at;
}

describe("a scan line, held", () => {
  it("lies on the chest of every skin that has one", () => {
    expect(SCANNED).toHaveLength(18);
    for (const [skin] of SCANNED) {
      const held = lines(skin, STILL_AT_MS, true);
      expect(held.length, skin).toBeGreaterThan(0);
      for (const y of held) {
        expect(y, skin).toBeGreaterThan(NECK + 4);
        expect(y, skin).toBeLessThan(NECK + WORLD_ART.fighterFeet * 2);
      }
    }
  });

  it("still sweeps from the head to the chin when it moves", () => {
    const [[skin]] = SCANNED;
    const sweep = [100, 300, 500, 780].map((now) => lines(skin, now, false)[0]);
    expect(sweep).toEqual([...sweep].sort((a, b) => a - b));
    expect(sweep[0]).toBeLessThan(HEAD + 10);
    expect(sweep.at(-1)).toBeLessThanOrEqual(NECK);
  });

  it("lies on the chest in a menu's still fighter (Low)", () => {
    const [behind, front] = [recorder(), recorder()];
    const painting = paintStillCosmetics(behind.ctx, front.ctx, {
      champion: "voltkit",
      skin: { skin: "voltkit-arc-unit", stage: 1 },
    });
    while (!painting.next().done);
    // The art's neck is at 130, and its feet line lower by a fighter's feet.
    const at = front.bounds();
    expect(at.minY).toBeGreaterThan(130);
    expect(at.maxY).toBeLessThan(130 + WORLD_ART.fighterFeet * 2);
  });

  it("lies lower on the Plaza with Reduce motion than its sweep ever does", () => {
    const lowest = (reduced: boolean, now: number) => {
      const front = recorder();
      const wearer = {
        x: 500,
        y: 600,
        z: 0,
        character: "voltkit",
        skin: { skin: "voltkit-arc-unit", stage: 1 },
      } as const;
      const o = { now, reduced, low: false, full: true };
      // The back half first, as the Plaza draws it: it records the front.
      drawWornBehind(recorder().ctx, wearer, o);
      drawWornFront(front.ctx, wearer, o);
      return front.bounds().maxY;
    };
    const chin = lowest(false, 780);
    expect(chin).toBeGreaterThan(0);
    expect(lowest(true, 780)).toBeGreaterThan(chin);
  });
});
