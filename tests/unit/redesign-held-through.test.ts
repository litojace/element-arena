import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { ARM_POSES } from "../../apps/client/src/champion-redesign/plush/arm-poses";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  creatureSvgRenderer,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { armSeat, buttBelow } from "../../apps/client/src/skins/arm-seat";
import { drawClassic } from "./classic-cast";

// The game draws the 2.0 champions; these tests put them beside version 1's.
drawClassic();

type View = "down" | "left" | "right" | "up";
const part = (
  id: CharacterId,
  dir: View,
  skin: string,
  name: CreaturePart,
  pose?: "raised",
) =>
  creatureSvgRenderer(
    id,
    dir,
    "normal",
    { skin: `${id}-${skin}` },
    false,
    pose,
  )(name);
const polish = (id: CharacterId) => useRedesign(id, POLISHED[id]!);
afterEach(() => {
  for (const id of Object.keys(POLISHED) as CharacterId[])
    useRedesign(id, null);
});

/** Where the paw's own shape starts in an arm's drawing. */
const pawAt = (arm: string) => arm.search(/fill="url\(#[^"]*-new-/);

/** What only the held thing's drawing has in it, by champion and skin. */
const HELD = [
  ["voltkit", "hua-yun", "#c8a05a", "the firecrackers' stick"],
  ["tidefin", "nova-vanguard", "#7fe9ff", "the Riptide blade"],
  ["tidefin", "sky-pirates", "#dfe6ee", "the cutlass"],
  ["lumoth", "sky-pirates", "#7a5a3a", "the lantern's pole"],
  ["lumoth", "sky-pirates", "#5a3a1a", "the moth on the lantern"],
  ["lumoth", "neon-campus", "#8ab4d8", "the camera"],
  ["lumoth", "stars-stripes", "#ffb3cf", "the milkshake"],
  ["lumoth", "hua-yun", "#5a8ad0", "the bowl"],
  ["coilemur", "neon-campus", "#7dff8a", "the robot"],
  ["coilemur", "hua-yun", "#ff8ab8", "the silk ball"],
  ["wombolder", "neon-campus", "#9fd8a8", "the watering can"],
  ["wombolder", "stars-stripes", "#8a4a24", "the football"],
  ["wombolder", "hua-yun", "#c8823a", "the ball"],
  ["terradon", "neon-campus", "#f07a24", "the basketball"],
  ["cindrake", "neon-campus", "#c8956a", "the flask"],
  ["pyranda", "neon-campus", "#7ad0ff", "the cake's candle"],
  ["sunbara", "neon-campus", "#ff4f6a", "the palette's brush"],
] as const;

