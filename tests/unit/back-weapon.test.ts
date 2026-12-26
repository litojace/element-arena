import type { CharacterId } from "@arena/shared";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  laidAlong,
  wornWeapon,
} from "../../apps/client/src/champion-redesign/back-weapon";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  creatureSvgRenderer,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { profilePartOrder } from "../../apps/client/src/creature-profile";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { lotusSpot } from "../../apps/client/src/skins/legend-details";
import { shapesOf } from "../../apps/client/src/skins/svg-points";
import { inside } from "./inside-shape";
import { BEATING } from "./beating-wings";
import { drawClassic } from "./classic-cast";
import { LANDMARKS } from "../../apps/client/src/fx-bits/landmarks";
import { fakeRig } from "./fake-rig";
import { isRedrawn } from "./redrawn-mythicals";

vi.mock("phaser", () => ({ default: {} }));
// These tests draw the 2.0 Tidefin beside version 1's.
drawClassic();

const VIEWS = ["down", "left", "right", "up"] as const;
const ARMS = ["armL", "armR"] as const;
const drawn = (
  dir: (typeof VIEWS)[number],
  skin?: string,
  id: CharacterId = "tidefin",
) => {
  const part = creatureSvgRenderer(
    id,
    dir,
    "normal",
    skin ? { skin: `${id}-${skin}` } : null,
  );
  return (name: CreaturePart) => part(name);
};
/** The loop drawn on a back: its cloth, and the middle of its two studs. */
function loopIn(svg: string) {
  // (Marked, so that they are told from every other shape round it.)
  const [before, after] = svg.split(/(?=<g data-loop)/),
    [, cloth] = /fill="(#\w+)"/.exec(after)!,
    at = [...shapesOf(before)].length,
    // Its band, the light on it, then the studs.
    studs = [...shapesOf(before + after)]
      .slice(at + 2, at + 4)
      .map(([[x0, y0], [x1, y1]]): [number, number] => [
        (x0 + x1) / 2,
        (y0 + y1) / 2,
      ]);
  return { cloth, studs };
}
beforeEach(() => useRedesign("tidefin", POLISHED.tidefin!));
afterEach(() => useRedesign("tidefin", null));

