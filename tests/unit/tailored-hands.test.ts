import { afterAll, describe, expect, it, vi } from "vitest";
import type { CharacterId } from "@arena/shared";
import { definitions } from "../../apps/client/src/champion-redesign/kit";
import type { RedesignView } from "../../apps/client/src/champion-redesign/registry";
import type {
  ClosedPaw,
  HandOf,
} from "../../apps/client/src/skins/tailored/closed-paw";
import {
  closedOn,
  gripOf,
  gripOn,
} from "../../apps/client/src/skins/tailored/closed-paw";
import {
  onOpenPalm,
  type OnPalm,
} from "../../apps/client/src/skins/tailored/open-palm";
import {
  tailoredFor,
  tailoredSkins,
} from "../../apps/client/src/skins/tailored/preview";
import type {
  Kit,
  TailorView,
} from "../../apps/client/src/skins/tailored/types";
import { WAITING } from "../../apps/client/src/skins/tailored/waiting";
import { armsDrawnAs } from "../../apps/client/src/skins/tailored/wear";
import { isHeldUp } from "../../apps/client/src/skins/free-paw";
import "../../apps/client/src/skins/tailored/index";

// Paws that hold things are the right way round (owner, 26 Dec 2026): an arm
// hangs with its palm toward the body, so its fingers close toward the belly.

type Held = Parameters<typeof closedOn>[2];
/** Every paw a costume closes, as the costume asks for it. */
const closed = vi.hoisted(
  () => [] as { whose: HandOf; paw: ClosedPaw; held: Held }[],
);
vi.mock("../../apps/client/src/skins/tailored/closed-paw", async (original) => {
  const real =
    await original<
      typeof import("../../apps/client/src/skins/tailored/closed-paw")
    >();
  return {
    ...real,
    closedOn: (...asked: Parameters<typeof real.closedOn>) => {
      const [whose, paw, held] = asked;
      closed.push({ whose, paw, held });
      return real.closedOn(...asked);
    },
  };
});
afterAll(() => vi.restoreAllMocks());

const DIRS = ["down", "left", "up"] as const;
const ARMS = ["armL", "armR"] as const;
/** The kit a layer of this wearer's is drawn with (wear.ts). */
const kitOf = (name: string, id: CharacterId = "auralynx"): Kit => ({
  ...definitions(name),
  wearer: { id, arms: "rest" },
});
const FUR = { lit: "#eee", mid: "#ccc", deep: "#999", ink: "#111" };
/** Where the fingertips point from the haft, in the picture. */
const tipsOf = (whose: HandOf, lean: number) => {
  const a = (lean * Math.PI) / 180,
    toward = -gripOf(whose).knuckles;
  return { x: toward * Math.cos(a), y: toward * Math.sin(a) };
};

