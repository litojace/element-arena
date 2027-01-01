import { describe, expect, it } from "vitest";
import type { Fighter, Snapshot } from "../../packages/shared/src/index";
import { storyStage } from "../../packages/shared/src/story/catalog";
import {
  storyFoes,
  storyRoomPlan,
} from "../../packages/shared/src/story/room-plan";
import { briefingPanel } from "../../apps/client/src/briefing/panels";
import { COURT } from "../../apps/client/src/briefing/place";
import { briefingCast } from "../../apps/client/src/briefing/cast";

const me = { id: "me", character: "voltkit" } as Fighter;
const room = (story: Snapshot["story"]) =>
  ({
    code: "ROOM",
    phase: "briefing",
    players: [me],
    story,
    raid: { boss: "grumblecrag", partySize: 1, spire: { floor: 1, zone: 1 } },
  }) as unknown as Snapshot;
const plan = (id: string, seed: number) =>
  storyRoomPlan(storyStage(id)!.stage, false, seed, "voltkit");

describe("who a briefing shows", () => {
  it.each([1, 7, 23])("the Echoes the server picked (seed %i)", (seed) => {
    const p = plan("c1-t3", seed);
    const { waves } = briefingCast(
      room({ stageId: "c1-t3", encore: false, ...storyFoes(p) }),
      me,
    );
    expect(waves.map((w) => w.length)).toEqual([1, 2, 3]);
    expect(waves.flat().map((f) => f.who)).toEqual(
      p.foes.map((f) => f.champion),
    );
  });

  it("nobody it would have to guess, from a server that doesn't say", () => {
    const { waves } = briefingCast(
      room({ stageId: "c1-t3", encore: false }),
      me,
    );
    const named = storyStage("c1-t3")!.stage.foes.flatMap((f) =>
      f.champion ? [f.champion] : [],
    );
    expect(waves.flat().map((f) => f.who)).toEqual(named);
  });

  it("champions only beside you: never the stand-in of who is no champion", () => {
    const s = room({ stageId: "finale-t4", encore: false });
    s.players.push(
      { id: "fawn", character: "voltkit", body: "fawnfare" } as Fighter,
      { id: "stands-lumoth", character: "lumoth" } as Fighter,
    );
    const cast = briefingCast(s, me);
    expect(cast.heroes.map((h) => h.champion)).toEqual(["voltkit", "lumoth"]);
    // Its floor game sends nobody, and the picture still has its panel.
    expect(cast.waves).toEqual([]);
    expect(
      briefingPanel(cast, COURT, 2, { from: 65, goals: 50, buttons: 12 })
        .actors,
    ).toHaveLength(2);
  });

  it("an elite's captain ahead of its helpers", () => {
    const p = plan("c1-s2", 3);
    const { waves } = briefingCast(
      room({ stageId: "c1-s2", encore: false, ...storyFoes(p) }),
      me,
    );
    expect(waves[0]).toEqual([
      { who: "wombolder", echo: true, big: "captain" },
    ]);
  });
});