describe("Tidefin's weapon on its back", () => {
  // The ribs were drawn to the blade's very edge, over its dark outline.
  it("keeps its ribs inside its outline", () => {
    const svg = drawn("left")("backpiece"),
      ends = (d: string) =>
        [...d.matchAll(/ ([\d.]+) ([\d.]+)(?=M|$)/g)].map(
          ([, x, y]): [number, number] => [+x, +y],
        ),
      blade = /d="(M137 149Q[^"]+Z)"/.exec(svg)![1],
      ribs = ends(/d="(M146 134Q[^"]+)"/.exec(svg)![1]),
      [edge] = [...shapesOf(`<path d="${blade}"/>`)];
    expect(ribs).toHaveLength(3);
    // Half a rib's round end, and half the outline.
    for (const [x, y] of ribs)
      for (let turn = 0; turn < 2 * Math.PI; turn += Math.PI / 8)
        expect(
          inside([x + 2 * Math.cos(turn), y + 2 * Math.sin(turn)], edge),
          `the rib that ends at ${x} ${y}`,
        ).toBe(true);
  });
  it("is its fin-blade in every view, and its arms hold nothing", () => {
    for (const dir of VIEWS) {
      const part = drawn(dir);
      expect(part("backpiece"), dir).toContain('data-held="1"');
      for (const arm of ARMS)
        expect(part(arm), `${dir} ${arm}`).not.toContain("data-held");
    }
  });

  it("hangs by a strap across its torso, which goes where the blade goes", () => {
    for (const dir of VIEWS) {
      expect(drawn(dir)("body"), dir).toContain('data-held="1"');
      expect(drawn(dir, "nova-vanguard")("body"), dir).not.toContain(
        'data-held="1"',
      );
    }
  });

  /** What only the drawing of a costume's own weapon has in it. */
  const RE_FORGED = [
    ["nova-vanguard", "#7fe9ff", "the Riptide blade"],
    ["sky-pirates", "#dfe6ee", "the cutlass"],
    ["hua-yun", "#2a6ad0", "the dragon-boat paddle's eye"],
    ["wa-no-kokoro", "#ff5a4a", "the pinwheel"],
    ["hero-squad", "#c8902a", "the trident"],
  ] as const;
  it.each(RE_FORGED)(
    "is a costume's own in its place: %s (%s)",
    (skin, own) => {
      for (const dir of VIEWS) {
        const part = drawn(dir, skin);
        expect(part("backpiece"), dir).toContain(own);
        expect(part("backpiece"), dir).not.toContain('data-held="1"');
        for (const arm of ARMS)
          expect(part(arm), `${dir} ${arm}`).not.toContain(own);
      }
    },
  );

  // Its surfboard is no weapon: its paw struck with nothing in it.
  it("is still its fin-blade in the surfer's costume", () => {
    for (const dir of VIEWS) {
      const part = drawn(dir, "stars-stripes");
      expect(part("backpiece"), dir).toContain('data-held="1"');
      expect(part("body"), dir).toContain('data-held="1"');
    }
    expect(SKIN_ART["tidefin-stars-stripes"].onPole).toBeUndefined();
  });

  // It hung in the air beside the head, with nothing round it.
  it("has its surfboard strapped to its back in the surfer's costume", () => {
    const BOARD = /rx="8" ry="30"[^>]*rotate\((-?[\d.]+) ([\d.]+) ([\d.]+)\)/;
    for (const dir of VIEWS) {
      const part = drawn(dir, "stars-stripes"),
        board = BOARD.exec(part(dir === "up" ? "scarf" : "wings"))!;
      expect(board, dir).toBeTruthy();
      const [turn, x, y] = board.slice(1).map(Number),
        a = (turn * Math.PI) / 180,
        ends = [-1, 1].map((end): [number, number] => [
          x - end * 24 * Math.sin(a),
          y + end * 24 * Math.cos(a),
        ]);
      const back = [...shapesOf(part("body"))];
      expect(
        ends.filter((at) => back.some((s) => inside(at, s))).length,
        `${dir}: one end on the back`,
      ).toBe(1);
      expect(part("body") + part("scarf"), dir).toContain(
        'data-strap="surfboard"',
      );
      if (dir === "up") expect(part("scarf")).toContain("data-loop");
    }
    useRedesign("tidefin", null);
    expect(drawn("down", "stars-stripes")("body")).not.toContain("data-strap");
  });

  it("strikes without stretching what a costume has on its back", () => {
    const { part, frame, start } = fakeRig("tidefin", {
      skin: "tidefin-stars-stripes",
    });
    const wings = part(/-wings/),
      pose = { skin: { skin: "tidefin-stars-stripes" } };
    frame(50_000, pose);
    start("basic", 50_016);
    for (let now = 50_016; now < 50_500; now += 16) {
      frame(now, pose);
      expect(wings.scaleX, `${now}`).toBeLessThanOrEqual(0.5);
    }
  });

  it("changes nothing of version 1's costumes", () => {
    useRedesign("tidefin", null);
    const held = (skin: string) =>
      ARMS.some((arm) => drawn("down", skin)(arm).includes('data-held="1"'));
    expect(held("hero-squad")).toBe(true);
    expect(held("stars-stripes")).toBe(false);
  });

  // The shafts ran to a point below: a trident's cord hung beside its own, and
  // a pinwheel's stick missed the hub.
  const POLES = Object.keys(SKIN_ART).filter(
    (skin) =>
      skin.startsWith("tidefin-") &&
      SKIN_ART[skin].onPole &&
      // Its ewer is in the paw (redrawn-mythicals.test.ts).
      !isRedrawn(skin),
  );
  it.each(POLES)("has its head on its pole: %s", (skin) => {
    for (const dir of VIEWS) {
      const line = wornWeapon("tidefin", dir, "pole")!;
      const own = drawn(dir, skin.replace("tidefin-", ""))("backpiece");
      const [, x, y] = /<path d="M[-\d.]+ [-\d.]+L([-\d.]+) ([-\d.]+)"/.exec(
        own,
      )!;
      expect([Number(x), Number(y)], dir).toEqual([...line.tip]);
    }
  });

  it("lies over a cape from behind, under the tail", () => {
    const order = profilePartOrder("up", "tidefin"),
      at = (part: CreaturePart) => order.indexOf(part);
    expect(at("backpiece")).toBeGreaterThan(at("scarf"));
    expect(at("tail")).toBeGreaterThan(at("backpiece"));
  });

  // The loop of a costume that carries it closes over it, and stays there.
  it("lies under what a costume carries it by from behind", () => {
    const order = profilePartOrder("up", "tidefin"),
      at = (part: CreaturePart) => order.indexOf(part);
    expect(at("shoulder")).toBeGreaterThan(at("backpiece"));
    expect(at("tail")).toBeGreaterThan(at("shoulder"));
  });

  // They floated on the back, and the pinwheel's stick had no outline.
  it.each(POLES)("has its pole outlined and held by a loop: %s", (skin) => {
    for (const dir of VIEWS) {
      const own = drawn(dir, skin.replace("tidefin-", ""))("backpiece");
      expect(own.includes("data-loop"), dir).toBe(dir === "up");
      const widths = [
        ...own.matchAll(/<path d="M[^"]+" fill="none"[^>]*?width="([\d.]+)"/g),
      ].map(([, width]) => Number(width));
      expect(Math.max(...widths) - Math.min(...widths), dir).toBeGreaterThan(1);
    }
  });

  it("lies the same way round facing left and right", () => {
    for (const on of ["worn", "pole"] as const) {
      const left = wornWeapon("tidefin", "left", on)!,
        right = wornWeapon("tidefin", "right", on)!;
      expect(right.grip).toEqual([200 - left.grip[0], left.grip[1]]);
      expect(right.tip).toEqual([200 - left.tip[0], left.tip[1]]);
    }
  });

  it("lies the same way round from in front and behind", () => {
    for (const on of ["worn", "pole"] as const) {
      const front = wornWeapon("tidefin", "down", on)!,
        behind = wornWeapon("tidefin", "up", on)!;
      expect(behind.grip).toEqual([200 - front.grip[0], front.grip[1]]);
      expect(behind.tip[0]).toBeCloseTo(200 - front.tip[0]);
      expect(behind.tip[1]).toBe(front.tip[1]);
    }
  });

  it("shows its hilt on one side and its tip on the other from the front", () => {
    const { grip, tip } = wornWeapon("tidefin", "down")!;
    // The torso is 128 wide at its armpit: the hilt stands clear of it.
    expect(grip[0]).toBeGreaterThan(130);
    expect(tip[0]).toBeLessThan(65);
  });

  // The owner approved it so (25 Dec): it lay flat, with its handle level.
  it("rises over the shoulder along its handle, from the front and behind", () => {
    for (const dir of ["down", "up"] as const) {
      const [handle] = shapesOf(drawn(dir)("backpiece")),
        heights = handle.map(([, y]) => y),
        sides = handle.map(([x]) => x);
      const rise = Math.max(...heights) - Math.min(...heights),
        run = Math.max(...sides) - Math.min(...sides);
      expect(rise / run, dir).toBeGreaterThan(0.5);
    }
  });

  it("carries the lotus lamp at its hilt in every view", () => {
    for (const [back, side] of [
      [false, 0],
      [false, -1],
      [false, 1],
      [true, 0],
    ] as const)
      expect(lotusSpot({ back, side }).part).toBe("backpiece");
  });

  it("is laid from its grip to its tip", () => {
    const [, x, y, turn, size] = laidAlong(
      "",
      { grip: [10, 10], tip: [10, 0] },
      { grip: [50, 60], tip: [70, 60] },
    )
      .match(
        /translate\(([\d.]+) ([\d.]+)\) rotate\(([\d.-]+)\) scale\(([\d.]+)\)/,
      )!
      .map(Number);
    expect([x, y, turn, size]).toEqual([50, 60, 90, 2]);
  });
});

