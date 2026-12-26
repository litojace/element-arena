import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { duskveilSleeves } from "../../apps/client/src/champion-redesign/duskveil-dress";
import { definitions } from "../../apps/client/src/champion-redesign/kit";
import { ARM_POSES } from "../../apps/client/src/champion-redesign/plush/arm-poses";
import { armShape } from "../../apps/client/src/champion-redesign/plush/arm-shape";
import { glacellePolished } from "../../apps/client/src/champion-redesign/plush/glacelle";
import {
  raisedSleeve,
  restingSleeves,
  spineSleeve,
} from "../../apps/client/src/champion-redesign/plush/sleeve";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import {
  useRedesign,
  type ArmPose,
  type RedesignView,
  type Sleeve,
} from "../../apps/client/src/champion-redesign/registry";
import { sunbaraSleeves } from "../../apps/client/src/champion-redesign/sunbara-dress";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { drawOlder } from "./older-drawing";
import { isTailored } from "./redrawn-mythicals";

const SLEEVE: Sleeve = {
  front: "#884422",
  cloth: "#995533",
  ink: "#221100",
  trim: "#ffcc44",
  cut: "fitted",
};
const CUTS = ["fitted", "wide"] as const;

/** A kit that notes each piece of cloth and its outline as it is sewn. */
function sewingKit() {
  const pieces: { cloth: number[][]; outline: number[][] }[] = [];
  const points = (d: string) =>
    [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [+x, +y]);
  const kit = definitions("t");
  return {
    pieces,
    kit: {
      ...kit,
      form(...args: Parameters<typeof kit.form>) {
        const [cloth, , , { outline = cloth } = {}] = args;
        pieces.push({ cloth: points(cloth), outline: points(outline) });
        return kit.form(...args);
      },
    },
  };
}
type Kit = ReturnType<typeof sewingKit>["kit"];
/** Every way a sleeve is cut, on the arm at the viewer's right or the near one. */
const SEWN: Record<string, (k: Kit, dir: RedesignView, s: Sleeve) => void> = {
  "on a spine": (k, dir, s) =>
    dir === "left"
      ? spineSleeve(k, s, ARM_POSES.voltkit.side.spine, "arm", {
          lies: "across",
          starts: ARM_POSES.voltkit.side.starts,
        })
      : spineSleeve(k, s, ARM_POSES.voltkit.front.spine, "arm", {
          lies: "grown",
        }),
  "on folded arms": (k, dir, s) => restingSleeves(k, dir, s, { armR: "" }),
  "on Sunbara": (k, dir, s) => sunbaraSleeves(k, dir, s, { armR: "" }),
};
const apart = ([ax, ay]: number[], [bx, by]: number[]) =>
  Math.hypot(ax - bx, ay - by);
/** Under the chin, and as far down as a shoulder goes. */
const CHIN = 116,
  SHOULDER = 122;

describe.each(Object.entries(SEWN))("a sleeve %s", (_, sew) => {
  it.each(CUTS)("is one with the garment from the front (%s)", (cut) => {
    const { kit, pieces } = sewingKit();
    sew(kit, "down", { ...SLEEVE, cut });
    const { outline } = pieces.at(-1)!;
    const [neck, armpit] = [outline[0], outline.at(-1)!];
    expect(neck[1], "its line comes from the neck").toBeLessThan(CHIN);
    expect(armpit[1], "and ends at the armpit").toBeGreaterThan(SHOULDER);
    expect(
      apart(neck, armpit),
      "with none across the shoulder",
    ).toBeGreaterThan(12);
  });

  it.each(CUTS)("has no line round its shoulder from the side (%s)", (cut) => {
    const { kit, pieces } = sewingKit();
    sew(kit, "left", { ...SLEEVE, cut });
    const { cloth, outline } = pieces.at(-1)!;
    for (const end of [outline[0], outline.at(-1)!])
      expect(end[1], "both its lines start below").toBeGreaterThan(CHIN + 3);
    expect(
      Math.min(...cloth.map(([, y]) => y)),
      "its cloth goes on up under the chin",
    ).toBeLessThan(CHIN);
  });
});

it("Duskveil's sleeve has no line from the armpit up to the neck", () => {
  const { kit, pieces } = sewingKit();
  duskveilSleeves(kit, "down", SLEEVE, { armL: "", armR: "" });
  for (const { outline } of pieces)
    expect(apart(outline[0], outline.at(-1)!)).toBeGreaterThan(12);
});

/** The colors only a sewn-on sleeve strokes: its seam's. */
const seamColors = (sew: (kit: Kit, sleeve: Sleeve) => string) => {
  const strokes = (seam: boolean) =>
    [
      ...sew(sewingKit().kit, { ...SLEEVE, seam }).matchAll(/stroke="(#\w+)"/g),
    ].map(([, color]) => color);
  const plain = strokes(false);
  return new Set(strokes(true).filter((color) => !plain.includes(color)));
};
it.each<[string, (kit: Kit, sleeve: Sleeve) => string]>([
  [
    "at rest",
    (kit, sleeve) =>
      Object.values(restingSleeves(kit, "down", sleeve, { armR: "" })).join(""),
  ],
  // Raised in profile, a shirt's sleeve lies on the vest over the shirt.
  ["raised", raisedSleeve],
])(
  "a seam at the armhole is a thin line in darker cloth, never the ink (%s)",
  (_, sew) => {
    const seam = seamColors(sew);
    expect(seam.size).toBe(1);
    expect([...seam][0]).not.toBe(SLEEVE.ink);
  },
);