describe("a held thing goes through the fist", () => {
  it.each(HELD)("%s, %s (%s): the paw closes over it", (id, skin, own) => {
    polish(id);
    for (const dir of ["down", "left", "right"] as const) {
      const arm = part(id, dir, skin, "armR");
      expect(pawAt(arm), dir).toBeGreaterThan(-1);
      expect(arm, dir).toContain(own);
      expect(arm.indexOf(own), dir).toBeLessThan(pawAt(arm));
    }
  });

  /** Where the thing's shape starts, how far on its middle is, and how far past the paw. */
  const SEEN = [
    ["lumoth", "stars-stripes", "down", /M([\d.]+) [\d.]+h10\.8l/, 5.4, 8],
    ["lumoth", "stars-stripes", "left", /M([\d.]+) [\d.]+h10\.8l/, 5.4, 8],
    [
      "lumoth",
      "hua-yun",
      "down",
      /M([\d.]+) [\d.]+H[\d.]+Q[^"]*"[^>]*#f/,
      7,
      8,
    ],
    [
      "lumoth",
      "hua-yun",
      "left",
      /M([\d.]+) [\d.]+H[\d.]+Q[^"]*"[^>]*#f/,
      7,
      8,
    ],
    [
      "wombolder",
      "stars-stripes",
      "down",
      /<ellipse cx="([\d.]+)"[^>]*#8a4a24/,
      0,
      8,
    ],
    [
      "wombolder",
      "stars-stripes",
      "left",
      /<ellipse cx="([\d.]+)"[^>]*#8a4a24/,
      0,
      8,
    ],
  ] as const;
  it.each(SEEN)(
    "%s, %s (%s): what it holds shows past the fist",
    (id, skin, dir, shape, half, past) => {
      polish(id);
      const from = Number(shape.exec(part(id, dir, skin, "armR"))?.[1]);
      const [paw] = armSeat(id, dir, "armR")!.rest;
      expect(Math.abs(from + half - paw!)).toBeGreaterThanOrEqual(past);
    },
  );

  it("Wombolder's fist is round the football, not beside it", () => {
    polish("wombolder");
    for (const dir of ["down", "left"] as const) {
      const ball = /<ellipse cx="([\d.]+)"[^>]*#8a4a24/.exec(
          part("wombolder", dir, "stars-stripes", "armR"),
        ),
        [paw] = armSeat("wombolder", dir, "armR")!.rest;
      expect(Math.abs(Number(ball?.[1]) - paw!), dir).toBeLessThanOrEqual(10);
    }
  });

  it("Lumoth's lantern pole shows between the fist and the lantern", () => {
    polish("lumoth");
    const pole = /M[\d.]+ [\d.]+L([\d.]+) [\d.]+"[^>]*#7a5a3a/.exec(
        part("lumoth", "down", "sky-pirates", "armR"),
      ),
      [paw] = armSeat("lumoth", "down", "armR")!.rest;
    /** Half a paw, and half the lantern that hangs from the pole's tip. */
    const covered = 6 + 10.4;
    expect(Number(pole?.[1]) - paw! - covered).toBeGreaterThanOrEqual(8);
  });

  it("Coilemur's grappling hook hangs from its rope, side on too", () => {
    polish("coilemur");
    for (const dir of ["down", "left", "right"] as const) {
      const body = part("coilemur", dir, "sky-pirates", "body");
      const rope = /M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)"[^>]*#8a6a3a/.exec(
          body,
        ),
        ring = /<circle cx="([\d.]+)" cy="([\d.]+)" r="2\.4"[^>]*#7a7f8a/.exec(
          body,
        );
      const [x0, y0, x1, y1] = rope!.slice(1).map(Number) as number[],
        [x, y] = ring!.slice(1).map(Number) as number[];
      const t = Math.min(1, (y! - y0!) / (y1! - y0!));
      expect(Math.abs(x0! + t * (x1! - x0!) - x!), dir).toBeLessThan(5);
    }
  });

  it("Sunbara's rubber gloves have fingers and cover the paws", () => {
    polish("sunbara");
    for (const dir of ["down", "left"] as const)
      expect(part("sunbara", dir, "arirang", "armR"), dir).toContain(
        'data-glove="1"',
      );
  });

  it("a costume's finer pieces stay on top of the thing in the paw", () => {
    polish("lumoth");
    for (const dir of ["down", "left"] as const) {
      const arm = part("lumoth", dir, "sky-pirates", "armR");
      expect(arm.indexOf("#7a5a3a"), dir).toBeLessThan(arm.indexOf("#5a3a1a"));
    }
  });

  it("a shield is strapped on the outside of the arm", () => {
    polish("terradon");
    for (const skin of ["hero-squad", "nova-vanguard"]) {
      const own = skin === "hero-squad" ? "#8a8694" : "#4a4a3a";
      const arm = part("terradon", "down", skin, "armR");
      expect(arm.indexOf(own), skin).toBeGreaterThan(pawAt(arm));
    }
  });

  it("a stick's butt is past the paw, on the line to its top", () => {
    const [x, y] = buttBelow([100, 150], [100, 100], 11);
    expect([x, y]).toEqual([100, 161]);
    const slanted = buttBelow([100, 150], [130, 110], 10);
    expect(slanted).toEqual([94, 158]);
  });

  it("Voltkit's firecrackers hang clear of the floor", () => {
    polish("voltkit");
    for (const dir of ["down", "left"] as const) {
      const lamps = [
        ...part("voltkit", dir, "hua-yun", "armR").matchAll(
          /cy="([\d.]+)"[^>]*fill="#fff36a"/g,
        ),
      ].map((m) => Number(m[1]));
      if (lamps.length) expect(Math.max(...lamps), dir).toBeLessThan(166);
    }
  });

  it("today's Voltkit keeps its string, with no stick", () => {
    expect(part("voltkit", "down", "hua-yun", "armR")).not.toContain("#c8a05a");
  });
});

