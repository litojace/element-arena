import { describe, expect, it } from "vitest";
import type { Snapshot } from "../../packages/shared/src/index";
import {
  MARK_SCALE,
  layMarks,
} from "../../apps/client/src/battle/head-marks/head-marks";
import {
  SLEEP,
  call,
  pips,
  plaque,
  prey,
  type Look,
} from "../../apps/client/src/battle/head-marks/looks";
import {
  marksNow,
  type Slot,
} from "../../apps/client/src/battle/head-marks/marks-now";
import {
  pingBox,
  pingSpot,
  raiderBoxes,
  type Box,
} from "../../apps/client/src/battle/over-plates";

// What the fight puts over a raider's head (battle/head-marks/): the owner's
// phone hid the rune a raider called under their health bar (28 Dec 2026).
const meet = (a: Box, b: Box) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

describe("what is over a raider's head", () => {
  const raid = (raid: object, more: object = {}) =>
    ({
      time: 10,
      players: [
        { id: "me", hp: 100 },
        { id: "p2", hp: 100 },
        { id: "down", hp: 0 },
        { id: "boss", hp: 100, raidBoss: "somnara" },
      ],
      raid: { warnings: [], ...raid },
      ...more,
    }) as unknown as Snapshot;
  const names = (state: Snapshot, id: string) =>
    Object.values(marksNow(state).get(id) ?? {}).map((look) => look.name);

  it("is the rune they called last, while it counts", () => {
    const runeCalls = [
      { id: 1, playerId: "p2", rune: "moon", step: -1, until: 12 },
      { id: 2, playerId: "me", rune: "star", step: -1, until: 9 },
    ];
    expect(names(raid({ runeCalls }), "p2")).toEqual(["call-moon"]);
    expect(names(raid({ runeCalls }), "me")).toEqual([]);
  });
  it("is the Dreamer's code", () => {
    const state = raid(
      { dream: { id: 7, dreamerId: "me", step: 0, length: 2 } },
      { raidDream: { id: 7, runes: ["star", "wave"], backwards: true } },
    );
    expect(names(state, "me")).toEqual(["plaque-star-wave-back"]);
  });
  it("is every count a raider carries", () => {
    const drowsy = { me: { stacks: 2, sleepUntil: 0 } },
      asleep = { me: { stacks: 3, sleepUntil: 12 } };
    expect(names(raid({ drowsy }), "me")).toEqual(["drowsy-2/3"]);
    expect(names(raid({ drowsy: asleep }), "me")).toEqual([
      "drowsy-3/3",
      "sleep",
    ]);
    const curses = {
      me: { stacks: 1, hauntedUntil: 0 },
      p2: { stacks: 0, hauntedUntil: 12 },
    };
    expect(names(raid({ curses }), "me")).toEqual(["curse-1/3"]);
    expect(names(raid({ curses }), "p2")).toEqual(["curse-3/3"]);
    const prisons = [{ playerId: "p2", hits: 1 }];
    expect(names(raid({ prisons }), "p2")[0]).toMatch(/^bubble-1/);
  });
  it("is the charge's prey, and when it is locked", () => {
    const charge = { kind: "charge", targetId: "me", lockAt: 11 };
    expect(names(raid({ warnings: [charge] }), "me")).toEqual(["prey"]);
    const locked = { ...charge, lockAt: 10 };
    expect(names(raid({ warnings: [locked] }), "me")).toEqual(["prey-locked"]);
  });
  it("is nothing over the boss or a raider who is down", () => {
    const curses = {
      down: { stacks: 1, hauntedUntil: 0 },
      boss: { stacks: 1, hauntedUntil: 0 },
    };
    expect(marksNow(raid({ curses })).size).toBe(0);
  });
});

describe("a badge of marks", () => {
  const ALL: [Slot, Look][] = [
    ["pips", pips("drowsy", 3, 3)],
    ["sleep", SLEEP],
    ["plaque", plaque(["star", "moon", "circle", "wave"], true)],
    ["call", call("star")],
    ["prey", prey(false)],
  ];
  it("keeps each mark whole, on its own spot", () => {
    for (const scale of Object.values(MARK_SCALE)) {
      const { w, h, places } = layMarks(new Map(ALL), scale);
      const boxes = ALL.map(([slot, look]) => {
        const { x, y } = places.get(slot)!;
        return {
          left: x - (look.w * scale) / 2,
          right: x + (look.w * scale) / 2,
          top: y - (look.h * scale) / 2,
          bottom: y + (look.h * scale) / 2,
        };
      });
      boxes.forEach((box, i) => {
        expect(box.left).toBeGreaterThanOrEqual(-0.01);
        expect(box.top).toBeGreaterThanOrEqual(-0.01);
        expect(box.right).toBeLessThanOrEqual(w + 0.01);
        expect(box.bottom).toBeLessThanOrEqual(h + 0.01);
        for (const other of boxes.slice(i + 1))
          expect(meet(box, other)).toBe(false);
      });
    }
  });
  it("keeps a Dreamer's wide code over them, up past a close teammate", () => {
    const mine = { x: 300, bottom: 200, w: 66, h: 30, above: 34 },
      friend = { ...mine, x: 340, bottom: 190 };
    const size = layMarks(
      new Map<Slot, Look>([
        ["plaque", plaque(["star", "moon", "circle"], true)],
        ["call", call("star")],
      ]),
      MARK_SCALE.phone,
    );
    const taken = raiderBoxes(friend),
      bounds = { top: 78, width: 667, bottom: 375 },
      spot = pingSpot(mine, taken, bounds, size);
    expect(spot).toMatchObject({ side: "above", x: mine.x });
    expect(taken.some((box) => meet(pingBox(spot, size), box))).toBe(false);
  });
  it("covers no name and no health bar, however two to four raiders crowd", () => {
    const bounds = { top: 78, width: 667, bottom: 375 };
    // The same crowds each run.
    let seed = 7;
    const any = (from: number, to: number) => {
      seed = (seed * 48271) % 2147483647;
      return from + (seed / 2147483647) * (to - from);
    };
    for (let crowd = 0; crowd < 400; crowd++) {
      const x = any(120, 550),
        y = any(100, 290);
      const plates = Array.from({ length: 2 + (crowd % 3) }, () => ({
        x: x + any(-70, 70),
        bottom: y + any(-30, 30),
        w: any(56, 150),
        h: 30,
        above: 34,
      }));
      const size = layMarks(new Map([["call", call("star")]]), 0.8);
      const placed: Box[] = [];
      plates.forEach((plate, i) => {
        const others = plates.filter((_, k) => k !== i).flatMap(raiderBoxes);
        const box = pingBox(
          pingSpot(plate, [...placed, ...others], bounds, size),
          size,
        );
        placed.push(box);
        expect(box.top).toBeGreaterThanOrEqual(bounds.top);
        expect(box.bottom).toBeLessThanOrEqual(bounds.bottom);
        for (const other of plates)
          expect(meet(box, raiderBoxes(other)[0]), `crowd ${crowd}`).toBe(
            false,
          );
      });
    }
  });
});
