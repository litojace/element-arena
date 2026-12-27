import { CHARACTERS, type CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { astrabunPolished } from "../../apps/client/src/champion-redesign/plush/astrabun";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { tidefinPolished } from "../../apps/client/src/champion-redesign/plush/tidefin";
import {
  type Redesign,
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
/** Both arms hang at rest (the owner, 25 Dec); a cast lifts them (redesign-limbs). */
const HANG: readonly CharacterId[] = [
  "wombolder",
  "cindrake",
  "coilemur",
  "pangrove",
  "voltkit",
  "lumoth",
  "auralynx",
  // Its blade is on its back (back-weapon.test.ts).
  "tidefin",
  // Its fist hangs round the mallet (the owner, 26 Dec).
  "astrabun",
];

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
  // What is shaded inside an outline is clipped to it: no part of the shape.
  const shading = /<g clip-path=[^>]*>.*?<\/g>/gs;
  const outline = points(layer.replace(held, "").replace(shading, ""));
  const [x, y] = redesignPivot(id, "left", "armR") ?? [105, 126];
  // The body's parts are drawn at 0.86 about the feet (creature-design FRAME).
  const shoulder = [100 + (x - 100) * 0.86, 172 + (y - 172) * 0.86];
  // The paw a cast comes from; a hand on the hip is nearer than its elbow.
  const paw = POLISHED[id]!.castHand?.left;
  const reach = ([px, py]: readonly number[]) =>
    Math.hypot(px - shoulder[0], py - shoulder[1]);
  if (!outline.length) throw new Error(`${id}: no near arm in profile`);
  return {
    hand: paw
      ? [100 + (paw.at[0] - 100) * 0.86, 172 + (paw.at[1] - 172) * 0.86]
      : outline.reduce((far, p) => (reach(p) > reach(far) ? p : far)),
    shoulder,
    elbowX: Math.max(...outline.map(([px]) => px)),
  };
}

describe("a redesigned champion's arm in profile", () => {
  it.each(HANG)("%s: hangs, the hand under the shoulder", (id) => {
    useRedesign(id, POLISHED[id]!);
    const { hand, shoulder } = nearArm(id);
    expect(Math.abs(hand[0] - shoulder[0])).toBeLessThan(10);
    expect(hand[1]).toBeGreaterThan(shoulder[1] + 18);
  });

  it.each(IDS.filter((id) => !NO_ELBOW.includes(id) && !HANG.includes(id)))(
    "%s: the hand is in front of the elbow and the shoulder",
    (id) => {
      useRedesign(id, POLISHED[id]!);
      const { hand, shoulder, elbowX } = nearArm(id);
      expect(hand[0]).toBeLessThan(elbowX - 12);
      expect(hand[0]).toBeLessThan(shoulder[0] - 5);
    },
  );

  /** The near arm's turn in profile (a positive one lowers what is in front). */
  const turned = (
    design: Redesign,
    rotation: number,
    pose: { casting?: boolean; fallen?: number; lean?: number },
  ) => {
    const arm = () => ({ x: 0, rotation, scaleY: 1 });
    const arms = { armL: arm(), armR: arm() };
    swingLimbs(design, arms, "left", {
      casting: false,
      fallen: 0,
      lean: 0,
      ...pose,
    });
    return arms.armR.rotation;
  };
  const TURNS = [-2, -0.7, 0, 0.7, 2];
  const PROPS = [["astrabun", astrabunPolished]] as const;

  it.each(PROPS)(
    "%s: strikes with the prop raised, however far it leans",
    (_, d) => {
      for (const turn of TURNS)
        for (const lean of [-0.1, 0, 0.2, 0.5])
          expect(
            turned(d, turn, { casting: true, lean }) + lean,
            `turn ${turn}, lean ${lean}`,
          ).toBeLessThan(-0.05);
    },
  );

  it.each(PROPS)("%s: falls with the prop going down", (_, d) => {
    for (const turn of TURNS)
      expect(turned(d, turn, { fallen: 0.75 })).toBeGreaterThanOrEqual(0.75);
  });

  it.each(PROPS)("%s: walks with the prop within its range", (_, d) => {
    const [up, down] = d.propArm!.sideRange!;
    for (const turn of TURNS) {
      expect(turned(d, turn, {})).toBeGreaterThanOrEqual(-up);
      expect(turned(d, turn, {})).toBeLessThanOrEqual(down);
      // A dash leans the whole body, the prop with it.
      expect(turned(d, turn, { lean: 0.4 }) + 0.4).toBeLessThanOrEqual(down);
    }
  });

  it.each(IDS.filter((id) => !NO_ELBOW.includes(id)))(
    "%s: never strikes with the hand behind the shoulder",
    (id) => {
      useRedesign(id, POLISHED[id]!);
      const { hand, shoulder } = nearArm(id);
      const [dx, dy] = [hand[0] - shoulder[0], hand[1] - shoulder[1]];
      for (const turn of TURNS) {
        // Facing left, a positive turn (back) is counterclockwise.
        const back = turned(POLISHED[id]!, turn, { casting: true });
        const x = dx * Math.cos(back) + dy * Math.sin(back);
        expect(x, `turn ${turn}`).toBeLessThan(2);
      }
    },
  );
});

it("Halcyra spreads its wing back in a side-on strike, like today", () => {
  const swing = POLISHED.halcyra!.limbSwing!;
  expect(swing(1.6, { up: 1, casting: true, lateral: true })).toBeGreaterThan(
    0.6,
  );
});

it("Sunbara's paw is never raised out of sight under its chin in profile", () => {
  const swing = POLISHED.sunbara!.limbSwing!;
  for (const turn of [-2, -1, 1, 2])
    for (const casting of [true, false])
      expect(
        Math.abs(swing(turn, { up: 1, casting, lateral: true })),
      ).toBeLessThan(0.45);
});

it("Pyranda's paw stays in sight in a side-on cheer, and strikes as far as ever", () => {
  const swing = POLISHED.pyranda!.limbSwing!;
  for (const turn of [-2, -1, 1, 2]) {
    const pose = { up: 1, lateral: true } as const;
    expect(Math.abs(swing(turn, { ...pose, casting: false }))).toBeLessThan(
      0.45,
    );
    expect(swing(turn, { ...pose, casting: true })).toBeLessThan(-0.6);
  }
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
