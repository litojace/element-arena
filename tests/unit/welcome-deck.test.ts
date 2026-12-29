import { CHARACTERS } from "@arena/shared";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { measuredBox } from "../../apps/client/src/animation/rig-bounds";
import type { Agent } from "../../apps/client/src/welcome-deck/agent";
import { ACTS, choose } from "../../apps/client/src/welcome-deck/brain";
import {
  SIGN_IN_CREW,
  type Spot,
  TITLE_CREW,
} from "../../apps/client/src/welcome-deck/crew";
import { crewLayers } from "../../apps/client/src/welcome-deck/figure";

const CREWS = { title: TITLE_CREW, "sign-in": SIGN_IN_CREW };

describe("the front door's crew (docs/welcome-deck.md)", () => {
  for (const [screen, crew] of Object.entries(CREWS)) {
    it(`${screen}: each champion once, in two rows, nobody behind another`, () => {
      const ids = crew.map(({ id }) => id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(CHARACTERS).toHaveProperty(id);
      const deck = crew.filter(({ spot }) => spot.stands === "deck");
      expect(new Set(deck.map(({ spot }) => spot.at.up)).size).toBe(2);
      for (const a of deck)
        for (const b of deck)
          if (a !== b && a.spot.from === b.spot.from)
            expect(
              Math.abs(a.spot.at.x - b.spot.at.x),
              `${a.id} beside ${b.id}`,
            ).toBeGreaterThan(55);
    });
    for (const member of crew)
      it(`${screen}: ${member.id} is drawn whole, in the pieces that move`, () => {
        const layers = crewLayers(member);
        const pieces = layers.map(({ piece }) => piece);
        for (const piece of ["body", "head", "eyes", "glad", "side"])
          expect(pieces).toContain(piece);
        expect(pieces.includes("body-waving")).toBe(!!member.waves);
        expect(pieces.filter((p) => p.startsWith("arm-"))).toHaveLength(
          member.waves === "both" ? 2 : member.waves ? 1 : 0,
        );
        // The head's picture holds all the head draws.
        const drawn = measuredBox(member.id, "down", "head")!;
        const [x, y, w, h] = layers.find(({ piece }) => piece === "head")!.box;
        expect(x).toBeLessThanOrEqual(drawn[0]);
        expect(y).toBeLessThanOrEqual(drawn[1]);
        expect(x + w).toBeGreaterThanOrEqual(drawn[0] + drawn[2]);
        expect(y + h).toBeGreaterThanOrEqual(drawn[1] + drawn[3]);
      });
  }
});

describe("what the crew chooses to do", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  /** Someone who does as told at once. */
  const agent = (id: string, spot: Spot) =>
    ({
      id,
      spot,
      behindSince: 0,
      busy: false,
      greeting: () => {},
      look: () => {},
      hop: async () => {},
      lean: async () => {},
      goTo(to: Spot) {
        this.spot = to;
        return Promise.resolve();
      },
    }) as unknown as Agent & { id: string };
  const crewOf = (crew: typeof TITLE_CREW) =>
    crew.map(({ id, spot }) => agent(id, spot));
  const turn = ACTS.find(({ name }) => name === "your turn")!;
  const front = TITLE_CREW.find(({ id }) => id === "voltkit")!.spot.at.up;

  it("everyone who starts behind has come to the front after a few turns", async () => {
    const crew = crewOf(TITLE_CREW);
    const waiting = new Set(
      crew
        .filter(({ spot }) => spot.stands === "deck" && spot.at.up !== front)
        .map(({ id }) => id),
    );
    expect(waiting.size).toBe(4);
    for (let i = 0; i < 6; i++) {
      const cast = turn.cast(crew, () => 0)! as (Agent & { id: string })[];
      const spots = cast.map(({ spot }) => spot);
      const done = turn.play(cast);
      await vi.runAllTimersAsync();
      await done;
      // The two traded places, so no spot is ever shared or left empty.
      expect(cast.map(({ spot }) => spot)).toEqual(spots.reverse());
      expect(cast[0]!.spot.at.up).toBe(front);
      waiting.delete(cast[0]!.id);
    }
    expect([...waiting]).toEqual([]);
    expect(new Set(crew.map(({ spot }) => spot)).size).toBe(crew.length);
  });

  it("beside the form nobody walks across it", () => {
    const crew = crewOf(SIGN_IN_CREW);
    for (let i = 0; i < 40; i++) {
      const next = choose(crew, "", () => (i * 0.37) % 1)!;
      expect(new Set(next.cast.map(({ spot }) => spot.from)).size).toBe(1);
    }
  });

  it("only those free are chosen, and nobody free is no act", () => {
    const [one, ...rest] = crewOf(TITLE_CREW);
    for (let i = 0; i < 20; i++) {
      const next = choose(rest, "", () => (i * 0.37) % 1)!;
      expect(next.cast).not.toContain(one);
    }
    expect(choose([], "", () => 0.5)).toBeNull();
  });
});
