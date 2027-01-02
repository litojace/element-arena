// The sheets of acting (story/comic/acting/sheets): everybody who talks does
// something with it, and nothing they do fights what their page has them do.
import { describe, expect, it, vi } from "vitest";
import { gestureOf } from "../../apps/client/src/story/comic/acting/gestures";
import { mannerOf } from "../../apps/client/src/story/comic/acting/manners";
import {
  ACTING_SHEETS,
  partNames,
  withActing,
} from "../../apps/client/src/story/comic/acting/sheets";
import { turnedInPlace } from "../../apps/client/src/story/comic/acting/sheets/turned-in-place";
import { isGuest } from "../../apps/client/src/story/comic/cast";
import {
  asleepAt,
  facingAt,
  gazeAt,
  heldAt,
  motionEnds,
} from "../../apps/client/src/story/comic/comic-timing";
import type {
  Comic,
  ComicActor,
} from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { TRIGGER_MS } from "../../apps/client/src/story/comic/move-ms";
import { sheetKey } from "../../apps/client/src/story/comic/sheet-key";

vi.mock("phaser", () => ({ default: {} }));

const PANELS = COMICS.filter(({ id }) => ACTING_SHEETS[id]).flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.map((panel, i) => ({
      panel,
      names: partNames(panel.actors),
      parts: ACTING_SHEETS[comic.id]![sheetKey(page.id, i)] ?? {},
      where: `${comic.id} ${sheetKey(page.id, i)}`,
    })),
  ),
);
/** Moves of the rig that are its arms' own, and those of them it holds. */
const ARMS_OWN = /^(wave|victory|basic|skill\d|dash)$/,
  HELD_UP = /^(wave|victory)$/;
/** How long an act's arms take to go back, or there, at most, ms. */
const BACK_MS = 500;

/** An Echo or a copy only has the face it copied. */
const isCopy = ({ echo, copy }: ComicActor) => !!(echo || copy);

/** When an act has its arms away from where they hang. */
function armsOut({ who, acts = [] }: ComicActor) {
  const { slow } = who === "you" || isGuest(who) ? { slow: 1 } : mannerOf(who);
  return acts.flatMap(({ does, at = 0, until }, i) => {
    const { front, side } = gestureOf(does);
    if (!front && !side) return [];
    const next = acts[i + 1]?.at ?? Infinity;
    return [
      {
        does,
        from: at + 150 * slow,
        to: until ?? (next === Infinity ? next : next + BACK_MS * slow),
      },
    ];
  });
}

describe("the sheets of acting", () => {
  it("have something for every champion who talks, or say why not", () => {
    const silent = PANELS.flatMap(({ panel, names, parts, where }) =>
      (panel.bubbles ?? []).flatMap(({ who, from, offstage }) => {
        const at = from ?? panel.actors.findIndex((a) => a.who === who),
          actor = panel.actors[at];
        if (!actor || offstage || isGuest(who) || isCopy(actor)) return [];
        if (asleepAt(actor, 0) || actor.acts || parts[names[at]!]) return [];
        return [`${where}: ${names[at]}`];
      }),
    );
    expect(silent).toEqual([]);
  });

  it("leave the Echoes and the copies alone", () => {
    for (const { panel, where } of PANELS)
      for (const actor of panel.actors)
        if (isCopy(actor)) expect(actor.acts, where).toBeUndefined();
  });

  it("hold one pose from the start in the scenery", () => {
    for (const { panel, where } of PANELS)
      for (const { layer, who, acts = [] } of panel.actors)
        if (layer && acts.length)
          expect(
            acts.map(({ at }) => at),
            `${where}, ${who}`,
          ).toEqual([undefined]);
  });

  it("go on in order, each back before the next if it goes back", () => {
    for (const { panel, where } of PANELS)
      for (const { who, acts = [] } of panel.actors)
        acts.forEach(({ at = -1, until = Infinity }, i) => {
          const next = acts[i + 1]?.at ?? Infinity;
          expect(next, `${where}, ${who}, act ${i}`).toBeGreaterThan(at);
          expect(until, `${where}, ${who}, act ${i}`).toBeGreaterThan(at + 600);
        });
  });

  it("leave the arms to a move that has them, and to who walks", () => {
    const fights = PANELS.flatMap(({ panel, where }) =>
      panel.actors.flatMap((actor) => {
        const { beats = [], legs = [], walkIn, reach } = actor;
        const busy = [
          ...beats
            .filter(({ pose }) => ARMS_OWN.test(pose))
            .map(({ at, pose }) => ({ why: pose, at, end: at + TRIGGER_MS })),
          ...legs
            .filter(({ gait }) => gait)
            .map(({ at, ms, gait }) => ({ why: gait!, at, end: at + ms })),
          // (Who is pulled in is on no feet: its arms are its own.)
          ...(walkIn && walkIn.how !== "pulled"
            ? [{ why: "walks in", at: walkIn.at ?? 0, end: walkIn.ms }]
            : []),
          ...(reach
            ? [{ why: "reaches", at: reach.at, end: reach.until ?? Infinity }]
            : []),
        ];
        return armsOut(actor).flatMap(({ does, from, to }) => [
          ...busy
            .filter(({ at, end }) => from < end && to > at)
            .map(({ why }) => `${where}, ${actor.who}: ${does} as it ${why}s`),
          ...[from, to === Infinity ? 1e9 : to]
            // (One paw waves out of a victory as it does out of any pose.)
            .filter((ms) => does !== "wave" && HELD_UP.test(heldAt(actor, ms)))
            .map(() => `${where}, ${actor.who}: ${does}, its arms up`),
        ]);
      }),
    );
    expect(fights).toEqual([]);
  });

  it("hold no page up", () => {
    for (const { panel, where } of PANELS) {
      const actors = panel.actors.map((a) => ({ ...a, acts: undefined }));
      expect(motionEnds(panel), where).toBe(motionEnds({ ...panel, actors }));
    }
  });
});

