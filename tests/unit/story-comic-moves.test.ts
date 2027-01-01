// What goes about a comic's panel: figures that walk off, leap in, turn or
// fade, and pictures that come, slide in and go (docs/story-comics.md).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CHARACTERS } from "@arena/shared";
import {
  facingsOf,
  uniquePoses,
} from "../../apps/client/src/story/comic/comic-actors";
import {
  heldMove,
  poseKey,
} from "../../apps/client/src/story/comic/comic-actors";
import {
  COPY_ALPHA,
  DENSE_ECHO_ALPHA,
  ECHO_ALPHA,
  actorFrame,
  alphaAt,
  asleepAt,
  facingAt,
  finalFacing,
  inHand,
  motionEnds,
  stillAlpha,
  wayAt,
} from "../../apps/client/src/story/comic/comic-timing";
import { washOf } from "../../apps/client/src/story/comic/figure-wash";
import type {
  ComicActor,
  ComicPanel,
} from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { timingEnds } from "../../apps/client/src/story/comic/timed-picture";

const SPOT = { x: 40, bottom: 14, height: 40 };
const frames = (a: ComicActor, still = false) => {
  const out = [];
  for (let ms = 0; ms < 6000; ms += 16)
    out.push({ ms, ...actorFrame(a, ms, ms - 16, heldMove, still) });
  return out;
};

/** A short panel with one actor in it. */
const panelOf = (a: ComicActor): ComicPanel => ({
  backdrop: "root-cavern",
  width: 1,
  ms: 100,
  actors: [a],
});

describe("a figure's legs", () => {
  // Its still stands at its spot, and is what a page fades out with: two that
  // slid down a wave were back on its crest for a moment (23 Dec). It starts
  // off its spot with `begins`, and its legs bring it there.
  it("end at its spot, in every comic", () => {
    const astray = COMICS.flatMap((c) =>
      c.pages.flatMap((p) =>
        p.panels.flatMap((panel) =>
          panel.actors
            // (One who has gone isn't in its still.)
            .filter((a) => stillAlpha(a) > 0)
            .map((a) => ({ who: a.who, ...wayAt(a, Infinity) }))
            .filter(({ x, up }) => Math.abs(x) > 0.01 || Math.abs(up) > 0.01)
            .map(({ who, x, up }) => `${c.id} ${p.id}: ${who} ${x}, ${up}`),
        ),
      ),
    );
    expect(astray).toEqual([]);
  });

  // Panel 12: it walks two steps away, stops, comes back and sits.
  const leaver: ComicActor = {
    who: "tidefin",
    pose: "idle",
    facing: "left",
    turns: [
      { at: 2400, facing: "right" },
      { at: 3000, facing: "down" },
    ],
    holds: [{ at: 3000, pose: "sit" }],
    legs: [
      { at: 500, ms: 1100, to: { x: -14 }, gait: "walk" },
      { at: 2400, ms: 600, to: { x: 0 }, gait: "walk" },
    ],
    spot: SPOT,
  };

  it("take it there and back with no jump, walking only on the way", () => {
    const all = frames(leaver);
    all.slice(1).forEach((f, i) => {
      // (It eases into its first step and out of its last, so in between it
      // goes a little faster than its way by its time.)
      expect(Math.abs(f.dx - all[i].dx), `${f.ms} ms`).toBeLessThan(0.0075);
    });
    const at = (ms: number) => all.find((f) => f.ms >= ms)!;
    expect(at(300)).toMatchObject({ dx: 0, held: "idle", speed: 0 });
    expect(at(1000).held).toBe("walk");
    expect(at(2000)).toMatchObject({ held: "idle", facing: "left" });
    expect(at(2000).dx).toBeCloseTo(-0.14);
    expect(at(3500)).toMatchObject({ held: "sit", facing: "down" });
    expect(at(3500).dx).toBeCloseTo(0);
  });

  it("stay at its spot with Reduce motion, its turns and poses kept", () => {
    for (const f of frames(leaver, true)) {
      expect(f.dx).toBe(0);
      expect(f.speed).toBe(0);
    }
    expect(actorFrame(leaver, 3500, 3484, heldMove, true)).toMatchObject({
      held: "sit",
      facing: "down",
    });
  });

  it("leap up and land on the ground, in from where it begins", () => {
    const diver: ComicActor = {
      who: "tidefin",
      pose: "idle",
      begins: { x: 20, up: -30 },
      legs: [{ at: 0, ms: 400, to: {}, leap: 24 }],
      spot: SPOT,
    };
    expect(wayAt(diver, -1)).toMatchObject({ x: 20, up: -30 });
    expect(wayAt(diver, 200).up).toBeCloseTo(9);
    expect(wayAt(diver, 400)).toMatchObject({ x: 0, up: 0 });
    // Up is off the ground: its shadow is told, its feet go by its height.
    const mid = actorFrame(diver, 200, 184, heldMove);
    expect(mid.aloft).toBeCloseTo(9);
    expect(mid.dy).toBeCloseTo(-9 / SPOT.height);
  });

  it("begin after the leg before them has ended, in every comic", () => {
    for (const comic of COMICS)
      for (const page of comic.pages)
        for (const panel of page.panels)
          for (const a of panel.actors)
            (a.legs ?? []).forEach((leg, i, all) => {
              const before = all[i - 1];
              if (before)
                expect(
                  leg.at,
                  `${comic.id}/${page.id}: ${a.who}'s leg ${i}`,
                ).toBeGreaterThanOrEqual(before.at + before.ms);
            });
  });
});

