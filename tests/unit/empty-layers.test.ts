import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { CharacterId } from "@arena/shared";
import {
  partsFor,
  rigAssets,
  rigKey,
} from "../../apps/client/src/animation/assets";
import { ONLY_RAISED } from "../../apps/client/src/champion-redesign/over-clothes";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { drawClassic, drawInUse } from "./classic-cast";
import { fakeRig } from "./fake-rig";

vi.mock("phaser", () => ({ default: {} }));
beforeAll(drawInUse);
afterAll(() => drawClassic());

/** An angle that turns a rig to each view. */
const VIEWS = {
  down: Math.PI / 2,
  left: Math.PI,
  right: 0,
  up: -Math.PI / 2,
} as const;
type View = keyof typeof VIEWS;

/**
 * How many layers each champion shows with no skin on: in front, in profile
 * and from behind. Every layer is a picture of its own to the graphics card,
 * so one more is one more draw a frame for each fighter: raise a number only
 * for something a player sees. (Terradon's stone lies on its shoulder in
 * profile, apart from the arm that turns under it: 11, not 10.)
 */
const SHOWN: Record<CharacterId, [number, number, number]> = {
  voltkit: [12, 12, 11],
  cindrake: [11, 12, 10],
  tidefin: [11, 12, 10],
  auralynx: [12, 12, 10],
  lumoth: [11, 11, 10],
  mystowl: [9, 9, 7],
  terradon: [10, 11, 8],
  duskveil: [7, 6, 6],
  coilemur: [10, 10, 9],
  pyranda: [9, 8, 8],
  glacelle: [8, 8, 7],
  halcyra: [10, 9, 7],
  sunbara: [10, 11, 9],
  astrabun: [10, 9, 8],
  wombolder: [10, 11, 9],
  shadopus: [8, 8, 7],
  pangrove: [11, 11, 10],
  mossloth: [10, 9, 9],
};
const CAST = Object.keys(SHOWN) as CharacterId[];

const visibleParts = (rig: ReturnType<typeof fakeRig>["rig"]) =>
  [...((rig as any).images as Map<string, { visible: boolean }>)]
    .filter(([, i]) => i.visible)
    .map(([part]) => part);
/** The parts a champion's rig shows, turned to a view. */
function shownParts(id: CharacterId, view: View) {
  const { rig, frame } = fakeRig(id);
  frame(1_000, { angle: VIEWS[view] });
  return visibleParts(rig);
}

// The costumes gave nine champions a layer behind the arms, for what a skin
// carries there. With no skin on it was drawn all the same, with nothing in
// it: 3 to 5 more draws a frame in a fight.
describe("a layer with nothing in it", () => {
  it.each(CAST)("is not drawn: %s with no skin on", (id) => {
    const [front, side, back] = SHOWN[id];
    for (const [view, count] of [
      ["down", front],
      ["left", side],
      ["right", side],
      ["up", back],
    ] as const) {
      const { layers } = creatureLayers(id, view),
        drawn = partsFor(id).filter(
          (part) => layers[part] && !layers[part].includes(ONLY_RAISED),
        );
      expect(shownParts(id, view).sort(), `${id} ${view}`).toEqual(
        drawn.sort(),
      );
      expect(drawn, `${id} ${view}`).toHaveLength(count);
    }
  });

  it.each(CAST)("has no picture of its own: %s with no skin on", (id) => {
    const made = new Set(rigAssets(id).map(({ key }) => key));
    for (const view of Object.keys(VIEWS) as View[]) {
      const { layers } = creatureLayers(id, view);
      const empty = partsFor(id).filter((part) => !layers[part]);
      expect(
        empty.filter((part) => made.has(rigKey(id, view, part))),
        `${id} ${view}`,
      ).toEqual([]);
    }
  });

  // Mystowl's arms are its wings: its arm layers are empty in every view.
  it("is never given a picture that doesn't exist", () => {
    const { rig, frame } = fakeRig("mystowl");
    const arms = ["armL", "armR"].map((arm) => (rig as any).images.get(arm));
    const asked: string[] = [];
    for (const image of arms)
      image.setTexture = (key: string) => (asked.push(key), image);
    for (const [i, angle] of Object.values(VIEWS).entries())
      frame(1_000 + i * 16, { angle });
    expect(asked).toEqual([]);
  });

  it("comes back with a skin that fills it, and goes again without", () => {
    const skin = { skin: "voltkit-hon-viet" };
    expect(
      creatureLayers("voltkit", "down", "normal", skin).layers.backpiece,
    ).not.toBe("");
    const { rig, frame } = fakeRig("voltkit", skin);
    const pack = (rig as any).images.get("backpiece");
    frame(1_000);
    expect(pack.visible).toBe(false);
    frame(1_016, { skin });
    expect(pack.visible).toBe(true);
    expect(pack.texture.key).toBe(
      rigKey("voltkit", "down", "backpiece", "~voltkit-hon-viet"),
    );
    frame(1_032);
    expect(pack.visible).toBe(false);
  });

  // A strap or a stone on the torso, there again over a raised arm.
  it.each(["terradon", "tidefin", "pyranda"] as const)(
    "is %s's strap or stone over an arm, until one is raised",
    (id) => {
      const { rig, frame } = fakeRig(id),
        seen = new Set<boolean>();
      for (let at = 1_000; at < 3_400; at += 1000 / 60) {
        frame(at, { angle: VIEWS.down, victory: true });
        const { armL, armR } = (rig as any).raised,
          up = armL || armR;
        seen.add(up);
        expect(visibleParts(rig).includes("shoulder"), `${at} ms`).toBe(up);
      }
      expect([...seen].sort()).toEqual([false, true]);
    },
  );
});
