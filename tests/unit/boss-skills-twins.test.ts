// The Storm Twins' redrawn attacks: what they show is what hurts, every sign
// is told by its shape, and nothing hides a raider.
import { describe, expect, it } from "vitest";
import {
  ASCENDANT_STORM_TWINS as A,
  STORM_TWINS as S,
} from "../../packages/shared/src/raid";
import { STAND_STEP } from "../../apps/client/src/fx-engine";
import type { Landing } from "../../apps/client/src/boss-skills/kit/landings";
import sheet from "../../apps/client/src/boss-skills/sheets/storm-twins.json";
import { layCable } from "../../apps/client/src/boss-skills/storm-twins/cable";
import {
  chainWarning,
  drawChain,
} from "../../apps/client/src/boss-skills/storm-twins/chain";
import {
  clapWarning,
  drawClap,
  swingIn,
} from "../../apps/client/src/boss-skills/storm-twins/clap";
import {
  drawField,
  fieldsNow,
} from "../../apps/client/src/boss-skills/storm-twins/field";
import {
  drawHoops,
  drawMirrorSigns,
  hoopsNow,
  twinSignAt,
} from "../../apps/client/src/boss-skills/storm-twins/mirror";
import {
  drawMoment,
  HAND,
  meetingPlace,
} from "../../apps/client/src/boss-skills/storm-twins/moments";
import { drawBurst } from "../../apps/client/src/boss-skills/storm-twins/overload";
import {
  drawPolarity,
  halvesNow,
  markAt,
} from "../../apps/client/src/boss-skills/storm-twins/polarity";
import {
  drawRope,
  drawSnapped,
  ropeNow,
  SHIN,
} from "../../apps/client/src/boss-skills/storm-twins/rope";
import { noteBossAnchors } from "../../apps/client/src/boss-anchors/boss-anchors";
import type { Stage } from "../../apps/client/src/boss-skills/kit/stage";
import { crossing } from "../../apps/client/src/boss-skills/storm-twins/rush";
import {
  BELL_HALF,
  bellOf,
} from "../../apps/client/src/boss-skills/storm-twins/twins";
import { cast, depthAt, type Flat, pictured } from "./boss-skills-stage";

type Look = Parameters<typeof pictured>[1];
type Draw = Parameters<typeof pictured>[2];
const twins = [{ id: "raid-boss" }, { id: "raid-crackle" }],
  crackle = { id: "raid-crackle", raidBoss: true, hp: 1, x: 1100, y: 450 };
/** What a drawing puts up at one level, and what it covers on the floor. */
function shown(low: boolean, { raid, ...rest }: Look, draw: Draw) {
  const flat: Flat = {
      circles: [],
      boxes: [],
      rings: [],
      shapes: [],
      triangles: [],
    },
    placed = pictured(
      low,
      {
        boss: "storm-twins",
        flat,
        raid: { twins, ...raid },
        others: [crackle],
        ...rest,
      },
      draw,
    );
  return { placed, flat };
}
const LEVELS: [string, boolean, boolean][] = [
  ["High", false, false],
  ["Low", true, false],
  ["Reduce motion", false, true],
];
const landed = (kind: Parameters<typeof cast>[0], age: number, more = {}) =>
  ({ cast: cast(kind, more), age, landed: 10, kept: {} }) as Landing;

