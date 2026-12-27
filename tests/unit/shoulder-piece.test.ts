import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { partsFor } from "../../apps/client/src/animation/assets";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { profilePartOrder } from "../../apps/client/src/creature-profile";
import { drawClassic } from "./classic-cast";
import { fakeRig } from "./fake-rig";
import { drawOlder } from "./older-drawing";
import { coversStones } from "./redrawn-mythicals";

vi.mock("phaser", () => ({ default: {} }));
drawClassic();
beforeEach(() => useRedesign("terradon", POLISHED.terradon!));
afterEach(() => useRedesign("terradon", null));

const LOOKS = [
  undefined,
  // Those whose clothes lie over the shoulders wear none.
  ...CHAMPION_SKINS.filter(
    (s) => s.champion === "terradon" && !coversStones(s.id),
  ).map((s) => ({ skin: s.id })),
];
/** Looks with a shield in that paw, in front of the stone. */
const HOLDING = ["terradon-hero-squad"];
/** Its gray stone, by the gradient that paints it in profile. */
const STONE = /url\(#[^)]*stone\)/;

// It was drawn on the arm, so a raised paw stood the stone on its end beside
// the cheek, the moss hanging off its side.
describe("what lies on Terradon's near shoulder", () => {
  drawOlder(...HOLDING);

  it("is on no arm, resting or raised", () => {
    for (const look of LOOKS.filter((l) => !HOLDING.includes(l?.skin ?? "")))
      for (const dir of ["left", "right"] as const)
        for (const arms of ["rest", "raised"] as const) {
          const { layers } = creatureLayers(
              "terradon",
              dir,
              "normal",
              look,
              false,
              arms,
            ),
            at = `${look?.skin ?? "own look"} ${dir} ${arms}`;
          expect(layers.armR, at).not.toMatch(STONE);
          if (arms === "rest") expect(layers.shoulder, at).toMatch(STONE);
        }
  });

  it.each(HOLDING)(
    "stays under what %s holds, turned back as it rises",
    (skin) => {
      for (const [dir, way] of [
        ["left", "-"],
        ["right", ""],
      ] as const) {
        const [rest, raised] = (["rest", "raised"] as const).map(
          (arms) =>
            creatureLayers("terradon", dir, "normal", { skin }, false, arms)
              .layers,
        );
        expect(rest.shoulder, dir).toBe("");
        for (const { armR } of [rest, raised])
          expect(armR.search(STONE), dir).toBeLessThan(
            armR.lastIndexOf('class="skin-accessory'),
          );
        expect(rest.armR, dir).not.toContain('<g transform="rotate(');
        expect(raised.armR, dir).toContain(`<g transform="rotate(${way}44.0 `);
      }
    },
  );

  it("is drawn right over that arm, and only where a design has one", () => {
    const order = profilePartOrder("left", "terradon");
    expect(order[order.indexOf("shoulder") - 1]).toBe("armR");
    expect(partsFor("terradon")).toContain("shoulder");
    expect(partsFor("cindrake")).not.toContain("shoulder");
  });

  it.each([
    ["left", Math.PI],
    ["right", 0],
  ] as const)("goes about a third of the arm's way, facing %s", (_, angle) => {
    const { part, frame, start } = fakeRig("terradon");
    const arm = part(/-armR/),
      stone = part(/-shoulder/);
    let most = 0;
    for (const [i, move] of (
      ["wave", "victory", "basic", "skill3"] as const
    ).entries()) {
      const from = 50_000 + i * 10_000;
      frame(from, { angle });
      start(move, from + 16);
      for (let now = from + 16; now < from + 2_500; now += 16) {
        frame(now, { angle });
        const turned = arm.rotation as number,
          went = stone.rotation as number;
        most = Math.max(most, Math.abs(turned));
        // Never on its end, and with the arm's joint, wherever that goes.
        expect(Math.abs(went), move).toBeLessThanOrEqual(0.6);
        if (Math.abs(turned) > 0.2)
          expect(went / turned, move).toBeGreaterThan(0.15);
        expect(Math.abs(went), move).toBeLessThanOrEqual(
          Math.abs(turned) * 0.4 + 0.12,
        );
        expect(stone.x, move).toBeCloseTo(arm.x as number, 5);
        expect(stone.y, move).toBeCloseTo(arm.y as number, 5);
        expect(stone.scaleY, move).toBe(0.5);
      }
    }
    expect(most).toBeGreaterThan(1);
  });
});
