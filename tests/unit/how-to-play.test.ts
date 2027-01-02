import { describe, expect, it } from "vitest";
import { CHARACTERS, EX, RULES } from "@arena/shared";
import { Arena } from "../../apps/server/src/simulation";
import {
  HELP_TOPICS,
  controlRows,
  helpTopicMarkup,
  howToPlayMarkup,
  type HelpControls,
  type HelpState,
} from "../../apps/client/src/how-to-play";

// How to play (how-to-play.ts): topics of short cards, numbers from the rules.
const controls: HelpControls = {
  device: "keys",
  keys: {
    move: "WASD",
    basic: "LMB",
    skills: "1 2 3 4",
    dash: "SPACE",
    jump: "SHIFT",
  },
  pad: {
    move: "L-STICK",
    basic: "RT",
    skills: "X Y B LB",
    dash: "A",
    jump: "RB",
  },
  preview: false,
};
const state = (o: Partial<HelpState> = {}): HelpState => ({
  topic: "basics",
  device: "keys",
  canTour: true,
  canGo: true,
  ...o,
});

describe("How to play", () => {
  it("has the topics a player needs, each with a few short cards", () => {
    expect(HELP_TOPICS.map((t) => t.id)).toEqual([
      "basics",
      "battle",
      "controls",
      "modes",
      "progress",
      "social",
    ]);
    for (const t of HELP_TOPICS) {
      if (t.id === "controls") continue;
      expect(t.cards.length).toBeGreaterThanOrEqual(2);
      expect(t.cards.length).toBeLessThanOrEqual(8);
      for (const c of t.cards) {
        expect(c.icon || c.art).toBeTruthy();
        // One idea per card: a sentence or three.
        expect(c.text.length).toBeLessThanOrEqual(260);
      }
    }
  });

  it("takes its numbers from the game's rules", () => {
    const text = HELP_TOPICS.flatMap((t) => t.cards.map((c) => c.text)).join(
      " ",
    );
    expect(text).toContain(`first side to win ${RULES.roundsToWin} rounds`);
    expect(text).toContain(`${Object.keys(CHARACTERS).length} fighters`);
    expect(text).toContain(`(${EX.cost}% of the meter)`);
    expect(text).toContain(`heals ${Math.round(RULES.orbHeal * 100)}% health`);
    expect(text).toContain(`gives ${RULES.orbEnergy} ultimate charge`);
  });

  it("says how many orbs come at a time, as the match does it", () => {
    const wave = (mode: "duel" | "teams" | "ffa") => {
      const room = new Arena("ORBS", mode);
      const team = (i: number) => (mode === "teams" ? { team: i % 2 } : {});
      for (let i = 0; i < (mode === "duel" ? 2 : 4); i++)
        Object.assign(room.add(`p${i}`, `P${i}`), { ready: true, ...team(i) });
      room.phase = "playing";
      room.time = room.nextOrb = 1;
      room.stepOrbs();
      return [room.orbs.length, room.orbSpots().length];
    };
    expect(wave("duel")).toEqual([1, 2]);
    for (const mode of ["teams", "ffa"] as const)
      expect(wave(mode), mode).toEqual([2, 2]);
    const card = HELP_TOPICS.flatMap((t) => t.cards).find(
      (c) => c.art === "orbs",
    )!;
    expect(card.text).toContain(
      "In 1v1 only one comes at a time; in 2v2 and free-for-all, one at every spot.",
    );
  });

  it("shows the player's own keys, or the touch buttons on a phone", () => {
    const keys = controlRows("keys", controls).map(([k]) => k);
    expect(keys).toContain("WASD");
    expect(keys).toContain("1 2 3 4");
    const pad = controlRows("pad", controls).map(([k]) => k);
    expect(pad).toContain("RT");
    const touch = controlRows("touch", controls)
      .map(([, what]) => what)
      .join(" ");
    expect(touch).not.toContain("WASD");
    expect(touch).toMatch(/left half to move/);
    expect(
      controlRows("keys", { ...controls, preview: true }).some(([, w]) =>
        w.includes("hold to preview"),
      ),
    ).toBe(true);
  });

  it("opens on the chosen topic and device", () => {
    const html = howToPlayMarkup(
      state({ topic: "controls", device: "touch" }),
      controls,
    );
    expect(html).toContain(
      'aria-selected="true" tabindex="0" data-htp-topic="controls"',
    );
    expect(html).toContain('aria-pressed="true" data-htp-device="touch"');
    expect(html).toContain("Drag anywhere on the left half");
  });

  it("offers Go buttons and the tour replay only from the hub", () => {
    const hub = howToPlayMarkup(state({ topic: "modes" }), controls);
    expect(hub).toContain('data-htp-go="raids"');
    expect(hub).toContain("data-htp-tour");
    const room = howToPlayMarkup(
      state({ topic: "modes", canGo: false, canTour: false }),
      controls,
    );
    expect(room).not.toContain("data-htp-go");
    expect(room).not.toContain("data-htp-tour");
    // Changing keys works from a room too.
    expect(
      helpTopicMarkup(state({ topic: "controls", canGo: false }), controls),
    ).toContain('data-htp-go="controls"');
  });
});