describe.each(LEVELS)("on %s", (_, low, calm) => {
  it("the rope's band is just as wide as it hurts, from twin to twin", () => {
    const points = [
        { x: 800, y: 450 },
        { x: 950, y: 300 },
        { x: 1100, y: 450 },
      ],
      { flat, placed } = shown(
        low,
        { calm, raid: { stormBeam: { points, post: 1, until: 11 } } },
        (s) => drawRope(s, ropeNow(s)[0]),
      );
    expect(flat.shapes).toHaveLength(2);
    for (const [i, [a, b, c, d]] of flat.shapes!.entries()) {
      expect(Math.hypot(a.x - d.x, a.y - d.y)).toBeCloseTo(2 * S.link.width);
      expect((a.x + d.x) / 2).toBeCloseTo(points[i].x);
      expect((b.y + c.y) / 2).toBeCloseTo(points[i + 1].y);
    }
    // And the rope is over it, whole, wherever it can be jumped.
    const rope = placed.filter((p) => /^(rope|bit)-/.test(p.frame));
    expect(rope.length).toBeGreaterThanOrEqual(6);
    for (const p of rope) expect(p.alpha).toBeGreaterThan(0.95);
  });
  it("a field's edge is its reach for as long as it is there", () => {
    for (const left of [5.9, 3, 0.05]) {
      const { flat, placed } = shown(
        low,
        {
          calm,
          raid: {
            stormFields: [
              {
                id: 4,
                x: 500,
                y: 400,
                radius: S.field.radius,
                until: 10 + left,
              },
            ],
          },
        },
        (s) => drawField(s, { ...fieldsNow(s)[0], until: 10 + left }),
      );
      expect(flat.circles).toEqual([{ x: 500, y: 400, r: S.field.radius }]);
      for (const ring of flat.rings!) expect(ring.r).toBe(S.field.radius);
      const lies = placed.find((p) => p.frame === "filings-0")!,
        [, , width, , , , density] = sheet["filings-0"];
      // As painted, the filings end just inside of it.
      expect((width / 2 / density) * lies.scaleX * density).toBeLessThanOrEqual(
        S.field.radius * 1.03,
      );
    }
  });
  it("+ and − are told by shape, not only by color", () => {
    const { placed } = shown(
      low,
      {
        calm,
        raid: {
          polarities: [
            { playerId: "me", sign: 1, until: 12, cancelled: false },
            { playerId: "p2", sign: -1, until: 12, cancelled: false },
          ],
        },
        others: [crackle, { id: "p2", hp: 9, x: 300, y: 300 }],
      },
      (s) => drawPolarity(s, []),
    );
    expect(placed.map((p) => p.frame)).toEqual(["battery-0", "battery-1"]);
  });
});

describe("the rope", () => {
  it("never turns a corner between two pieces, however it is strung", () => {
    const y = 300;
    for (const points of [
      [
        { x: 700, y },
        { x: 1300, y },
      ],
      [
        { x: 700, y },
        { x: 900, y: 620 },
        { x: 1200, y: 420 },
      ],
    ]) {
      const { placed } = shown(
          false,
          { calm: true, raid: { stormBeam: { points, until: 11 } } },
          (s) => drawRope(s, ropeNow(s)[0]),
        ),
        laid = placed.filter((p) => /^(rope|bit)-/.test(p.frame));
      expect(laid.some((p) => p.frame.startsWith("bit-"))).toBe(true);
      for (let i = 1; i < laid.length; i++) {
        const by = laid[i].rotation! - laid[i - 1].rotation!,
          bend = Math.abs(Math.atan2(Math.sin(by), Math.cos(by)));
        // Pieces 20 px long laid 14 px apart: that lap hides a bend of this much.
        expect(bend, `piece ${i} of ${laid.length}`).toBeLessThan(0.5);
      }
    }
  });
  it("comes undone at both ends where it snaps", () => {
    const points = [
        { x: 700, y: 450 },
        { x: 1300, y: 450 },
      ],
      snapped = { key: "rope", kind: "rope", ...points[0], radius: 22 },
      { placed } = shown(false, {}, (s) =>
        drawSnapped(s, { ...snapped, points, age: 0.05, seed: 1 } as never),
      ),
      frayed = placed.filter((p) => p.frame.startsWith("fray-")),
      whole = placed.filter((p) => /^(rope|bit)-/.test(p.frame));
    expect(frayed).toHaveLength(2);
    // Each nearer the break than all the rest of its half.
    const off = (p: { x: number }) => Math.abs(p.x - 1000);
    for (const p of whole) expect(off(p)).toBeGreaterThan(off(frayed[0]));
  });
  it("is as high as a raider's shins between the twins", () => {
    const y = 450;
    const { placed } = shown(
      false,
      {
        calm: true,
        raid: {
          stormBeam: {
            points: [
              { x: 700, y },
              { x: 1300, y },
            ],
            until: 11,
          },
        },
      },
      (s) => drawRope(s, ropeNow(s)[0]),
    );
    const middle = placed.filter((p) => p.x > 850 && p.x < 1150);
    expect(middle.length).toBeGreaterThan(3);
    for (const p of middle) expect(y - p.y).toBeCloseTo(SHIN);
  });
});

