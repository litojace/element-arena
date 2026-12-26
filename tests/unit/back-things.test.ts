import { measuredBox } from "../../apps/client/src/animation/rig-bounds";
import { carriedLayer } from "../../apps/client/src/art/creature-part-order";
import { afterEach, describe, expect, it } from "vitest";
import { FIGHTER_IDS } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  creatureLayers,
  frontPartOrder,
  skinPieceLayer,
} from "../../apps/client/src/creature-design";
import { drape } from "../../apps/client/src/skins/drape";
import { shapesOf } from "../../apps/client/src/skins/svg-points";
import { UNDER } from "../../apps/client/src/skins/rare-fashion";
import { BEATING } from "./beating-wings";
import { drawClassic } from "./classic-cast";
import { inside } from "./inside-shape";
import { drawOlder } from "./older-drawing";

drawClassic();
const CARRIED = [
  ["mossloth", "hon-viet", "scroll"],
  ["mossloth", "hero-squad", "clock"],
  ["wombolder", "hon-viet", "gui"],
  ["halcyra", "nova-vanguard", "vane"],
  ["halcyra", "wa-no-kokoro", "bow"],
  ["lumoth", "nova-vanguard", "lamp"],
  ["mystowl", "nova-vanguard", "projector"],
  ["auralynx", "alma-mexicana", "violin"],
  ["halcyra", "arirang", "drum"],
  ["mossloth", "alma-mexicana", "basket"],
  ["pangrove", "hua-yun", "basket"],
  ["sunbara", "alma-mexicana", "tray"],
  ["voltkit", "stars-stripes", "jetpack"],
] as const;
/** Straps across a thing, studded down on both sides of it. */
const STRAPPED_ACROSS = CARRIED.filter(([, , thing]) =>
  ["violin", "basket", "jetpack"].includes(thing),
);
type Champion = (typeof CARRIED)[number][0];
/** Where a champion stands. */
const FLOOR = 172;
/** What a skin carries (`slungProp`). */
const CARRIED_THING = /data-prop="([^"]+)"/g;
/** The stud at each end of a strap (carry-strap.ts). */
const STUD = /<circle cx="([\d.]+)" cy="([\d.]+)" r="1\.3" fill="#f3c15a"/g;
/** Worn in front, over the body. */
const IN_THE_SASH = ["lumoth-wa-no-kokoro: uchiwa"];
/** Where the shell on its moss ends in profile, facing left. */
const SHELL_ENDS = 146;
const VIEWS = ["down", "left", "up"] as const;
afterEach(() => FIGHTER_IDS.forEach((id) => useRedesign(id, null)));

const drawn = (id: Champion, collection: string, dir: (typeof VIEWS)[number]) =>
  Object.values(
    creatureLayers(id, dir, "normal", { skin: `${id}-${collection}` }).layers,
  ).join("");
const ties = (svg: string) => (svg.match(/data-(loop|strap)=/g) ?? []).length;

