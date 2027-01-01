// The comics' figures: the guests who aren't champions
// (apps/client/src/story/comic/cast/), what bends or lies down in a panel,
// and where the camera leaves them.
import { describe, expect, it, vi } from "vitest";
import { CLOSE_MS } from "../../apps/client/src/animation/face-change";
import { moodsOf } from "../../apps/client/src/story/comic/acting/acts";
import type { Facing } from "../../apps/client/src/story/comic/comic-types";
import {
  GUESTS,
  crownOf,
  faceOf,
} from "../../apps/client/src/story/comic/cast";
import {
  cragmuffBody,
  hornLight,
  lying,
} from "../../apps/client/src/story/comic/cast/cragmuff-rig";
import {
  actorFrame,
  cameraOf,
  crestAt,
  facingAt,
  motionEnds,
  throughCamera,
} from "../../apps/client/src/story/comic/comic-timing";
import {
  heldMove,
  poseKey,
} from "../../apps/client/src/story/comic/comic-actors";
import {
  cragmuffPlacements,
  cragmuffPose,
  type CragmuffCue,
} from "../../apps/client/src/boss-cragmuff";
import { CRAGMUFF_CROWNED } from "../../apps/client/src/boss-redesign/cragmuff-crowned/design";
import { useBossRedesign } from "../../apps/client/src/boss-redesign/registry";
import { championRig } from "../../apps/client/src/story/comic/cast/champion";
import { bareHeadedAssets } from "../../apps/client/src/story/comic/cast/bare-head";
import { emptyHandedAssets } from "../../apps/client/src/story/comic/cast/empty-hands";
import { singedAssets } from "../../apps/client/src/story/comic/cast/singed-yuzu";
import { orderFor } from "../../apps/client/src/story/comic/comic-stage";
import { rigAssets } from "../../apps/client/src/animation/assets";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";
import {
  CHAMPION_SKINS,
  CHAMPION_SKIN_BY_ID,
} from "../../packages/shared/src/shop";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { PREMIERE_FILM } from "../../apps/client/src/story/premiere/film";
import type { Guest } from "../../apps/client/src/story/comic/cast/guest";
import { SCENERY_SETS } from "../../apps/client/src/story/comic/scenery/paint/sets";

vi.mock("phaser", () => ({ default: {} }));

const panels = [...COMICS, PREMIERE_FILM].flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.map((panel, i) => ({
      at: `${comic.id}/${page.id}/${i}`,
      panel,
    })),
  ),
);