describe("the rope and the chain on twins that lean", () => {
  const points = [
    { x: 800, y: 450 },
    { x: 1100, y: 450 },
  ];
  /** The twins' crooks this far to a side of each, and each with a rim. */
  const tipped = (s: Stage, offs: [number, number]) =>
    offs.forEach((off, i) =>
      noteBossAnchors(
        s.fx.scene,
        "storm-twins",
        {
          head: { x: points[i].x, y: 340 },
          core: { x: points[i].x, y: 400 },
          plug: { x: points[i].x, y: 230 },
          crook: { x: points[i].x + off, y: 445 },
          rim: { x: points[i].x, y: 380, wide: 50 },
          facing: 0,
        },
        i,
      ),
    );
  const roped = (offs: [number, number]) =>
    shown(
      false,
      { calm: true, raid: { stormBeam: { points, until: 11 } } },
      (s) => {
        tipped(s, offs);
        drawRope(s, ropeNow(s)[0]);
      },
    ).placed.filter((p) => /^(rope|bit)-/.test(p.frame));

  it("ties the rope to their crooks, low from end to end", () => {
    const rope = roped([30, -30]);
    expect(Math.min(...rope.map((p) => p.x))).toBeGreaterThan(points[0].x + 25);
    expect(Math.max(...rope.map((p) => p.x))).toBeLessThan(points[1].x - 25);
    for (const p of rope) {
      expect(450 - p.y).toBeGreaterThanOrEqual(0);
      expect(450 - p.y).toBeLessThanOrEqual(SHIN + 1);
    }
  });
  it("shows no rope, and none of its cut ends, between two that are hooked", () => {
    expect(roped([146, -146])).toEqual([]);
  });
  it("throws the chain off the rim, on its raider's side", () => {
    const { placed } = shown(false, { calm: true }, (s) => {
        tipped(s, [0, 0]);
        drawChain(s, landed("chain-lightning", 0.05, { x: 1000, y: 450 }));
      }),
      link = placed.find((p) => p.frame.startsWith("link-"))!;
    expect(link.x).toBeGreaterThan(points[0].x + 50);
    expect(link.y).toBeGreaterThan(370);
  });
});
describe("the rope as it starts", () => {
  const y = 450,
    points = [
      { x: 700, y },
      { x: 1300, y },
    ],
    /** How high its highest piece is, so long after it pulled taut. */
    highest = (age: number, low: boolean) =>
      y -
      Math.min(
        ...shown(
          low,
          {
            raid: {
              stormBeam: { points, until: 10 + S.link.seconds - age },
            },
          },
          (s) => drawRope(s, ropeNow(s)[0]),
        )
          // Between the twins, where it comes down from their chests no more.
          .placed.filter(
            (p) => /^(rope|bit)-/.test(p.frame) && p.x > 780 && p.x < 1220,
          )
          .map((p) => p.y),
      );
  it("whips up from both twins, then lies at the height to jump", () => {
    expect(highest(0.18, false)).toBeGreaterThan(SHIN + 35);
    for (const age of [0.6, 1.2, 2]) {
      expect(highest(age, false)).toBeLessThan(SHIN + 8);
    }
  });
  it("doesn't on Low", () => {
    expect(highest(0.18, true)).toBeLessThan(SHIN + 14);
  });
});

