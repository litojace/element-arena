import type { CharacterId } from "@arena/shared";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { raisedArmFits } from "../../apps/client/src/animation/assets";
import { lookDrawings } from "../../apps/client/src/animation/rig-drawings";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import {
  raisedArmsOf,
  useRedesign,
} from "../../apps/client/src/champion-redesign/registry";
import {
  creatureSvgRenderer,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { profilePartOrder } from "../../apps/client/src/creature-profile";
import { freePaw } from "../../apps/client/src/skins/free-paw";
import { RAIN } from "../../apps/client/src/skins/modern-rain";
import { drawClassic } from "./classic-cast";
import { fakeRig } from "./fake-rig";

vi.mock("phaser", () => ({ default: {} }));
drawClassic();

/** Champions that keep dry under something on a stick (Rainy Day). */
const IDS = (Object.keys(RAIN) as CharacterId[]).filter((id) =>
  ["umbrella", "leaf", "toadstool"].includes(RAIN[id].keep),
);
const VIEWS = ["down", "left", "right", "up"] as const;
type View = (typeof VIEWS)[number];
const STICK = 'stroke="#7a5a3a"';
const drawn = (id: CharacterId, dir: View, part: CreaturePart) =>
  creatureSvgRenderer(id, dir, "normal", { skin: `${id}-rainy-day` })(part);
const sideOf = (dir: View) => ({
  back: dir === "up",
  side: dir === "left" ? -1 : dir === "right" ? 1 : 0,
});

beforeEach(() => IDS.forEach((id) => useRedesign(id, POLISHED[id]!)));
afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

/** The stick's two ends in the picture, its butt last. */
function stickOf(svg: string) {
  const [, turn, cx, cy, x, top, foot] =
    /rotate\((-?[\d.]+) (-?[\d.]+) (-?[\d.]+)\)"><path d="M(-?[\d.]+) (-?[\d.]+)V(-?[\d.]+)"/
      .exec(svg)!
      .map(Number);
  const a = (turn * Math.PI) / 180;
  const at = (y: number) =>
    [
      cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
      cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a),
    ] as const;
  return { top: at(top), butt: at(foot) };
}

describe("an umbrella, a leaf or a toadstool on a stick", () => {
  // It was slung on the back: with a paw up in a cheer nothing held it.
  it.each(IDS)("%s holds it in its free paw in every view", (id) => {
    for (const dir of VIEWS) {
      const { arm, at } = freePaw({ id, ...sideOf(dir) });
      for (const other of ["body", "wings", "scarf", "backpiece"] as const)
        expect(drawn(id, dir, other), `${dir} ${other}`).not.toContain(STICK);
      const svg = drawn(id, dir, arm);
      expect(svg, dir).toContain(STICK);
      const { top, butt } = stickOf(svg),
        long = Math.hypot(top[0] - butt[0], top[1] - butt[1]),
        across = (p: readonly [number, number]) =>
          ((top[0] - butt[0]) * (p[1] - butt[1]) -
            (top[1] - butt[1]) * (p[0] - butt[0])) /
          long;
      // Through the fist, its butt out below it.
      expect(Math.abs(across(at)), dir).toBeLessThan(1);
      expect(butt[1] - at[1], dir).toBeGreaterThan(3);
    }
  });

  it.each(IDS)("%s: that arm has no raised drawing, the other does", (id) => {
    for (const dir of ["down", "left"] as const) {
      const { arm } = freePaw({ id, ...sideOf(dir) });
      expect(raisedArmFits(id, dir, arm, drawn(id, dir, arm))).toBe(false);
    }
    expect(raisedArmFits(id, "down", "armR", "")).toBe(true);
  });

  // The unused drawing, its umbrella swung to the floor, widened the crop
  // and the frame every fighter in the Plaza is painted in.
  it.each(IDS)("%s: no raised drawing of it is measured", (id) => {
    const drawings = (skin?: string) =>
      lookDrawings({ key: id, id, look: skin ? { skin } : null }).find(
        ({ dir, part }) => dir === "down" && part === "armL",
      )!.draw.length;
    expect(drawings(`${id}-rainy-day`)).toBe(1);
    if (raisedArmsOf(id, "down").includes("armL")) expect(drawings()).toBe(2);
  });
});

describe("what it is held up by", () => {
  /** How far each arm swings from its rest in a move (radians). */
  const most = (
    id: CharacterId,
    angle: number,
    move: "victory" | "wave" | "basic",
    skin?: string,
  ) => {
    const look = skin ? { skin } : undefined;
    const { part, frame, start } = fakeRig(id, look);
    const pose = { angle, skin: look };
    const arms = { armL: part(/-armL/), armR: part(/-armR/) };
    frame(50_000, pose);
    start(move, 50_016);
    const top = { armL: 0, armR: 0 };
    for (let now = 50_016; now < 52_500; now += 16) {
      frame(now, pose);
      for (const arm of ["armL", "armR"] as const)
        top[arm] = Math.max(top[arm], Math.abs(arms[arm].rotation as number));
    }
    return top;
  };
  const FACING = { front: Math.PI / 2, side: Math.PI };
  it.each(IDS)("%s keeps that paw low, and moves the other as ever", (id) => {
    for (const [view, angle] of Object.entries(FACING))
      for (const move of ["victory", "wave", "basic"] as const) {
        const bare = most(id, angle, move),
          held = most(id, angle, move, `${id}-rainy-day`),
          at = `${view} ${move}`;
        expect(held.armL, at).toBeLessThan(0.25);
        expect(held.armR, at).toBeCloseTo(bare.armR, 1);
        // The strike swung it wide: what it held would have tipped over.
        if (move === "basic") expect(bare.armL, at).toBeGreaterThan(0.4);
      }
  });
});

describe("the far arm in profile", () => {
  // With the far arm furthest back, the blade on the far hip lay over its paw.
  it("closes over the machete on Pangrove's far hip", () => {
    const BLADE = 'fill="#c9d0da"';
    useRedesign("pangrove", POLISHED.pangrove!);
    const render = creatureSvgRenderer("pangrove", "left", "normal", {
      skin: "pangrove-sky-pirates",
    });
    const claws = /<path d="([^"]+)" fill="none"/.exec(
      creatureSvgRenderer("pangrove", "left", "normal", null)("armL"),
    )![1];
    expect(render("wings")).not.toContain(BLADE);
    const arm = render("armL");
    expect(arm).toContain(BLADE);
    expect(arm.indexOf(claws)).toBeGreaterThan(arm.indexOf(BLADE));
  });

  // The stick lay over Terradon's shell and Lumoth's near wing.
  it("is behind what is on the back, but in front of a ring round it", () => {
    const under = (id: CharacterId, part: CreaturePart) => {
      const order = profilePartOrder("left", id);
      return order.indexOf("armL") < order.indexOf(part);
    };
    useRedesign("auralynx", POLISHED.auralynx!);
    for (const id of IDS)
      for (const part of ["tail", "wings", "backpiece"] as const)
        expect(under(id, part), `${id} ${part}`).toBe(true);
    expect(under("auralynx", "wings")).toBe(false);
    for (const id of [...IDS, "auralynx"] as const) {
      useRedesign(id, null);
      expect(under(id, "wings"), `${id}, version 1`).toBe(false);
    }
  });
});