describe("how a figure shows and looks", () => {
  it("a still leaves out who has gone", () => {
    const leaves = { at: 900, ms: 400 };
    const gone: ComicActor = {
      who: "tidefin",
      pose: "sit",
      spot: SPOT,
      leaves,
    };
    expect(stillAlpha(gone)).toBe(0);
    // Its going plays in stills too, and leaves nobody behind: the page fades
    // out with this still, where two who had gone were back (24 Dec).
    const plays = { ...gone, leaves: { ...leaves, inStills: true as const } };
    expect(stillAlpha(plays)).toBe(0);
    // One of a layer goes by its picture's timing, not twice.
    expect(stillAlpha({ ...gone, layer: "mid" })).toBe(1);
  });
  const echo: ComicActor = {
    who: "tidefin",
    pose: "idle",
    echo: true,
    comes: { at: 1400, ms: 800 },
    spot: SPOT,
  };

  it("an Echo fades in and is never whole", () => {
    expect(alphaAt(echo, 1400)).toBe(0);
    expect(alphaAt(echo, 1800)).toBeCloseTo(ECHO_ALPHA / 2);
    expect(alphaAt(echo, Infinity)).toBe(ECHO_ALPHA);
  });

  it("an Echo before a busy wall shows more, in the same violet, and is still not whole", () => {
    const dense: ComicActor = { ...echo, echo: "dense" };
    expect(alphaAt(dense, Infinity)).toBe(DENSE_ECHO_ALPHA);
    expect(DENSE_ECHO_ALPHA).toBeGreaterThan(ECHO_ALPHA);
    expect(DENSE_ECHO_ALPHA).toBeLessThan(1);
    expect(washOf(dense)).toEqual(washOf(echo));
  });

  it("nods off when its time comes, and its still sleeps", () => {
    const nods: ComicActor = {
      who: "duskveil",
      pose: "idle",
      asleep: { at: 1200 },
      spot: SPOT,
    };
    const all = frames(nods);
    expect(all.every((f) => f.asleep === f.ms >= 1200)).toBe(true);
    expect(asleepAt(nods, Infinity)).toBe(true);
    expect(asleepAt({ ...nods, asleep: true }, 0)).toBe(true);
    expect(asleepAt({ ...nods, asleep: undefined }, Infinity)).toBe(false);
  });

  it("a silhouette lies on its wall, never quite black, and is a picture of its own", () => {
    const shade: ComicActor = {
      who: "voltkit",
      pose: "idle",
      silhouette: true,
      spot: SPOT,
    };
    // (Dark enough to be a shape on its own.)
    expect(alphaAt(shade, 0)).toBeGreaterThan(0.6);
    expect(alphaAt(shade, 0)).toBeLessThan(1);
    const order = {
      who: "voltkit",
      skin: null,
      pose: "idle",
      at: 0,
      facing: "down",
      shell: false,
    } as const;
    expect(poseKey({ ...order, silhouette: true })).not.toBe(poseKey(order));
    expect(poseKey({ ...order, asleep: true })).not.toBe(poseKey(order));
  });

  it("one that leaves is gone from its still", () => {
    const popped = { ...echo, comes: undefined, leaves: { at: 400, ms: 200 } };
    expect(alphaAt(popped, 0)).toBe(ECHO_ALPHA);
    expect(alphaAt(popped, Infinity)).toBe(0);
  });

  it("looks its first way until it turns, and its still the last", () => {
    const a: ComicActor = {
      ...echo,
      facing: "left",
      turns: [{ at: 900, facing: "right" }],
    };
    expect(facingAt(a, 899)).toBe("left");
    expect(facingAt(a, 900)).toBe("right");
    expect(finalFacing(a)).toBe("right");
    expect(finalFacing(echo)).toBe("down");
  });
});