describe("Chain Lightning", () => {
  it.each(LEVELS)(
    "shows the reach that was warned as it lands on %s",
    (_, low, calm) => {
      const { flat } = shown(low, { calm }, (s) =>
        drawChain(
          s,
          landed("chain-lightning", 0.05, { radius: S.chain.range }),
        ),
      );
      expect(flat.rings!.map((r) => r.r)).toContain(S.chain.range);
    },
  );
  it("hangs from the twin to the last raider it struck, at most 26 links", () => {
    const points = [
        { x: 300, y: 300 },
        { x: 480, y: 300 },
        { x: 480, y: 480 },
      ],
      { placed } = shown(
        false,
        { raid: { stormChain: { points, until: 11 } } },
        (s) => drawChain(s, landed("chain-lightning", 0.3)),
      ),
      links = placed.filter((p) => p.frame.startsWith("link-"));
    expect(links.length).toBeGreaterThan(18);
    expect(links.length).toBeLessThanOrEqual(28);
    for (const p of points)
      expect(
        Math.min(...links.map((l) => Math.hypot(l.x - p.x, l.y - (p.y - 6)))),
      ).toBeLessThan(30);
  });
  it("goes on to the others when the server names them after the hit is seen", () => {
    // The hit shows with its warning's end, a moment before the next snapshot.
    const hit = landed("chain-lightning", 0, { x: 480, y: 300 }),
      points = [
        { x: 480, y: 300 },
        { x: 330, y: 350 },
        { x: 190, y: 260 },
      ],
      farthest = (age: number, raid: object) =>
        Math.min(
          ...shown(false, { raid }, (s) =>
            drawChain(s, { ...hit, age } as never),
          ).placed.map((p) => p.x),
        );
    expect(farthest(0, {})).toBeGreaterThan(400);
    expect(farthest(0.25, { stormChain: { points, until: 11 } })).toBeLessThan(
      215,
    );
    // And it stays, though the server's list is gone before the chain is.
    expect(farthest(0.8, {})).toBeLessThan(215);
  });
  it("is on its way before the hit and there when it lands", () => {
    const w = {
      kind: "chain-lightning",
      id: 3,
      startedAt: 9,
      at: 10.005,
      x: 300,
      y: 450,
      tx: 300,
      ty: 450,
      radius: 200,
    };
    const { placed } = shown(false, {}, (s) => chainWarning(s, w as never));
    expect(Math.min(...placed.map((p) => p.x))).toBeLessThan(360);
  });
  it("only ever comes nearer: at its raider with the hit, not before and back", () => {
    const w = {
        kind: "chain-lightning",
        id: 3,
        startedAt: 8.2,
        at: 10,
        x: 300,
        y: 450,
        tx: 300,
        ty: 450,
        radius: 200,
      },
      tip = (look: Look, draw: Draw) =>
        Math.min(...shown(false, look, draw).placed.map((p) => p.x)),
      flies = [9.8, 9.85, 9.9, 9.95, 9.99].map((time) =>
        tip({ time }, (s) => chainWarning(s, w as never)),
      ),
      there = [0, 0.02, 0.05, 0.1].map((age) =>
        tip({}, (s) => drawChain(s, landed("chain-lightning", age, w))),
      ),
      all = [...flies, ...there];
    all.slice(1).forEach((x, i) => expect(x).toBeLessThan(all[i] + 8));
    expect(flies[2]).toBeGreaterThan(400);
    expect(there[0]).toBeLessThan(330);
  });
});