describe("a comic's figures", () => {
  // Sir Prickle, 22 Dec: its spear went lower than its feet, so it stood on
  // the spear, floating over its own shadow. A figure stands on its lowest
  // solid point (figure-box.ts).
  it("has nothing in a guest's hand reach lower than its feet", () => {
    /** The pets' ground, in their art's 100 units (pets/pet-art.ts), and as
     *  much under it as a picture's clear edge takes. */
    const GROUND = 92,
      EDGE = 2.5;
    const sizes = new Map(
      SCENERY_SETS.flatMap((set) =>
        Object.entries<{ w: number; h: number }>(set.pictures),
      ),
    );
    let held = 0;
    for (const [id, guest] of Object.entries<Guest>(GUESTS))
      for (const { picture, on, at } of guest.carries ?? []) {
        if (!on) continue; // round the whole figure: a bubble it floats in
        const { w, h } = sizes.get(picture)!;
        for (const [view, place] of Object.entries(at)) {
          held++;
          expect(
            place.y + (place.w * h) / w,
            `${id}'s ${picture}, ${view}`,
          ).toBeLessThan(GROUND + EDGE);
        }
      }
    expect(held).toBeGreaterThan(0);
  });

  // The sprout's panel, 22 Dec: the camera tilted up and "YOU" slid off the
  // panel's foot. Chapter 2's pearls: cut in half until the camera drew back.
  it("keeps each name under a fighter inside the panel, first shot to last", () => {
    // story.css, .sc-you: its foot this far under the feet (1.3em of 12 px
    // and 8 px), in percent of the shortest panel (247 px, at 667×375), and
    // never under 4.5% before the camera.
    const UNDER_FEET = ((1.3 * 12 + 8) / 247) * 100;
    for (const { at, panel } of panels)
      for (const a of panel.actors) {
        if (!a.tag) continue;
        const { from, to } = cameraOf(panel);
        for (const [shot, camera] of Object.entries({ from, to })) {
          const shown = (y: number, x = a.spot.x) =>
            throughCamera({ x, y }, { width: 100, height: 100 }, camera);
          // A camera on its way down from the sky hasn't come to them yet:
          // not even their head is in (chapter 3's first panel).
          if (shown(100 - a.spot.bottom - a.spot.height).y >= 100) continue;
          // Nor has a shot of someone else, with them past its side (chapter
          // 5's "Don't look at me").
          const { x } = shown(0);
          if (x < -10 || x > 110) continue;
          const foot = shown(100 - Math.max(4.5, a.spot.bottom - UNDER_FEET));
          expect
            .soft(foot.y, `${at}: ${a.who}'s name, ${shot}`)
            .toBeLessThan(99.5);
        }
      }
  });

  // The coach's first panel, 22 Dec: the name's 4.5% floor (story.css)
  // pushed it up to 3 px from the feet of a fighter standing at 12%.
  it("stands a fighter with its name high enough for the name to fit", () => {
    for (const { at, panel } of panels)
      for (const a of panel.actors)
        if (a.tag)
          expect(a.spot.bottom, `${at}: ${a.who}'s foot`).toBeGreaterThan(12.9);
  });

  // Plan A, 22 Dec: "you" waved, and a gate opened under a Mythical skin.
  // The rig's wave and victory are a champion's whole arena entrance and
  // finale, with its skin's own: one hides, one flies, one brings a gate.
  it('asks "you", who may be anyone in any skin, for no entrance or finale', () => {
    for (const { at, panel } of panels)
      for (const a of panel.actors) {
        // (A silhouette's wave is one plain wave: animation/plain-wave.ts.)
        if (a.who !== "you" || a.silhouette) continue;
        const moves = [
          a.pose,
          ...[...(a.holds ?? []), ...(a.beats ?? [])].map((m) => m.pose),
        ];
        for (const move of ["wave", "victory"])
          expect(moves, `${at}`).not.toContain(move);
      }
  });

  it("has no guest that no panel draws", () => {
    const drawn = new Set(
      panels.flatMap((p) => p.panel.actors.map((a) => a.who)),
    );
    for (const id of Object.keys(GUESTS)) expect(drawn, id).toContain(id);
  });
});

describe("a crest that bends (Pangrove's sprout)", () => {
  const sprout: ComicActor = {
    who: "pangrove",
    pose: "idle",
    crest: { lean: 0.8, tugs: [2000] },
    spot: { x: 50, bottom: 14, height: 54 },
  };

  it("holds its lean, and tugs further the same way once, with no jump", () => {
    expect(crestAt({ ...sprout, crest: undefined }, 0)).toBeUndefined();
    expect(crestAt(sprout, 0)).toBe(0.8);
    expect(crestAt(sprout, 2210)).toBeCloseTo(1.2);
    expect(crestAt(sprout, 5000)).toBe(0.8);
    for (let ms = 1900; ms < 2600; ms += 16)
      expect(
        Math.abs(crestAt(sprout, ms + 16)! - crestAt(sprout, ms)!),
        `${ms} ms`,
      ).toBeLessThan(0.06);
  });

  it("only leans with Reduce motion", () => {
    expect(actorFrame(sprout, 2210, 2200, heldMove, true).crest).toBe(0.8);
    expect(actorFrame(sprout, 2210, 2200, heldMove).crest).toBeCloseTo(1.2);
  });

  it("keeps its panel playing until the last tug is over", () => {
    const panel = { width: 1, ms: 100, backdrop: "columns", actors: [sprout] };
    expect(motionEnds(panel as never)).toBeGreaterThanOrEqual(2420);
  });
});