describe("laying a sheet over a comic", () => {
  const PLAN_A = COMICS.find(({ id }) => id === "ch1.planA")!;
  /** Its page "wonky" as it is written, with no acting. */
  const comic = (actor: Partial<ComicActor>): Comic => ({
    ...PLAN_A,
    pages: PLAN_A.pages.map((page) => ({
      ...page,
      panels: page.panels.map((panel) => ({
        ...panel,
        actors: panel.actors.map((a) => ({
          ...a,
          ...{ acts: undefined, facing: "right" as const, turns: undefined },
          ...actor,
        })),
      })),
    })),
  });
  const wonky = (actor: Partial<ComicActor>) =>
    withActing(comic(actor)).pages.find(({ id }) => id === "wonky")!.panels[0]!
      .actors[0]!;

  it("times an act by its bubble, and gives it its face there", () => {
    const { acts, moods } = wonky({ moods: [{ at: 700, mood: "happy" }] });
    expect(acts).toMatchObject([{ does: "point", at: 500 }]);
    expect(moods).toEqual([{ at: 500, mood: "worried" }]);
  });
  it("puts it in the place of the move it stands for, and of no other", () => {
    const beats = [
      { at: 700, pose: "basic" as const },
      { at: 2500, pose: "jump" as const },
    ];
    expect(wonky({ beats }).beats).toEqual([beats[1]]);
  });
  it("won't be laid over acts its page has already", () => {
    expect(() => wonky({ acts: [{ does: "nod" }] })).toThrow(/wombolder/);
  });
});

describe("turning to the front for a line", () => {
  const TO_YOU: ComicActor = {
    who: "wombolder",
    pose: "idle",
    facing: "right",
    spot: { x: 30, bottom: 10, height: 50 },
  };
  const seen = (actor: ComicActor, ms: number) => [
    facingAt(actor, ms),
    gazeAt(actor, ms),
  ];

  it("keeps its eyes on whom it faced, and goes back to them", () => {
    const actor = turnedInPlace(
      TO_YOU,
      [{ at: 500, until: 2000, front: true }, { at: 2100 }],
      "here",
    );
    expect(seen(actor, 499)).toEqual(["right", undefined]);
    expect(seen(actor, 500)).toEqual(["down", "right"]);
    expect(seen(actor, 2000)).toEqual(["right", undefined]);
    expect(actor.spot).toEqual(TO_YOU.spot);
  });
  it("turns once for cues that follow each other, and stays to the end", () => {
    const actor = turnedInPlace(
      TO_YOU,
      [
        { at: 500, until: 1400, front: true },
        { at: 1500, front: true },
      ],
      "here",
    );
    expect(actor.turns).toEqual([{ at: 500, facing: "down" }]);
  });
  it("opens the panel so, for a cue from its start", () => {
    const actor = turnedInPlace(TO_YOU, [{ front: true }], "here");
    expect(actor.turns).toEqual([]);
    expect(seen(actor, 0)).toEqual(["down", "right"]);
  });
  it("says which cue can't be told there", () => {
    const front = { at: 500, front: true } as const;
    expect(() => turnedInPlace(TO_YOU, [front, { at: 900 }], "a page")).toThrow(
      /a page is still turned down at 900/,
    );
    expect(() =>
      turnedInPlace({ ...TO_YOU, facing: "down" }, [front], "a page"),
    ).toThrow(/a page isn't side on at 500/);
    const turns = [{ at: 800, facing: "left" as const }];
    expect(() =>
      turnedInPlace({ ...TO_YOU, turns }, [front], "a page"),
    ).toThrow(/a page turns by itself after 500/);
  });
  it("turns side on who has its back to us, and back again", () => {
    const behind = { ...TO_YOU, facing: "up" } as const,
      wave = { at: 500, until: 2000, faces: "left" } as const,
      actor = turnedInPlace(behind, [wave], "here");
    expect(seen(actor, 499)).toEqual(["up", undefined]);
    expect(seen(actor, 500)).toEqual(["left", undefined]);
    expect(seen(actor, 2000)).toEqual(["up", undefined]);
    expect(() => turnedInPlace(TO_YOU, [wave], "a page")).toThrow(
      /a page has no back to us at 500/,
    );
  });
  it("is never for who sits, walks or reaches just then", () => {
    const busy = PANELS.flatMap(({ panel, names, parts, where }) =>
      panel.actors.flatMap((actor, i) => {
        const part = parts[names[i]!];
        if (!part || "still" in part) return [];
        if (!part.some(([, , how]) => how?.front || how?.faces)) return [];
        const { reach, layer, seat } = { seat: undefined, ...actor };
        return actor.pose === "sit" || seat || reach || layer
          ? [`${where}: ${names[i]}`]
          : [];
      }),
    );
    expect(busy).toEqual([]);
  });
});
