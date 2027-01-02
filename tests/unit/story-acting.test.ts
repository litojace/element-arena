// Gestures in the story's comics (story/comic/acting): what an actor's acts
// make of it at a moment, and how the comics use them.
import { describe, expect, it, vi } from "vitest";
import {
  actingAt,
  actsAtRest,
  actsCalm,
  moodsOf,
  type Act,
} from "../../apps/client/src/story/comic/acting/acts";
import {
  GESTURES,
  gestureOf,
} from "../../apps/client/src/story/comic/acting/gestures";
import {
  hasMoreOn,
  inOwnLook,
  poseKey,
  type PoseOrder,
} from "../../apps/client/src/story/comic/comic-actors";
import {
  lidsAt,
  turnBlinks,
} from "../../apps/client/src/story/comic/acting/turn-lids";
import { isGuest } from "../../apps/client/src/story/comic/cast";
import {
  facingAt,
  gazeAt,
  inHand,
  moodAt,
} from "../../apps/client/src/story/comic/comic-timing";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";

vi.mock("phaser", () => ({ default: {} }));

const SEEN = { who: "voltkit", facing: "down", nearFull: false } as const;
const names = Object.keys(GESTURES) as (keyof typeof GESTURES)[];

describe("an actor's gestures", () => {
  it("are nothing before the first, and gone after one that ends", () => {
    const acts: Act[] = [{ does: "worry", at: 1000, until: 3000 }];
    expect(actingAt(acts, SEEN, 900, false)).toBeUndefined();
    expect(actingAt(acts, SEEN, 2000, false)!.lead!.came.upper).toBe(1);
    expect(actingAt(acts, SEEN, 3001, false)).toBeUndefined();
  });
  it("show in a still, which is as its panel ends", () => {
    for (const does of names) {
      const acting = actingAt([{ does }], SEEN, Infinity, true)!,
        { eases = 1 } = gestureOf(does);
      expect(acting, does).toBeDefined();
      for (const arm of [acting.lead, acting.other])
        if (arm) expect(arm.came, does).toEqual({ upper: eases, fore: eases });
    }
  });
  it("drag one who sits over the ground by its tail", () => {
    const seat = { ...SEEN, facing: "right", sits: true } as const,
      acts: Act[] = [
        { does: "dragged", at: 0 },
        { does: "stuck", at: 2000 },
      ],
      on = Array.from({ length: 24 }, (_, i) =>
        actingAt(acts, seat, 500 + 50 * i, false)!,
      );
    for (const { lean, trails, streams, sink, feet } of on) {
      // Away from what pulls, its bottom where it is, its tail drawn out.
      expect(lean).toBeGreaterThan(0.2);
      expect(trails).toBeGreaterThan(0.5);
      expect(streams).toBeGreaterThan(0.2);
      expect(sink).toBe(0);
      // Neither heel comes back under it.
      expect(Math.min(feet!.near, feet!.far)).toBeGreaterThan(0);
    }
    // Its paws scrabble one after the other: as one goes out, one comes back.
    const near = on.map(({ lead }) => lead!.upper),
      far = on.map(({ other }) => other!.upper);
    expect(Math.max(...near) - Math.min(...near)).toBeGreaterThan(0.5);
    for (let i = 1; i < on.length; i++)
      expect(
        (near[i] - near[i - 1]) * (far[i] - far[i - 1]),
      ).toBeLessThanOrEqual(1e-9);
  });
  it("have nobody on the way where Reduce motion has it there", () => {
    const seat = { ...SEEN, facing: "right", sits: true } as const,
      acts: Act[] = [
        { does: "start", at: 300 },
        { does: "dragged", at: 800 },
        { does: "bumped", at: 1900 },
        { does: "stuck", at: 2800 },
      ],
      end = actingAt(acts, seat, 9000, true);
    for (const ms of [0, 1000, 2000, 2900])
      expect(actingAt(acts, seat, ms, true)).toEqual(end);
  });
  it("wave the paw that leads from side to side, and no other", () => {
    const acts: Act[] = [{ does: "wave", at: 0 }],
      fore = Array.from({ length: 200 }, (_, i) =>
        actingAt(acts, SEEN, 300 + 5 * i, false)!,
      ),
      way = fore.map(({ lead }) => lead!.fore),
      out = (GESTURES.wave.front.lead.fore + 12) * (Math.PI / 180),
      turns = way.filter((at, i) => i && at > out && way[i - 1] <= out);
    expect(turns).toHaveLength(GESTURES.wave.pulse.times);
    expect(fore.every(({ other }) => other === undefined)).toBe(true);
  });
  it("wave side on with the paw up, out and up again, and keep it up", () => {
    const acts: Act[] = [{ does: "wave", at: 0 }],
      seen = Array.from({ length: 400 }, (_, i) =>
        actingAt(acts, { ...SEEN, facing: "left" }, 10 * i, false)!,
      ).filter((acting) => acting?.reach?.came.fore === 1),
      up = (acting: (typeof seen)[number]) =>
        acting.reach!.fore * (180 / Math.PI) > 120,
      goesOut = seen.filter((a, i) => i && !up(a) && up(seen[i - 1]!));
    expect(goesOut).toHaveLength(GESTURES.wave.pulse.times);
    expect(up(seen.at(-1)!)).toBe(true);
    // The head is back all the while, or the paw would be behind it.
    for (const { nod } of seen) expect(nod).toBeLessThan(-0.2);
  });
  it("pass into each other without a jump, in every view", () => {
    for (const facing of ["down", "left"] as const)
      for (const from of names)
        for (const to of names) {
          const acts: Act[] = [
            { does: from, at: 0 },
            { does: to, at: 900, until: 2400 },
          ];
          const seen = Array.from({ length: 290 }, (_, i) =>
            actingAt(acts, { ...SEEN, facing }, 300 + 8 * i, false),
          );
          for (const key of ["lean", "nod", "tail"] as const) {
            const way = seen.map((acting) => acting?.[key] ?? 0),
              steps = way.slice(1).map((at, i) => Math.abs(at - way[i])),
              all = Math.max(...way) - Math.min(...way);
            // In 8 ms, never over a tenth of all it moves, or what shows.
            expect(
              Math.max(...steps),
              `${from} to ${to}, ${key}, ${facing}`,
            ).toBeLessThanOrEqual(Math.max(all / 10, 1e-3));
          }
        }
  });
  it("reach their biggest moment, ease, and shift the weight to each side", () => {
    const acts: Act[] = [{ does: "explain", at: 0 }],
      at = (ms: number) => actingAt(acts, SEEN, ms, false)!,
      [peak, eased, still] = [at(900), at(1750), at(5600)];
    expect(peak.lead!.came.upper).toBeGreaterThan(0.97);
    expect(eased.lead!.came.upper).toBeLessThan(0.8);
    expect(Math.abs(eased.lean)).toBeLessThan(Math.abs(peak.lean) * 0.75);
    const shifts = Array.from(
      { length: 35 },
      (_, i) => at(1750 + 100 * i).lean,
    );
    expect(Math.min(...shifts)).toBeLessThan(eased.lean - 0.02);
    expect(Math.max(...shifts)).toBeGreaterThan(eased.lean + 0.02);
    // And then it is as its still has it.
    const shown = actingAt(acts, SEEN, Infinity, true)!;
    expect(still.lean).toBeCloseTo(shown.lean, 5);
    expect(still.lead!.came.upper).toBeCloseTo(shown.lead!.came.upper, 5);
  });
  it("let the still take over only when they are as it is", () => {
    const acts: Act[] = [{ does: "explain", at: 0 }],
      still = actingAt(acts, SEEN, Infinity, true)!;
    for (let ms = 0; ms < 6000; ms += 50)
      if (actsCalm(acts, "voltkit", ms))
        expect(actingAt(acts, SEEN, ms, false)!.lean, `${ms}`).toBeCloseTo(
          still.lean,
          3,
        );
    expect(actsCalm(acts, "voltkit", 900)).toBe(false);
    expect(actsCalm(acts, "voltkit", 6000)).toBe(true);
    expect(actsCalm(undefined, "voltkit", 0)).toBe(true);
  });
  it("lean to the paw that leads, the left one if the right has its own thing", () => {
    const acts: Act[] = [{ does: "offer" }],
      seen = (leadsLeft: boolean) =>
        actingAt(
          acts,
          { ...SEEN, who: "astrabun", leadsLeft },
          Infinity,
          true,
        )!;
    expect(seen(false).lean).toBeGreaterThan(0);
    expect(seen(true).lean).toBe(-seen(false).lean);
    expect(seen(true).nod).toBe(-seen(false).nod);
    expect(seen(true).swapped).toBe(true);
  });
  // Mossloth's claws came out from under its feet (31 Dec 2026).
  it("fold a seated Mossloth's long arms up before its belly", () => {
    for (const does of ["worry", "shy", "think", "laugh"] as const) {
      const fore = (sits: boolean) =>
        actingAt(
          [{ does }],
          { ...SEEN, who: "mossloth", sits },
          Infinity,
          true,
        )!.lead!.fore;
      expect(fore(true), does).toBeLessThan(fore(false) - 0.5);
    }
  });
  it("lead with the forearm behind the upper arm", () => {
    const arm = actingAt([{ does: "offer", at: 0 }], SEEN, 400, false)!.lead!;
    expect(arm.came.upper).toBeGreaterThan(arm.came.fore);
  });
  it("leave a figure's measured size and its plain picture alone", () => {
    const order: PoseOrder = {
      who: "voltkit",
      skin: null,
      pose: "idle",
      at: 0,
      facing: "down",
      shell: false,
    };
    const acts = { ...order, acts: [{ does: "cheer" }] as Act[] };
    expect(poseKey(acts)).not.toBe(poseKey(order));
    expect(hasMoreOn(acts)).toBe(true);
    expect(poseKey(inOwnLook(acts))).toBe(poseKey(order));
  });
  it("end as the panel leaves them: one that is over is not in its still", () => {
    expect(actsAtRest([{ does: "nod", at: 1, until: 900 }])).toBeUndefined();
    expect(
      actsAtRest([
        { does: "nod", at: 1 },
        { does: "shy", at: 9 },
      ]),
    ).toEqual([{ does: "shy", paw: undefined }]);
  });
  it("bring their face, unless the actor has its own by then", () => {
    const acts: Act[] = [{ does: "worry", at: 1000 }];
    expect(moodsOf({ acts })).toEqual([{ at: 1000, mood: "worried" }]);
    expect(moodsOf({ acts, moods: [{ at: 800, mood: "sad" }] })).toEqual([
      { at: 800, mood: "sad" },
    ]);
  });
});

