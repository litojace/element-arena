import { BossStage } from "./boss-stage";
import { put } from "./stage";

/** Tidelotl's attacks one by one, then what its water leaves. */
export function tidelotl() {
  const stage = new BossStage("tidewyrm", 3);
  const { arena, me, mate } = stage;
  const [island] = arena.raid.islands;
  const ashore = () => put(me, island);
  /** At home, above water, with its bubbles gone. */
  const settle = () => {
    Object.assign(arena, { returning: false, strandedOn: -1, lingerUntil: 0 });
    Object.assign(arena.raid, { submerged: false, bubbles: [], waves: [] });
  };
  stage.blow("dive", "Dive, onto an island; then its tail", {
    place: ashore,
    after: () => {
      stage.wait(1.4);
      // The middle of the time it lies there, left out.
      arena.raid.exposedUntil = arena.time + 1.6;
      stage.until(() => arena.returning, 4);
      stage.wait(1);
    },
  });
  settle();
  stage.blow("wave", "Tidal wave", {
    after: () => stage.until(() => !arena.raid.waves.length, 5),
  });
  stage.blow("bubbles", "Bubble barrage", {
    after: () => {
      while (arena.raid.bubbles.length > 3) {
        stage.wait(0.35);
        arena.raid.bubbles.shift();
      }
      stage.wait(0.4);
    },
  });
  settle();
  stage.blow("hightide", "High tide: onto an island", {
    place: ashore,
    after: () => {
      stage.wait(1.2);
      arena.raid.floodUntil = arena.time + 0.8;
      stage.wait(2);
    },
  });
  stage.blow("undertow", "Undertow: swim away", {
    after: () => stage.until(() => !arena.raid.undertow, 5),
  });
  stage.blow("prison", "Your friend is sealed in, and freed", {
    after: () => {
      const [prison] = arena.raid.prisons;
      stage.wait(1);
      prison.until = arena.time + 2.6;
      stage.wait(2.3);
      prison.hits = 3;
      stage.wait(1);
    },
    target: mate,
  });
  stage.hold();
  stage.scene("sinks", "An island sinks", () => {
    stage.wait(0.3);
    arena.raid.islands[3].sunk = true;
    stage.wait(1.4);
  });
  stage.chapter();
  settle();
  stage.beaten();
  return stage.made();
}