describe("a picture that comes, slides and goes", () => {
  it("carries who sits in it: its easing is their leg's", () => {
    const css = readFileSync(
      "apps/client/src/themes/poster/story-scenery.css",
      "utf8",
    );
    const [, x1, y1, x2, y2] = css
      .slice(css.indexOf(".is-leg"))
      .match(/cubic-bezier\(([\d.]+), ([\d.]+), ([\d.]+), ([\d.]+)\)/)!
      .map(Number);
    const bezier = (a: number, b: number, t: number) =>
      3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
    const rider: ComicActor = {
      who: "tidefin",
      pose: "idle",
      begins: { x: -16 },
      legs: [{ at: 0, ms: 1000, to: { x: 0 } }],
      spot: SPOT,
    };
    for (let t = 0; t <= 1; t += 0.05) {
      const boat = -16 * (1 - bezier(y1, y2, t));
      const sat = wayAt(rider, 1000 * bezier(x1, x2, t)).x;
      // (A hundredth of a percent of the panel: under a tenth of a pixel.)
      expect(Math.abs(boat - sat), `${t}`).toBeLessThan(0.01);
    }
  });

  it("ends when the last of it does", () => {
    expect(timingEnds({})).toBe(0);
    expect(timingEnds({ at: 500 })).toBe(1100);
    expect(timingEnds({ at: 500, until: 2000, over: 400 })).toBe(2400);
    expect(
      timingEnds({
        until: 100,
        slide: { from: { x: 9, y: 0 }, at: 0, ms: 900 },
      }),
    ).toBe(900);
    expect(
      timingEnds({
        until: 100,
        grow: {
          from: { x: 0.2, y: 1 },
          about: { x: 50, y: 90 },
          at: 400,
          ms: 1200,
        },
      }),
    ).toBe(1600);
    expect(
      timingEnds({
        until: 100,
        tilts: { to: 8, about: { x: 50, y: 90 }, at: 1200, ms: 600 },
      }),
    ).toBe(1800);
  });

  it("keeps its panel playing until then", () => {
    const panel: ComicPanel = {
      backdrop: "black",
      width: 1,
      ms: 100,
      actors: [],
      props: [{ picture: "shallows-lantern", spot: SPOT, until: 3000 }],
    };
    expect(motionEnds(panel)).toBe(3600);
  });
});

describe("a thing handed over in a panel", () => {
  const PANEL: ComicPanel = {
    backdrop: "arena-day",
    width: 1,
    ms: 2000,
    actors: [],
  };
  const thing = { picture: "shallows-order", x: 0, up: 20, width: 20 } as const;

  it("is in one pair of hands at a time, in a still in the last", () => {
    const gave = { ...thing, until: 900 },
      took = { ...thing, from: 900 };
    for (const ms of [0, 899, 900, 5000])
      expect([ms, inHand(gave, ms), inHand(took, ms)]).toEqual([
        ms,
        ms < 900,
        ms >= 900,
      ]);
    expect([inHand(gave), inHand(took), inHand(thing)]).toEqual([
      false,
      true,
      true,
    ]);
  });

  it("keeps its panel playing until it is", () => {
    const late = (has: ComicActor["has"]) =>
      motionEnds({
        ...PANEL,
        actors: [{ who: "tidefin", pose: "idle", spot: SPOT, has }],
      });
    expect(late(thing)).toBe(2000);
    expect(late({ ...thing, until: 2600 })).toBe(2600);
    expect(late({ ...thing, from: 2700 })).toBe(2700);
  });
});

