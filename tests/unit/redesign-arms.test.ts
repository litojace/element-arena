import { CHARACTERS, type CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { astrabunPolished } from "../../apps/client/src/champion-redesign/plush/astrabun";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { tidefinPolished } from "../../apps/client/src/champion-redesign/plush/tidefin";
import {
  redesignPivot,
  useRedesign,
} from "../../apps/client/src/champion-redesign/registry";
import {
  rootCrest,
  swingLimbs,
} from "../../apps/client/src/champion-redesign/rig-limbs";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { mainShape } from "../../apps/client/src/skins/svg-points";

const IDS = Object.keys(CHARACTERS) as CharacterId[];
/** Wings and fins fold or trail back along the body: no elbow to bend. */
const NO_ELBOW: readonly CharacterId[] = ["halcyra", "mystowl", "glacelle"];

afterEach(() => {
  for (const id of IDS) useRedesign(id, null);
});

/** Every shape of a layer drawn in absolute coordinates, placed on the canvas. */
function points(layer: string) {
  const shapes = layer.match(/<(?:path|ellipse|circle)\b[^>]*>/g) ?? [];
  return shapes
    .filter((shape) => !/ d="[^"]*[a-y]/.test(shape))
    .flatMap((shape) => {
      let seen = false;
      const alone = layer.replace(/<(?:path|ellipse|circle)\b[^>]*>/g, (s) => {
        const own = s === shape && !seen;
        seen ||= own;
        return own ? s : "";
      });
      return mainShape(alone) ?? [];
    });
}

/** The near arm in profile, facing left: its hand, its shoulder, its elbow. */
function nearArm(id: CharacterId) {
  const layer = creatureSvgRenderer(id, "left", "normal")("armR");
  const held = /<g data-held="1">[\s\S]*?<\/g>/g;
  const outline = points(layer.replace(held, ""));
  const [x, y] = redesignPivot(id, "left", "armR") ?? [105, 126];
  // The body's parts are drawn at 0.86 about the feet (creature-design FRAME).
  const shoulder = [100 + (x - 100) * 0.86, 172 + (y - 172) * 0.86];
  const reach = ([px, py]: readonly number[]) =>
    Math.hypot(px - shoulder[0], py - shoulder[1]);
  if (!outline.length) throw new Error(`${id}: no near arm in profile`);
  return {
    hand: outline.reduce((far, p) => (reach(p) > reach(far) ? p : far)),
    shoulder,
    elbowX: Math.max(...outline.map(([px]) => px)),
  };
}

describe("a redesigned champion's arm in profile", () => {
  it.each(IDS.filter((id) => !NO_ELBOW.includes(id)))(
    "%s: the hand is in front of the elbow and the shoulder",
    (id) => {
      useRedesign(id, POLISHED[id]!);
      const { hand, shoulder, elbowX } = nearArm(id);
      expect(hand[0]).toBeLessThan(elbowX - 12);
      expect(hand[0]).toBeLessThan(shoulder[0] - 5);
    },
  );

  it.each([
    ["astrabun", astrabunPolished],
    ["tidefin", tidefinPolished],
  ] as const)("%s: strikes and falls with the prop going down", (_, design) => {
    const [up, down] = design.propArm!.sideRange!;
    const turned = (rotation: number, casting: boolean, fallen: number) => {
      const arm = () => ({ x: 0, rotation, scaleY: 1 });
      const arms = { armL: arm(), armR: arm() };
      swingLimbs(design, arms, "left", { casting, fallen });
      return arms.armR.rotation;
    };
    for (const pose of [-2, -0.7, 0.7, 2]) {
      expect(turned(pose, true, 0), `strike ${pose}`).toBeGreaterThan(0);
      expect(turned(pose, false, 0.75), `limp ${pose}`).toBeGreaterThan(0.75);
      expect(turned(pose, false, 0)).toBeGreaterThanOrEqual(-up);
      expect(turned(pose, false, 0)).toBeLessThanOrEqual(down);
    }
  });
});

describe("a paw under a low chin, a ruff or a scarf", () => {
  it.each(["sunbara", "auralynx", "lumoth", "voltkit"] as const)(
    "%s: is never raised out of sight in profile",
    (id) => {
      const swing = POLISHED[id]!.limbSwing!;
      for (const turn of [-2, -1, 1, 2])
        for (const casting of [true, false])
          expect(
            Math.abs(swing(turn, { up: 1, casting, lateral: true })),
          ).toBeLessThan(0.45);
    },
  );
});

describe("Tidefin's gills", () => {
  const gills = (dir: "down" | "up" | "left") => {
    useRedesign("tidefin", tidefinPolished);
    const layer = creatureSvgRenderer("tidefin", dir, "normal");
    return { behind: layer("earFar"), before: layer("ears") };
  };
  it("lie behind the head from the front and from behind", () => {
    for (const dir of ["down", "up"] as const) {
      expect(mainShape(gills(dir).behind), dir).not.toBeNull();
      expect(mainShape(gills(dir).before), dir).toBeNull();
    }
  });
  it("keep the near ones in front of it in profile", () => {
    expect(mainShape(gills("left").before)).not.toBeNull();
  });
  it("stay rooted when a move stretches them", () => {
    const crest = { scaleY: 0.65 };
    rootCrest(tidefinPolished, crest, 0.5);
    expect(crest.scaleY).toBeLessThanOrEqual(0.5 * 1.06);
    const low = { scaleY: 0.4 };
    rootCrest(tidefinPolished, low, 0.5);
    expect(low.scaleY).toBe(0.4);
  });
});