describe("a strike with it", () => {
  /** The blade's picture and the arm's, through one blow and after it. */
  const blow = (angle: number) => {
    const { part, frame, start } = fakeRig("tidefin");
    const blade = part(/-backpiece$/);
    const at = (now: number) => {
      frame(now, { angle });
      return { x: blade.x as number, y: blade.y as number };
    };
    let now = 50_000;
    for (; now < 50_400; now += 16) at(now);
    const rest = at(now);
    start("basic", now);
    let furthest = 0;
    for (const end = now + 250; now < end; now += 16) {
      const { x, y } = at(now);
      furthest = Math.max(furthest, Math.hypot(x - rest.x, y - rest.y));
    }
    for (const end = now + 1500; now < end; now += 16) at(now);
    const after = at(now);
    return {
      furthest,
      back: Math.hypot(after.x - rest.x, after.y - rest.y),
    };
  };
  it.each([
    ["front", Math.PI / 2],
    ["left", Math.PI],
    ["right", 0],
    ["back", -Math.PI / 2],
  ])("seen from the %s: the paw takes it, then it is back", (_, angle) => {
    const { furthest, back } = blow(angle);
    expect(furthest).toBeGreaterThan(8);
    expect(back).toBeLessThan(2);
  });

  // Its place came out as no number at all on a real Phaser picture, whose
  // scale a copy doesn't have: the drops left from beside the blade (25 Dec).
  it.each([
    ["left", Math.PI, -1],
    ["right", 0, 1],
  ])(
    "facing %s, its drops leave the tip, out past its paw",
    (_, angle, way) => {
      const { rig, part, frame, start } = fakeRig("tidefin");
      const tip = () => rig.partPoint(...LANDMARKS.tidefin.blade)!,
        shoulder = part(/-armR$/);
      frame(50_000, { angle });
      start("basic", 50_016);
      // From the first frame, when the blade is still on its way.
      for (const now of [50_016, 50_032, 50_116]) {
        frame(now, { angle });
        const ahead = (tip().x - 200 - shoulder.x) * way;
        // Its arm is about 15 long, and in the first frame still on its way up.
        expect(ahead, `${now}`).toBeGreaterThan(now === 50_016 ? 20 : 30);
      }
    },
  );
});