describe("Thunderclap", () => {
  it("fills its whole round the moment it lands", () => {
    const { flat } = shown(false, {}, (s) =>
      drawClap(s, landed("thunderclap", 0, { radius: S.clap.radius })),
    );
    expect(flat.circles).toContainEqual({ x: 800, y: 450, r: S.clap.radius });
  });
  it("lifts its cymbals beside its bell and shuts them over its face, never across it", () => {
    shown(false, {}, (s) => {
      const bell = bellOf(s);
      for (let k = 0; k <= 1; k += 0.02) {
        const { apart, up } = swingIn(s, k),
          beside = apart > BELL_HALF + 20,
          // Its eyes are just over the middle of its bell.
          above = up - 47 > bell + BELL_HALF * 0.45;
        expect(beside || above, `${k.toFixed(2)} of the swing`).toBe(true);
      }
      expect(swingIn(s, 1).apart).toBeLessThan(12);
    });
  });
  it("never hides a raider behind a cymbal", () => {
    const w = {
      kind: "thunderclap",
      id: 3,
      startedAt: 9.4,
      at: 10.6,
      x: 800,
      y: 450,
      radius: S.clap.radius,
    };
    // Right behind the left one.
    const { placed } = shown(false, { me: { x: 700, y: 390 } }, (s) =>
      clapWarning(s, w as never),
    );
    expect(placed).toHaveLength(2);
    expect(Math.min(...placed.map((p) => p.alpha!))).toBeLessThan(0.5);
    expect(Math.max(...placed.map((p) => p.alpha!))).toBeGreaterThan(0.9);
  });
});

describe("A new chapter", () => {
  it("claps over their heads when the twins are close, between them when not", () => {
    const close = meetingPlace({ x: 780, y: 300 }, { x: 830, y: 390 });
    expect(close.y - close.up).toBeLessThan(300 - 100);
    expect(close.y - close.up).toBeGreaterThan(100);
    const apart = meetingPlace({ x: 600, y: 300 }, { x: 1000, y: 300 });
    expect(apart.up).toBe(66);
  });
  it("keeps the fingertips clear of the notice at the top of the screen", () => {
    const [, , , high, , ay, density] = sheet["hand-0"];
    for (const y of [150, 200, 260, 330, 450]) {
      const at = meetingPlace({ x: 780, y }, { x: 830, y: y + 90 }),
        // They come in 10 px higher than where they meet.
        tips = at.y - at.up - 10 - (ay / density) * HAND;
      expect(high).toBeGreaterThan(ay);
      expect(tips, `${y}`).toBeGreaterThan(115);
    }
  });
  it("sparks behind the two hands, never over them", () => {
    const stood: number[] = [];
    const { placed } = shown(false, {}, (s) => {
      const stand = s.stand.bind(s);
      s.stand = (y, draw) => {
        stood.push(y);
        stand(y, draw);
      };
      drawMoment(s, {
        kind: "chapter",
        age: 0.6,
        landed: 9.4,
        x: 0,
        y: 0,
        seed: 3,
      });
    });
    const hands = placed.filter((p) => p.frame.startsWith("hand-"));
    expect(hands).toHaveLength(2);
    // A layer stands on the nearest step: a whole one back is always behind.
    expect(stood).toHaveLength(1);
    for (const hand of hands)
      expect(depthAt(stood[0] - 21 + STAND_STEP / 2)).toBeLessThan(hand.depth!);
  });
});

describe("Polarity", () => {
  it("never covers the raider it is paired with", () => {
    const p2 = (x: number, y: number) => ({ id: "p2", hp: 9, x, y });
    for (const dx of [-120, -90, -60, 60, 90, 120])
      for (const dy of [-50, 0, 50])
        shown(
          false,
          { me: { x: 500, y: 400 }, others: [p2(500 + dx, 400 + dy)] },
          (s) => {
            const at = markAt(s, { id: "me", x: 500, y: 400 });
            expect(
              Math.hypot(at.x - 500 - dx, at.y - 400 - dy),
              `${dx}, ${dy}`,
            ).toBeGreaterThan(31 + 24);
          },
        );
  });
  it("only a half without its other is one that can go off", () => {
    let held: string[] = [];
    shown(
      false,
      {
        raid: {
          polarities: [
            { playerId: "me", sign: 1, until: 12, cancelled: true },
            { playerId: "p2", sign: -1, until: 12, cancelled: false },
          ],
        },
        others: [crackle, { id: "p2", hp: 9, x: 300, y: 300 }],
      },
      (s) => {
        held = halvesNow(s).map((h) => h.key);
        expect(drawPolarity(s, [])).toBeUndefined();
      },
    );
    expect(held).toEqual(["half-p2"]);
  });
});