describe("a tail to Snoozaku", () => {
  it("from its side stops at its cheek's edge, not at its eye", () => {
    // Its face was marked on a narrower head: a tail ran on to its eye.
    const { left, right } = faceOf({
      who: "snoozaku",
      pose: "idle",
      facing: "down",
      spot: { x: 50, bottom: 36, height: 24 },
    })!;
    // (The moon's: its lamp and its cap reach past them.)
    expect(left).toBeLessThanOrEqual(0.16);
    expect(right).toBeGreaterThanOrEqual(0.85);
  });
});

describe("a Keeper's crown", () => {
  // The finale's bench, 27 Dec: words lay over Tidelotl's pearl.
  it("is marked on its brow from every side but the back", () => {
    const pearl = (facing: Facing) =>
      crownOf({
        who: "tidelotl",
        pose: "idle",
        facing,
        spot: { x: 50, bottom: 6, height: 40 },
      });
    const middle = (facing: Facing) => {
      const { left, right } = pearl(facing)!;
      return (left + right) / 2;
    };
    // Near its middle from the front, and on the side it looks to.
    expect(Math.abs(middle("down") - 0.5)).toBeLessThan(0.06);
    expect(middle("left")).toBeLessThan(0.4);
    expect(middle("right")).toBeCloseTo(1 - middle("left"));
    expect(pearl("up")).toBeUndefined();
  });
});

describe("Cragmuff in a comic", () => {
  it("dims and lights its horns either side of how they always are", () => {
    expect(hornLight(0.5)).toEqual({ dim: 0, glow: 0 });
    expect(hornLight(0).dim).toBe(1);
    expect(hornLight(1).glow).toBeGreaterThan(1);
  });

  // 2.0's wool hangs lower: with the classic's pose it lay on a single tuft,
  // its hooves out of sight, as if it floated.
  it("lies with its hooves on the floor and its belly no lower", () => {
    useBossRedesign("grumblecrag", CRAGMUFF_CROWNED);
    const { frames, splits } = CRAGMUFF_CROWNED.pictures!.raid!;
    /** How far a piece reaches under its own origin, all its cells. */
    const reach = (piece: string) =>
      Math.max(
        ...[piece, ...(splits[piece] ?? [])].map(
          (cell) => frames[cell].h / frames[cell].q - frames[cell].oy,
        ),
      );
    const rest = { breath: 0, phase: 1, time: 0, castAge: 9 } as CragmuffCue;
    const placed = (down: number, facing: number) => {
      const pose = { ...cragmuffPose(rest), ...lying(down) };
      const { hooves, images } = cragmuffPlacements(
        pose,
        facing,
        1,
        0,
        true,
        "raid",
        CRAGMUFF_CROWNED.build,
      );
      const body = images.find((i) => i.key === "body")!;
      return {
        hoof: Math.max(...hooves.map((h) => h.y)),
        belly: body.y + reach(body.piece) * body.sy,
      };
    };
    for (const facing of [0, 1, 2, 3, 4]) {
      const [stood, laid] = [placed(0, facing), placed(1, facing)];
      const at = `facing ${facing}`;
      expect(Math.abs(laid.hoof - stood.hoof), at).toBeLessThan(2.5);
      expect(laid.belly - laid.hoof, at).toBeLessThan(8);
      expect(laid.belly - laid.hoof, at).toBeGreaterThan(-6);
    }
  });

  it("starts and ends each move where it stands, but for the bonk's hit", () => {
    for (const move of ["blink", "idle"] as const)
      for (const k of [0, 1])
        expect(Math.abs(cragmuffBody(move, k).head ?? 0), move).toBeLessThan(
          1e-9,
        );
    // Its head goes down into the pillar, further than it drew back.
    const hit = cragmuffBody("basic", 0.46);
    expect(hit.head).toBeGreaterThan(0.5);
    expect(cragmuffBody("basic", 1).head).toBeCloseTo(0);
  });
});