describe("a closed paw", () => {
  it.each([
    // From the front the knuckles are outside, the fingertips by the belly.
    ["down", "armL", -1, "shown"],
    ["down", "armR", 1, "shown"],
    // In profile they are ahead: the near paw's back, the far one's inside.
    ["left", "armR", -1, "hidden"],
    ["left", "armL", -1, "shown"],
    // From behind what is held is beyond the hand.
    ["up", "armL", -1, "hidden"],
    ["up", "armR", 1, "hidden"],
  ] as const)("%s, %s", (dir, arm, knuckles, tips) => {
    expect(gripOf({ dir, arm })).toEqual({ knuckles, tips });
  });

  it("takes its place and its lean from a straight thing, thumb to the tip", () => {
    expect(gripOn([100, 160], [100, 100], 0.25)).toEqual({
      at: [100, 145],
      lean: 0,
    });
    // Held level, its tip to the viewer's right.
    expect(gripOn([80, 150], [120, 150], 0.5)).toEqual({
      at: [100, 150],
      lean: 90,
    });
  });

  it("closes over the cuff, or under it on a handle that goes up behind", () => {
    const drawnIn = (behindCuff: boolean) => {
      const layer = closedOn(
          { dir: "down", arm: "armR" },
          { fur: FUR, at: [135, 155], lean: 20, wrist: [136, 144], behindCuff },
          () => "<handle/>",
        ),
        k = kitOf("cuff");
      return {
        under: layer.under!(k).includes("<handle/>"),
        over: layer.over!(k).includes("<handle/>"),
      };
    };
    expect(drawnIn(false)).toEqual({ under: false, over: true });
    expect(drawnIn(true)).toEqual({ under: true, over: false });
  });

  const drawn = (whose: HandOf) => {
    const layer = closedOn(
      whose,
      { fur: FUR, at: [100, 150], lean: 0, wrist: [100, 140], claws: "#fff" },
      () => "<held/>",
    );
    return {
      under: layer.under?.(kitOf("hand")) ?? "",
      over: layer.over?.(kitOf("hand")) ?? "",
    };
  };
  it("lays its toes and claws over the thing only where they show", () => {
    for (const dir of DIRS)
      for (const arm of ARMS) {
        const { under, over } = drawn({ dir, arm }),
          shown = gripOf({ dir, arm }).tips === "shown";
        expect((under + over).includes("#fff"), `${dir} ${arm}`).toBe(shown);
        // The thing is in front of the hand, or beyond it and the cuff.
        expect(over.startsWith("<held/>")).toBe(shown);
        expect(under.startsWith("<held/>")).toBe(!shown);
      }
  });
  it("is one hand mirrored on the other side", () => {
    const { over: left } = drawn({ dir: "down", arm: "armL" }),
      { over: right } = drawn({ dir: "down", arm: "armR" });
    // Its light stays where the light is: only the shape is turned over.
    const shape = (svg: string) => svg.replace(/url\(#[^)]*\)/g, "");
    expect(left).toContain("scale(-");
    expect(shape(left).replaceAll("scale(-", "scale(")).toBe(shape(right));
  });
});

describe("an open palm", () => {
  const places: Record<"down" | "left", OnPalm> = {
    down: { palm: [50, 154], wrist: [60, 140] },
    left: { palm: [50, 154], wrist: [62, 140] },
  };
  const drawn = (dir: RedesignView, armsDir: RedesignView) => {
    const layers = onOpenPalm(
      { dir, armsDir },
      places,
      { fur: FUR },
      () => "<held/>",
    );
    const [[arm, layer]] = Object.entries(layers) as [
      [string, NonNullable<(typeof layers)["armL"]>],
    ];
    return { arm, over: layer.over!(kitOf("palm")) };
  };
  it("has no thumb in any view, and stays in one arm", () => {
    // What it holds is drawn last: nothing of the paw lies over it.
    for (const [dir, armsDir] of [
      ["down", "down"],
      ["left", "left"],
      ["up", "up"],
      // Arms turned over from behind are drawn as from the front.
      ["up", "down"],
    ] as const)
      expect(drawn(dir, armsDir).over).toMatch(/<held\/><\/g>$/);
    expect(drawn("up", "up").arm).toBe("armR");
    expect(drawn("up", "down").arm).toBe("armL");
  });
});

describe("every costume's closed paws", () => {
  const costumes = [
    ...tailoredSkins().map((skin) => [skin, tailoredFor(skin)!] as const),
    ...Object.entries(WAITING),
  ];
  const BELLY = 100;
  it("closes toward the belly, in the arm it says", () => {
    let seen = 0;
    for (const [skin, costume] of costumes)
      for (const dir of DIRS)
        for (const arms of ["rest", "raised"] as const) {
          const id = skin.slice(0, skin.indexOf("-")) as CharacterId;
          const view: TailorView = {
            dir,
            facing: dir,
            armsDir: armsDrawnAs(id, dir),
            arms,
            stage: 1,
            small: false,
          };
          closed.length = 0;
          costume.dress(view);
          for (const { whose, paw, held } of closed) {
            const where = `${skin} ${dir} ${arms} ${whose.arm}`;
            seen++;
            expect(whose.dir, where).toBe(dir);
            if (dir === "left") continue;
            const outward = whose.arm === "armR" ? 1 : -1;
            expect((paw.at[0] - BELLY) * outward, where).toBeGreaterThan(0);
            const tips = tipsOf(whose, paw.lean);
            // A raised arm is drawn hanging, and the rig turns it out: what is
            // the belly's side then is up here. One that is held up stays low.
            const raised =
              arms === "raised" && !isHeldUp(held(kitOf("held", id)));
            if (raised) expect(tips.y, where).toBeLessThan(0);
            else expect(tips.x * outward, where).toBeLessThan(0.01);
          }
        }
    // It looked at some: Auralynx's staff, Pangrove's lotus, Terradon's sword.
    expect(seen).toBeGreaterThan(10);
  });
});