describe("what falls and then goes", () => {
  /** Every falling thing of every comic that fades out again. */
  const gone = COMICS.flatMap((comic) =>
    comic.pages.flatMap((page) =>
      page.panels.flatMap((panel) =>
        (panel.props ?? []).flatMap((p) =>
          "picture" in p && p.slide?.falls && p.until !== undefined
            ? [{ where: `${comic.id} ${page.id} ${p.picture}`, p }]
            : [],
        ),
      ),
    ),
  );

  /** Those that came down from above: a splash shoots up in sight first, and
   *  thins out as the last of it drops (story-c2-splash.test.ts). */
  const fallenIn = gone.filter(({ p }) => !p.grow);

  it("is out of sight first, under the ground or the frame, never in the air", () => {
    expect(gone.length).toBeGreaterThan(0);
    for (const { where, p } of gone) {
      const top = p.spot.bottom + p.spot.height;
      expect(top, `${where} ends in sight`).toBeLessThanOrEqual(
        p.slide!.lands ?? 0,
      );
    }
    for (const { where, p } of fallenIn)
      expect(p.until, `${where} goes before it is down`).toBeGreaterThanOrEqual(
        p.slide!.at + p.slide!.ms,
      );
  });

  it("begins over the frame, so it never appears in the air either", () => {
    expect(fallenIn.length).toBeGreaterThan(0);
    for (const { where, p } of fallenIn)
      expect(p.spot.bottom - p.slide!.from.y, where).toBeGreaterThanOrEqual(
        100,
      );
  });
});

describe("the poses a comic paints", () => {
  const facingUs = {
    who: "pyranda",
    skin: null,
    pose: "idle",
    at: 0.3,
    facing: "left",
    shell: false,
  } as const;

  // Chapter 6, 22 Dec: she began with her back to us in one panel and ended
  // as in the next; her back's art never loaded, and she was black boxes.
  it("keeps every way a pose looked before, whichever panel shows it last", () => {
    const turned = { ...facingUs, turnsFrom: ["up"] } as const;
    const other = { ...facingUs, turnsFrom: ["down"] } as const;
    for (const orders of [
      [turned, facingUs, other],
      [other, facingUs, turned],
    ]) {
      const poses = uniquePoses(orders);
      expect(poses).toHaveLength(1);
      expect(facingsOf(poses[0]).toSorted()).toEqual(["down", "left", "up"]);
    }
  });
});

describe("what the finale's figures do", () => {
  const fawn: ComicActor = { who: "fawnfare", pose: "idle", spot: SPOT };

  it("goes down a hole only once it is there, and its still is cut too", () => {
    const digs = { ...fawn, into: { bottom: 16, at: 1000 } };
    expect(actorFrame(digs, 984, 968, heldMove).ground).toBeUndefined();
    expect(actorFrame(digs, 1000, 984, heldMove).ground).toBe(16);
    expect(actorFrame(digs, Infinity, 984, heldMove, true).ground).toBe(16);
  });

  it("leans in about its middle, so its feet slide back as its brow comes", () => {
    const leans: ComicActor = {
      ...fawn,
      lean: 30,
      leans: { at: 500, ms: 400, about: 0.5 },
    };
    const at = (ms: number) => actorFrame(leans, ms, ms - 16, heldMove);
    // Upright and out of the way first, at its data's lean and spot after.
    expect(at(500).lean).toBe(0);
    expect(at(500).aside).toBeCloseTo(0.25);
    expect(at(900)).toMatchObject({ lean: 30, aside: 0 });
    expect(motionEnds(panelOf(leans))).toBeGreaterThanOrEqual(900);
  });

  it("changes its coat smoothly, from its own time on", () => {
    const changes: ComicActor = { ...fawn, changes: { at: 800, ms: 600 } };
    const seen = frames(changes).map((f) => f.changed);
    expect(seen[0]).toBe(0);
    expect(seen.at(-1)).toBe(1);
    seen.slice(1).forEach((now, i) => {
      expect(now - seen[i]).toBeGreaterThanOrEqual(0);
      expect(now - seen[i]).toBeLessThan(0.05);
    });
  });

  it("is a crowd as solid as one in the night air, and see-through on a wall", () => {
    const shape: ComicActor = { ...fawn, silhouette: true };
    expect(stillAlpha({ ...shape, haze: 0 })).toBe(1);
    expect(stillAlpha({ ...shape, haze: 0.4 })).toBe(1);
    expect(stillAlpha(shape)).toBeLessThan(1);
  });

  it("looks as tall as it does to someone small till its panel's motion ends", () => {
    const looms: ComicActor = {
      ...fawn,
      looms: { from: 2, about: { x: 50, y: 80 }, at: 2000, ms: 800 },
    };
    expect(motionEnds(panelOf(looms))).toBeGreaterThanOrEqual(2800);
  });
});