/** Every actor of every panel, and where. */
const EVERYONE = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.flatMap((panel) =>
      (panel.actors ?? []).map(
        (a) => [`${comic.id} ${page.id} ${a.who}`, a] as const,
      ),
    ),
  ),
);
/** Those that act. */
const ACTED = EVERYONE.filter(([, a]) => a.acts?.length);
/** How long a change of face takes (face-change.ts): shut in the middle. */
const SHUTS = 70,
  CHANGES = 170;
const faceAt = (a: ComicActor, ms: number) =>
  `${moodAt(a, ms) ?? "normal"} ${gazeAt(a, ms) ?? ""}`;
/** When its eyes shut for another face, ms. */
const shutsOf = (a: ComicActor) =>
  [...new Set([...moodsOf(a), ...(a.gazes ?? [])].map(({ at }) => at))]
    .filter((at) => at > 0 && faceAt(a, at) !== faceAt(a, at - 1))
    .sort((x, y) => x - y);

describe("the comics' acting", () => {
  it("is somewhere, told in order, by champions", () => {
    expect(ACTED.length).toBeGreaterThan(5);
    for (const [where, a] of ACTED) {
      expect(isGuest(a.who), where).toBe(false);
      const starts = a.acts!.map(({ at = -1 }) => at);
      expect(starts, where).toEqual([...starts].sort((x, y) => x - y));
    }
  });
  // The film's rule, which the story keeps too (owner, 31 Dec): the face shows
  // what is meant before the body does it.
  it("shows each face before its gesture moves anything", () => {
    for (const does of names)
      expect(
        actingAt([{ does, at: 0 }], SEEN, CHANGES, false),
        does,
      ).toBeUndefined();
    const late = ACTED.flatMap(([where, a]) =>
      a.acts!.flatMap(({ at, does }) =>
        (a.moods ?? [])
          .filter(
            (m) =>
              at !== undefined &&
              m.at > at + CHANGES &&
              m.at < at + 600 &&
              faceAt(a, m.at) !== faceAt(a, m.at - 1),
          )
          .map((m) => `${where}: ${does} at ${at}, ${m.mood} at ${m.at}`),
      ),
    );
    expect(late).toEqual([]);
  });
  it("turns no head with open eyes, acting or not", () => {
    const open: string[] = [];
    for (const [where, a] of EVERYONE)
      for (const { at } of a.turns ?? []) {
        if (at <= 0 || facingAt(a, at) === facingAt(a, at - 1)) continue;
        if (lidsAt(a, at) !== 0) open.push(`${where} turns at ${at}`);
        // (Turns in one whirl are behind one blink.)
        const near = (from: number, to: number) =>
          a.turns!.some((t) => t.at >= at + from && t.at <= at + to);
        if (!near(-400, -1)) expect(lidsAt(a, at - 100), where).toBeUndefined();
        expect(lidsAt(a, at + 101), where).toBe(near(1, 400) ? 0 : undefined);
      }
    expect(open).toEqual([]);
  });
  it("never shuts its eyes twice in a row", () => {
    const twice: string[] = [];
    for (const [where, a] of ACTED) {
      const shuts = [
        ...shutsOf(a),
        ...turnBlinks(a),
        ...(a.beats ?? []).filter((b) => b.pose === "blink").map((b) => b.at),
      ].sort((x, y) => x - y);
      for (let i = 1; i < shuts.length; i++)
        // (At the very same moment they are one.)
        if (shuts[i]! > shuts[i - 1]! && shuts[i]! - shuts[i - 1]! < 600)
          twice.push(`${where} at ${shuts[i - 1]} and ${shuts[i]}`);
    }
    expect(twice).toEqual([]);
  });
  // Tidefin held out its left paw and leaned to its right (31 Dec 2026).
  it("leans to the paw that is free to lead", () => {
    const wrong: string[] = [];
    for (const [where, a] of ACTED)
      for (const { at = 0, does, paw } of a.acts!) {
        const { front } = gestureOf(does),
          full = a.has && !a.has.hugged && inHand(a.has, at);
        // (Duskveil's lantern is its own, and it has no arms to lead with.)
        if (!front || !full || a.who === "duskveil") continue;
        if (facingAt(a, at) !== "down") continue;
        if (paw !== "left") wrong.push(`${where} ${does} at ${at}`);
      }
    expect(wrong).toEqual([]);
  });
});