describe("a champion with nothing on its head", () => {
  const drawing = (url: string) => atob(url.split(",")[1]);

  it("leaves Sunbara's yuzu out of every view, and nothing else", () => {
    const own = rigAssets("sunbara"),
      bare = bareHeadedAssets("sunbara");
    const changed = own.flatMap((a, i) =>
      drawing(bare[i].url) === drawing(a.url) ? [] : [i],
    );
    expect(changed.map((i) => own[i].key).sort()).toEqual(
      ["down", "left", "right", "up"].map((d) => `rig-sunbara-${d}-flame`),
    );
    for (const i of changed)
      expect(drawing(bare[i].url)).toMatch(/^<svg\b[^>]*><\/svg>$/);
  });
});

describe("a champion with nothing in its hands", () => {
  const drawing = (url: string) => atob(url.split(",")[1]);

  it("leaves Duskveil's lantern and its light out of every view, and nothing else", () => {
    const own = rigAssets("duskveil"),
      empty = emptyHandedAssets("duskveil");
    expect(empty).toHaveLength(own.length);
    const changed = own.flatMap((a, i) => {
      expect(empty[i].key).not.toBe(a.key);
      return drawing(empty[i].url) === drawing(a.url) ? [] : [i];
    });
    // (From the right it is the left's mirrored: mirrored-art.test.ts.)
    expect(changed.map((i) => own[i].key).sort()).toEqual(
      ["down", "left", "up"].map((d) => `rig-duskveil-${d}-tail`),
    );
    for (const i of changed) {
      const svg = drawing(empty[i].url).split("</defs>").pop()!;
      expect(svg).not.toContain("data-held");
      expect(svg, own[i].key).not.toContain("shine)");
      // The crook it hung from stays.
      expect(svg).toMatch(/<path/);
    }
  });

  it("says so when a champion holds nothing", () => {
    expect(() => emptyHandedAssets("mystowl")).toThrow(/mystowl/);
  });

  // The mallet is two pieces, a handle and a head: its head once stayed in
  // the air before a bunny with nothing in its paws.
  it("takes every piece of a held thing", () => {
    const own = rigAssets("astrabun"),
      empty = emptyHandedAssets("astrabun");
    expect(own.some((a) => drawing(a.url).includes('data-held="head"'))).toBe(
      true,
    );
    for (const a of empty)
      expect(drawing(a.url), a.key).not.toContain("data-held");
  });

  // The rig dresses itself in its pose's skin each frame, and "no skin" put
  // the lantern back in the first frame.
  it("stays so as the rig plays, in every view", () => {
    const drawn = new Map<object, string>();
    const hidden = new Set<object>();
    /** Whatever Phaser object the rig asks for: it takes every call. */
    const thing = (key = ""): any => {
      const own: Record<string, unknown> = {
        x: 0,
        y: 0,
        rotation: 0,
        flipX: false,
        frame: { source: { resolution: 1 } },
      };
      const it: any = new Proxy(own, {
        get: (o, name: string) =>
          name in o
            ? o[name]
            : name === "texture"
              ? { key: drawn.get(it) }
              : name === "setTexture"
                ? (next: string) => (drawn.set(it, next), it)
                : name === "setVisible"
                  ? (seen: boolean) => (
                      seen ? hidden.delete(it) : hidden.add(it),
                      it
                    )
                  : name.startsWith("scale")
                    ? 1
                    : () => it,
      });
      // The body's parts, not the light at its hand.
      if (key.startsWith("rig-")) drawn.set(it, key);
      return it;
    };
    const scene: any = {
      time: { now: 0 },
      textures: { exists: () => true },
      add: {
        container: () => thing(),
        graphics: () => thing(),
        image: (_x: number, _y: number, key: string) => thing(key),
      },
    };
    const order = {
      who: "duskveil",
      skin: null,
      pose: "idle",
      at: 0.3,
      shell: false,
      emptyHands: true,
    } as const;
    for (const facing of ["down", "left", "right", "up"] as const) {
      drawn.clear();
      const pose = { ...order, facing };
      const rig = championRig("duskveil", pose, {} as never)(scene, 0, pose);
      const move = { held: "idle", speed: 0 } as const;
      for (const now of [0, 16, 32])
        rig.render(
          { order: pose, ...move, mood: undefined, crest: undefined },
          0,
          0,
          now,
          1,
          1,
        );
      const shown = [...drawn].flatMap(([it, key]) =>
        hidden.has(it) ? [] : [key],
      );
      expect(shown.length).toBeGreaterThan(5);
      for (const key of shown)
        expect(key, facing).toMatch(
          new RegExp(`^rig-duskveil-${facing}-.*~empty-handed$`),
        );
    }
  });

  it("is another picture than the same pose with the lantern", () => {
    const actor: ComicActor = {
      who: "duskveil",
      pose: "idle",
      spot: { x: 50, bottom: 14, height: 54 },
    };
    const you = { champion: "voltkit", skin: null } as const;
    const key = (a: ComicActor) => poseKey(orderFor(a, you));
    expect(key({ ...actor, emptyHands: true })).not.toBe(key(actor));
  });

  it('is never asked of "you", whose skin may hold anything', () => {
    for (const { at, panel } of panels)
      for (const a of panel.actors)
        if (a.emptyHands) expect(a.who, at).not.toBe("you");
  });
});