it("a near sleeve's seam goes round its whole shoulder, for when it swings", () => {
  const { spine, starts } = ARM_POSES.mossloth.side;
  const { armhole = "" } = armShape(spine, "across", starts, "hem");
  expect(armhole.match(/M/g)).toHaveLength(1);
});

describe("Glacelle's fins out of a garment", () => {
  const INK = "#1f5480";
  const fins = (
    dir: RedesignView,
    sleeve: Sleeve | null,
    sleeveless: string | null = null,
  ) => {
    const { layers } = glacellePolished.draw({
      id: "glacelle",
      dir,
      prefix: "t",
      palette: { ...glacellePolished.palette!, dark: INK },
      skin: null,
      replaced: "",
      arms: "",
      leftNear: false,
      nearEarInFront: false,
      sleeve,
      sleeveless,
      eye: () => "",
    } as unknown as Parameters<typeof glacellePolished.draw>[0]);
    return `${layers.armL}${layers.armR}`;
  };
  /** Lines that thin to nothing on the body: filled with the ink. */
  const melts = (svg: string) => svg.includes(`fill="${INK}"`);

  it.each(["down", "left", "up"] as const)(
    "end at its armholes, not on its cloth (%s)",
    (dir) => {
      expect(melts(fins(dir, null)), "they melt into the bare body").toBe(true);
      expect(melts(fins(dir, SLEEVE))).toBe(false);
      expect(melts(fins(dir, null, "#294553"))).toBe(false);
    },
  );
});

it("Pyranda's raised arm is whole over a jacket, with its seam round it", () => {
  useRedesign("pyranda", POLISHED.pyranda!);
  const raised = (skin: string | null) =>
    creatureLayers(
      "pyranda",
      "left",
      "normal",
      skin ? { skin } : null,
      false,
      "raised",
    ).layers.armR;
  const seam = /stroke-width="1\.1"/;
  expect(raised(null)).not.toMatch(seam);
  expect(raised("pyranda-wayfarer")).toMatch(seam);
  useRedesign("pyranda", null);
});

describe.each([
  ["cindrake-volcano-forge", "a smith's apron"],
  ["auralynx-stained-glass", "a tabard of glass"],
  ["voltkit-wayfarer", "a field jacket"],
  ["cindrake-wayfarer", "a field jacket"],
  ["auralynx-wayfarer", "a field jacket"],
  ["lumoth-wayfarer", "a field jacket"],
  ["terradon-wayfarer", "a field jacket"],
  ["coilemur-wayfarer", "a field jacket"],
  ["wombolder-wayfarer", "a field jacket"],
  ["pangrove-wayfarer", "a field jacket"],
  ["voltkit-abyssal-expedition", "a diving suit"],
  ["cindrake-abyssal-expedition", "a diving suit"],
  ["auralynx-abyssal-expedition", "a diving suit"],
  ["lumoth-abyssal-expedition", "a diving suit"],
  ["terradon-abyssal-expedition", "a diving suit"],
  ["coilemur-abyssal-expedition", "a diving suit"],
  ["wombolder-abyssal-expedition", "a diving suit"],
  ["pangrove-abyssal-expedition", "a diving suit"],
] as const)("a bare arm out of %s, %s", (skin) => {
  const id = skin.split("-")[0] as CharacterId;
  // As before a tailored costume of its own, whose sleeves the kit cuts.
  if (isTailored(skin)) drawOlder(skin);
  afterEach(() => useRedesign(id, null));
  /** The near arm in profile, over the garment's front. */
  const near = (skinWorn: string | null, arms: ArmPose) => {
    const { layers, defs } = creatureLayers(
      id,
      "left",
      "normal",
      skinWorn ? { skin: skinWorn } : null,
      false,
      arms,
    );
    return { arm: layers.armR!, defs };
  };
  /** The arm's coat fades out at the shoulder, into the bare body. */
  const fades = (worn: string | null) =>
    /id="[^"]*-raised"(?:(?!<\/linear).)*stop-opacity="0"/s.test(
      near(worn, "raised").defs,
    );
  const SEAM = /stroke-width="(1\.1|2\.2)"/;

  it("is whole at the armhole when raised, not see-through", () => {
    useRedesign(id, POLISHED[id]!);
    expect(fades(null)).toBe(true);
    expect(fades(skin)).toBe(false);
  });

  it("has a coat of its own over the cloth at rest", () => {
    useRedesign(id, POLISHED[id]!);
    const clear = (worn: string | null) =>
      /<path d="[^"]+" fill="none" stroke="none"/.test(near(worn, "rest").arm);
    expect(clear(null), "the bare body's shows at its shoulder").toBe(true);
    expect(clear(skin)).toBe(false);
  });

  it.each(["rest", "raised"] as const)(
    "has the garment's seam round it (%s)",
    (arms) => {
      useRedesign(id, POLISHED[id]!);
      expect(near(null, arms).arm).not.toMatch(SEAM);
      expect(near(skin, arms).arm).toMatch(SEAM);
    },
  );
});