describe("a plate on the wrist", () => {
  const plate = (id: CharacterId, dir: View, arm: "armL" | "armR") =>
    /data-wrist="1" transform="translate\(([\d.]+) ([\d.]+)\)/
      .exec(part(id, dir, "abyssal-expedition", arm))
      ?.slice(1)
      .map(Number);

  it.each(["auralynx", "tidefin"] as const)(
    "%s's Abyssal plate is off the paw, and on today's body as it was",
    (id) => {
      expect(plate(id, "down", "armR"), "today").toBeUndefined();
      polish(id);
      const rest = ARM_POSES[id]!;
      const spine = (rest.hold ?? rest.front).spine;
      const [px, py] = spine[spine.length - 1]!;
      const paw = [100 + (px - 100) * 0.86, 172 + (py - 172) * 0.86];
      const [x, y] = plate(id, "down", "armR")!;
      expect(Math.hypot(x! - paw[0]!, y! - paw[1]!)).toBeGreaterThan(8);
    },
  );

  it("is mirrored on the other arm and in the other profile", () => {
    polish("auralynx");
    const [x, y] = plate("auralynx", "down", "armR")!;
    expect(plate("auralynx", "down", "armL")).toEqual([200 - x!, y]);
    const [sx, sy] = plate("auralynx", "left", "armR")!;
    const [rx, ry] = plate("auralynx", "right", "armR")!;
    expect(rx).toBeCloseTo(200 - sx!);
    expect(ry).toBe(sy);
  });
});

describe("what hangs at the hip is under the arm that hangs over it", () => {
  it.each([
    ["voltkit", "nova-vanguard", "left", "flame"],
    ["cindrake", "sky-pirates", "left", "scarf"],
    ["coilemur", "sky-pirates", "down", "flame"],
  ] as const)("%s, %s", (id, skin, dir, today) => {
    const before = part(id, dir, skin, today);
    const bodyBefore = part(id, dir, skin, "body");
    polish(id);
    // The piece left the layer over the arm for the body's.
    const pieces = (svg: string) => svg.split('class="skin-accessory').length;
    expect(pieces(part(id, dir, skin, today))).toBeLessThan(pieces(before));
    expect(pieces(part(id, dir, skin, "body"))).toBeGreaterThan(
      pieces(bodyBefore),
    );
  });

  it("Coilemur's hook is clear of its paw", () => {
    polish("coilemur");
    const seat = armSeat("coilemur", "down", "armR")!.rest[0];
    const hook =
      /M([\d.]+) [\d.]+L[\d.]+ [\d.]+L[\d.]+ [\d.]+Z" fill="#c9d0da"/;
    const x = Number(
      hook.exec(part("coilemur", "down", "sky-pirates", "body"))?.[1],
    );
    expect(seat - x).toBeGreaterThan(15);
  });

  // Its end stuck up over the back of the head, cut off in the air.
  it("Mystowl's book strap crosses the back, never the head, from behind", () => {
    polish("mystowl");
    const STRAP = 'stroke="#8a5a2a"';
    const back = part("mystowl", "up", "neon-campus", "body");
    expect(back).toContain(STRAP);
    // Only the buckled loop round the books is left with them.
    const books = part("mystowl", "up", "neon-campus", "scarf");
    expect(books.split(STRAP).length - 1).toBe(1);
  });
});