describe("Halcyra's determined look", () => {
  // In profile the game draws that brow up on its gem. Its own look from the
  // side has a stern brow already.
  it("is asked for only while it faces you", () => {
    for (const { at, panel } of panels)
      for (const a of panel.actors) {
        if (a.who !== "halcyra") continue;
        for (const m of moodsOf(a))
          // (A new face is seen once the eyes have shut for it.)
          if (m.mood === "focus")
            expect(facingAt(a, m.at && m.at + CLOSE_MS), at).toBe("down");
      }
  });
});

describe("a costume in a panel", () => {
  const you = { champion: "voltkit", skin: null } as const;
  const actor: ComicActor = {
    who: "glacelle",
    pose: "idle",
    spot: { x: 50, bottom: 14, height: 54 },
  };

  it("dresses a champion, and is another picture than its own look", () => {
    const skin = CHAMPION_SKINS.find((s) => s.champion === "glacelle")!.id;
    const order = orderFor({ ...actor, wears: skin }, you);
    expect(order.skin).toEqual({ skin });
    expect(poseKey(order)).not.toBe(poseKey(orderFor(actor, you)));
  });

  it("is a skin of the champion who wears it, and never yours", () => {
    for (const { at, panel } of panels)
      for (const { who, wears } of panel.actors) {
        if (!wears) continue;
        expect(who, at).not.toBe("you");
        expect(CHAMPION_SKIN_BY_ID[wears]?.champion, `${at}: ${wears}`).toBe(
          who,
        );
      }
  });
});

describe("Sunbara's singed yuzu", () => {
  const drawing = (url: string) => atob(url.split(",")[1]);

  it("has a stripe over the fruit in every view, and nothing else changes", () => {
    const own = rigAssets("sunbara"),
      singed = singedAssets("sunbara");
    const changed = own.flatMap((a, i) => {
      expect(singed[i].key).not.toBe(a.key);
      const [was, is] = [drawing(a.url), drawing(singed[i].url)];
      if (was === is) return [];
      // Only added to: what was there is all there, in its order.
      expect(is.replace(/(<path [^>]*stroke="none"[^>]*\/>){3}/, "")).toBe(was);
      expect(is, a.key).not.toContain("NaN");
      return [a.key];
    });
    expect(changed.sort()).toEqual(
      ["down", "left", "right", "up"].map((d) => `rig-sunbara-${d}-flame`),
    );
  });

  it("says so when a champion carries none", () => {
    expect(() => singedAssets("mystowl")).toThrow(/mystowl/);
  });

  it("is another picture than the whole one, and never asked of a skin", () => {
    const actor: ComicActor = {
      who: "sunbara",
      pose: "idle",
      spot: { x: 50, bottom: 14, height: 40 },
    };
    const you = { champion: "voltkit", skin: null } as const;
    const key = (a: ComicActor) => poseKey(orderFor(a, you));
    expect(key({ ...actor, singed: true })).not.toBe(key(actor));
    for (const { at, panel } of panels)
      for (const a of panel.actors)
        if (a.singed) expect(a.who, at).toBe("sunbara");
  });
});