describe("the signs", () => {
  /** Today's discs, across (raid-ring-pieces.ts, ascendant-storm-twins-art.ts). */
  const POLARITY = 54,
    ON_RAIDER = 42,
    ON_TWIN = 58;
  const across = (p: { frame: string; scaleX?: number }) => {
    const [, , wide, high] = sheet[p.frame as keyof typeof sheet] as number[];
    return Math.sqrt(wide * high) * Math.abs(p.scaleX!);
  };
  it("a half is about as big as the disc it takes the place of", () => {
    const held = shown(
      false,
      {
        raid: {
          polarities: [
            { playerId: "me", sign: 1, until: 12, cancelled: false },
          ],
        },
      },
      (s) => drawPolarity(s, []),
    ).placed;
    expect(across(held[0])).toBeGreaterThan(POLARITY * 0.85);
    const { placed } = shown(
      false,
      {
        raid: {
          stormMirror: {
            startedAt: 5,
            until: 12,
            signs: [{ playerId: "me", sign: -1 }],
            twins: [{ id: "raid-boss", sign: 1, need: 6, hits: 0 }],
          },
        },
      },
      (s) => drawMirrorSigns(s, s.state.raid!.stormMirror!),
    );
    expect(across(placed[0])).toBeGreaterThan(ON_RAIDER * 0.85);
    expect(across(placed.at(-1)!)).toBeGreaterThan(ON_TWIN * 0.85);
  });
});

describe("Overload", () => {
  it.each(LEVELS)("never bursts past its reach on %s", (_, low, calm) => {
    for (let age = 0; age < 1.5; age += 0.03) {
      const { flat } = shown(low, { calm }, (s) =>
        drawBurst(s, {
          ...landed("mirror-charge", age, { radius: 170 }),
          warning: { overload: true } as never,
        } as never),
      );
      for (const r of flat.rings!) expect(r.r).toBeLessThanOrEqual(170);
      for (const p of flat.triangles!.flat())
        expect(Math.hypot(p.x - 800, p.y - 450)).toBeLessThanOrEqual(172);
      // Stroked lines were three times today's vertices in its last second.
      expect(flat.rings).toEqual([]);
    }
  });
  it("leaves nothing but a cold scorch after half a second", () => {
    const glows: number[] = [];
    shown(false, { glows }, (s) =>
      drawBurst(s, {
        ...landed("mirror-charge", 0.6, { radius: 170 }),
        warning: { overload: true },
      } as never),
    );
    expect(glows).toEqual([]);
    // Drawn on the layer that adds light, its dark ring would glow.
    shown(false, {}, (s) => {
      Object.defineProperty(s.fx, "floor", {
        get: () => {
          throw new Error("the scorch is on the layer that adds light");
        },
      });
      drawBurst(s, {
        ...landed("mirror-charge", 0.9, { radius: 170 }),
        warning: { overload: true },
      } as never);
    });
  });
});