describe("the wash over a figure", () => {
  /** A colour's red, green and blue: "rgb(86, 55, 184)". */
  const parts = (color: string) => color.match(/\d+/g)!.map(Number);

  it("lays violet over an Echo, and lets its face and clothes through", () => {
    const { color, alpha } = washOf({ who: "wombolder", echo: true })!;
    const [red, green, blue] = parts(color);
    expect(blue).toBeGreaterThan(red!);
    expect(red).toBeGreaterThan(green!);
    // (At 0.42 a pink champion's stayed pink and a teal one's teal; at 0.72
    // the faces went flat: chapter 3's pages, 23 Dec.)
    expect(alpha).toBeGreaterThan(0.5);
    expect(alpha).toBeLessThan(0.7);
  });
  it("makes every champion's Echo violet, a green one's too", () => {
    // One plain violet left Pangrove's gray and Lumoth's slate blue (LEAD,
    // 23 Dec): green is violet's opposite, and shows through.
    for (const { id, color: own } of Object.values(CHARACTERS)) {
      const { color, alpha } = washOf({ who: id, echo: true })!;
      const [red, green, blue] = parts(color).map(
        (over, i) => over * alpha + ((own >> (16 - 8 * i)) & 255) * (1 - alpha),
      );
      const violet = (red! + blue!) / 2 - green!;
      expect(violet, `${id}'s Echo: red and blue over green`).toBeGreaterThan(
        45,
      );
    }
  });
  it("leaves a copy that is no Echo in its own colours, see-through", () => {
    // Inkpurr's, chapter 3: a player must not take it for an Echo.
    const copy: ComicActor = {
      who: "shadopus",
      pose: "idle",
      copy: true,
      spot: SPOT,
    };
    expect(washOf(copy)).toBeUndefined();
    expect(alphaAt(copy, Infinity)).toBe(COPY_ALPHA);
    expect(COPY_ALPHA).toBeLessThan(1);
  });
  it("leaves only a silhouette's shape, and everyone else as they are", () => {
    expect(washOf({ who: "wombolder", silhouette: true })).toEqual({
      color: "#000",
      alpha: 1,
    });
    expect(washOf({ who: "wombolder" })).toBeUndefined();
  });
});

describe("the ember Pyranda's tail keeps warm (chapter 6, still-warm)", () => {
  // It came to rest on an ear while the words said the tail (31 Dec).
  it("lifts off the ground and stays by the tail's tip", () => {
    const page = COMICS.find((c) => c.id === "ch6.wall")!.pages.find(
      (p) => p.id === "still-warm",
    )!;
    const [panel] = page.panels;
    const pyranda = panel!.actors.find((a) => a.who === "pyranda")!.spot;
    const ember = panel!.props!.find((p) => p.picture === "festival-ember")!;
    // Pyranda looks left: the tail is at the right, its flame at a third to
    // half of the height, under the head.
    const up = (ember.spot.bottom - pyranda.bottom) / pyranda.height;
    expect(ember.spot.x).toBeGreaterThan(pyranda.x + 5);
    expect(up).toBeGreaterThan(0.3);
    expect(up).toBeLessThan(0.5);
    const ground = ember.spot.bottom - ember.slide!.from.y!;
    expect(ground).toBeLessThan(pyranda.bottom);
  });
});