/** Every costume that carries something slung on a pole, by its champion. */
const SLUNG = [
  "auralynx-neon-campus",
  "cindrake-hero-squad",
  "cindrake-hua-yun",
  "cindrake-nova-vanguard",
  "cindrake-wa-no-kokoro",
  "glacelle-alma-mexicana",
  "halcyra-hua-yun",
  "halcyra-neon-campus",
  "lumoth-hero-squad",
  "mossloth-stars-stripes",
  "mossloth-sun-dynasty",
  "mystowl-hero-squad",
  "mystowl-stars-stripes",
  "mystowl-wa-no-kokoro",
  "pangrove-neon-campus",
  "pangrove-starlight-idol",
  "pangrove-wa-no-kokoro",
  "pyranda-hero-squad",
  "pyranda-hua-yun",
  "shadopus-hero-squad",
  "shadopus-hua-yun",
  "shadopus-neon-campus",
  "voltkit-alma-mexicana",
  "wombolder-hero-squad",
];
// Poles, sticks and a hammer lay on the back with nothing holding them.
describe("what the other champions carry slung on their back", () => {
  /** Plain leather, the same on every costume at first. */
  const LEATHER = "#b0703c";
  it.each(SLUNG)("is held by a loop from behind: %s", (skin) => {
    const id = skin.split("-")[0] as CharacterId;
    const costume = skin.slice(id.length + 1);
    const loops = () => {
      const svg = drawn("up", costume, id)("scarf");
      return [...svg.matchAll(/data-loop/g)].length;
    };
    expect(loops(), "version 1").toBe(0);
    useRedesign(id, POLISHED[id]!);
    try {
      expect(loops(), "2.0").toBe(1);
      expect(drawn("down", costume, id)("body")).not.toContain("data-loop");
      const part = drawn("up", costume, id);
      const { cloth, studs } = loopIn(part("scarf"));
      expect(cloth).not.toBe(LEATHER);
      // (A shell, a boulder, moss or leaf scales are the back itself.)
      const beats = BEATING.includes(id),
        layer = [...shapesOf(part("wings"))],
        wings = beats ? layer : [],
        torso = [...shapesOf(part("body")), ...(beats ? [] : layer)];
      for (const stud of studs) {
        const at = stud.map(Math.round).join();
        expect(
          torso.some((s) => inside(stud, s)),
          `${at} on it`,
        ).toBe(true);
        expect(
          wings.some((s) => inside(stud, s)),
          `${at} on a wing`,
        ).toBe(false);
      }
    } finally {
      useRedesign(id, null);
    }
  });
});