describe("Mirror Charge", () => {
  it("hangs each twin's sign beside its head, off its own face and the other's", () => {
    for (const dx of [-400, -150, -90, 90, 150, 400]) {
      const p = { x: 800, y: 300 },
        other = { x: 800 + dx, y: 320 },
        at = twinSignAt(p, other);
      // A bell is about 60 px to each side of its middle, its sign about 32.
      for (const twin of [p, other])
        expect(Math.abs(at.x - twin.x), `${dx}`).toBeGreaterThan(80);
    }
  });
  it("keeps the two signs apart as the twins pass, and never jumps", () => {
    let was: number | undefined;
    for (let dx = -200; dx <= 200; dx += 4) {
      const p = { x: 800, y: 300 },
        other = { x: 800 + dx, y: 312 },
        [a, b] = [twinSignAt(p, other), twinSignAt(other, p)];
      expect(Math.hypot(a.x - b.x, a.y - b.y), `${dx}`).toBeGreaterThan(74);
      if (was !== undefined) expect(Math.abs(a.y - was)).toBeLessThan(24);
      was = a.y;
    }
  });
  it.each([0, 1, 4, 6])("has a hoop for each hit it needs after %i", (hits) => {
    const { placed } = shown(
      false,
      {
        raid: {
          stormMirror: {
            startedAt: 5,
            until: 12,
            signs: [],
            twins: [{ id: "raid-boss", sign: 1, need: 6, hits }],
          },
        },
      },
      (s) => drawHoops(s, hoopsNow(s)),
    );
    // Its far half and its near half, each on its own side of the twin.
    expect(placed.filter((p) => p.frame === "hoop-1")).toHaveLength(6 - hits);
    expect(placed.filter((p) => p.frame === "hoop-0")).toHaveLength(6 - hits);
  });
});

describe("Short Circuit", () => {
  it.each([
    [500, 300, 1100, 620],
    [1100, 620, 500, 300],
    [700, 200, 700, 700],
  ])("lies from %i,%i to %i,%i, as broad as it counts", (x, y, tx, ty) => {
    const { placed } = shown(false, {}, (s) =>
        layCable(s, { x, y, tx, ty, radius: A.short.width }, 2, {}),
      ),
      long = Math.hypot(tx - x, ty - y);
    // End to end, with no gap and nothing past a twin.
    let covered = 0;
    for (const p of placed) {
      const [, , width] = sheet[p.frame as keyof typeof sheet] as number[];
      covered += width * Math.abs(p.scaleX!);
    }
    expect(covered / long).toBeGreaterThan(0.98);
    expect(covered / long).toBeLessThan(1.06);
    // Gold is Fizz's end, whichever way it lies.
    const near = placed.reduce((a, b) =>
      Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b,
    );
    expect(near.frame).toBe("cable-0");
    expect(placed.filter((p) => p.frame.startsWith("tear-"))).toHaveLength(1);
  });
  it.each([100, 150, 205, 600])(
    "is one whole cable before it tears, %i px long",
    (long) => {
      const line = { x: 700, y: 450, tx: 700 + long, ty: 450, radius: 40 },
        { placed } = shown(false, {}, (s) => layCable(s, line, 0, {}, 0.99)),
        ends = placed
          .map((p) => {
            const wide = 48 * p.scaleX! * 1.4;
            expect(p.scaleX).toBeGreaterThan(0);
            expect(Number.isFinite(p.scaleY)).toBe(true);
            return [p.x - wide / 2, p.x + wide / 2];
          })
          .sort((a, b) => a[0] - b[0]);
      expect(placed.every((p) => p.frame.startsWith("cable-"))).toBe(true);
      expect(ends[0][0]).toBeCloseTo(line.x, 0);
      for (let i = 1; i < ends.length; i++)
        expect(ends[i][0] - ends[i - 1][1]).toBeLessThan(1);
      expect(Math.max(...ends.map((e) => e[1]))).toBeCloseTo(line.tx, 0);
    },
  );
});

describe("Twin Rush", () => {
  it("finds where two lanes cross, if they do", () => {
    const at = crossing(
      { x: 0, y: 0 },
      { x: 100, y: 100 },
      { x: 0, y: 100 },
      { x: 100, y: 0 },
    )!;
    expect(at.point).toEqual({ x: 50, y: 50 });
    expect(at.at).toBeCloseTo(Math.hypot(50, 50));
    expect(
      crossing(
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 0, y: 50 },
        { x: 100, y: 50 },
      ),
    ).toBeUndefined();
  });
});