describe("what a costume carries on its back or at its hip", () => {
  drawOlder(
    "halcyra-nova-vanguard",
    "lumoth-nova-vanguard",
    "mystowl-nova-vanguard",
  );

  it.each(CARRIED)("%s %s: the %s is tied on", (id, collection) => {
    useRedesign(id, POLISHED[id]!);
    expect(ties(drawn(id, collection, "up"))).toBeGreaterThan(0);
  });

  it.each(CARRIED)("%s %s: version 1 keeps its drawing", (id, collection) => {
    for (const dir of VIEWS)
      expect(ties(drawn(id, collection, dir)), dir).toBe(0);
  });

  // The film of a match, 26 Dec: a violin and a basket of tea lay on a back
  // with nothing round them.
  it.each(STRAPPED_ACROSS)(
    "%s %s: the strap round the %s ends on its back, clear of its wings",
    (id, collection) => {
      useRedesign(id, POLISHED[id]!);
      const { layers } = creatureLayers(id, "up", "normal", {
          skin: `${id}-${collection}`,
        }),
        [, strap] = layers.scarf.split("data-strap="),
        studs = [...strap!.matchAll(STUD)].map(([, x, y]): [number, number] => [
          Number(x),
          Number(y),
        ]),
        on = (part: "wings" | "body", at: [number, number]) =>
          [...shapesOf(layers[part])].some((shape) => inside(at, shape));
      expect(studs).toHaveLength(2);
      for (const stud of studs) {
        const at = `at ${stud}`,
          // Pangrove's scales and Mossloth's moss are the back itself.
          grown = id === "pangrove" || id === "mossloth";
        expect(on("body", stud) || (grown && on("wings", stud)), at).toBe(true);
        if (BEATING.includes(id)) expect(on("wings", stud), at).toBe(false);
      }
    },
  );

  it("shows the strap round Pangrove's tea basket from the side too", () => {
    useRedesign("pangrove", POLISHED.pangrove!);
    for (const dir of ["left", "right"] as const) {
      const { layers } = creatureLayers("pangrove", dir, "normal", {
        skin: "pangrove-hua-yun",
      });
      expect(layers.wings, dir).toContain('data-strap="basket"');
    }
  });

  it("keeps Mystowl's projector above its feet in every view", () => {
    useRedesign("mystowl", POLISHED.mystowl!);
    for (const dir of VIEWS) {
      const svg = drawn("mystowl", "nova-vanguard", dir),
        [, y, height] = / y="([\d.]+)"[^>]*height="([\d.]+)"[^>]*fill="#b8862a"/
          .exec(svg)!
          .map(Number);
      expect(y + height, dir).toBeLessThan(FLOOR);
    }
  });

  // Account 2, 25 Dec: a wave lifted the wing and left them in the air.
  it("draws Mystowl's star map and projector on the wing that carries them", () => {
    useRedesign("mystowl", POLISHED.mystowl!);
    for (const dir of [...VIEWS, "right"] as const) {
      const { layers } = creatureLayers("mystowl", dir, "normal", {
        skin: "mystowl-nova-vanguard",
        stage: 3,
      });
      const holding = (piece: string) =>
        Object.entries(layers)
          .filter(([, svg]) => svg.includes(piece))
          .map(([part]) => part);
      expect(holding('data-strap="projector"'), dir).toEqual(["wings"]);
      expect(holding('fill="#b8862a"'), dir).toEqual(["wings"]);
    }
  });

  it("leaves Mossloth's snail in sight beside the scroll, tied to the moss", () => {
    useRedesign("mossloth", POLISHED.mossloth!);
    const svg = drawn("mossloth", "hon-viet", "left"),
      // The scroll's top roller, and the end of the snail's shell on the moss.
      [, roller] = /data-prop="scroll"><rect x="[\d.]+"[^>]*><rect x="([\d.]+)"/
        .exec(svg)!
        .map(Number);
    expect(roller).toBeGreaterThan(SHELL_ENDS);
    expect(ties(svg)).toBeGreaterThan(0);
  });

  it("shows the moon on Mossloth's pillow beside its hanging arm", () => {
    useRedesign("mossloth", POLISHED.mossloth!);
    const look = { skin: "mossloth-neon-campus" },
      { layers } = creatureLayers("mossloth", "down", "normal", look),
      // The pillow's own scale, about its middle, and its moon's left edge.
      [, middle, , scale] =
        /translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)/.exec(
          layers[carriedLayer("mossloth")],
        )!,
      [x, , width] = measuredBox("mossloth", "down", "armR", look)!;
    expect(Number(middle) - 7 * Number(scale)).toBeGreaterThan(x + width);
  });

  it("leaves a hem before the legs", () => {
    useRedesign("coilemur", POLISHED.coilemur!);
    const layerOf = (svg: string) =>
      skinPieceLayer("coilemur", "body", UNDER + svg, "down");
    expect(layerOf(drape("<path/>"))).toBe("body");
    expect(layerOf("<path/>")).toBe("backpiece");
  });

  it("ties Pangrove's paper lantern round its tail", () => {
    const lantern = (dir: (typeof VIEWS)[number]) =>
      creatureLayers("pangrove", dir, "normal", {
        skin: "pangrove-lantern-night",
      }).layers.tail;
    for (const dir of VIEWS) expect(ties(lantern(dir)), dir).toBe(0);
    useRedesign("pangrove", POLISHED.pangrove!);
    for (const dir of VIEWS) expect(ties(lantern(dir)), dir).toBe(1);
  });
});

describe("what the costumes the game draws carry on the back", () => {
  // A redesigned one's arms come out from under the torso, so what lay on the
  // torso's layer crossed a sleeve held out, which version 1's never did.
  it("is behind the arms from the front, on every champion", () => {
    FIGHTER_IDS.forEach((id) => useRedesign(id, POLISHED[id]!));
    const over = CHAMPION_SKINS.flatMap(({ id, champion }) => {
      const { layers } = creatureLayers(champion, "down", "normal", {
          skin: id,
        }),
        order = frontPartOrder(champion),
        // Mystowl's wings are its arms.
        arm = order.indexOf(champion === "mystowl" ? "wings" : "armL");
      return (
        order
          .slice(arm + 1, order.indexOf("body") + 1)
          // On an arm's own layer it is in the paw, and goes with it.
          .filter((part) => part !== "armR")
          .flatMap((part) => [...layers[part].matchAll(CARRIED_THING)])
          .map(([, thing]) => `${id}: ${thing}`)
          .filter((worn) => !IN_THE_SASH.includes(worn))
      );
    });
    expect([...new Set(over)]).toEqual([]);
  });
});
