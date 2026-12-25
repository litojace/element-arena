import { BossStage } from "./boss-stage";

/** Lumiwick's attacks one by one, then its flight and the braziers. */
export function lumiwick() {
  const stage = new BossStage("emberwing", 3);
  const { arena, me } = stage;
  const douse = () => {
    Object.assign(arena.raid, {
      emberPatches: [],
      emberTrails: [],
      flameRings: [],
    });
  };
  const blow: BossStage["blow"] = (kind, name, more) => {
    stage.blow(kind, name, more);
    douse();
  };
  blow("dive-bomb", "Dive");
  blow("ember-rain", "Ember rain");
  blow("wing-gust", "Hot gust");
  blow("flame-ring", "Flame ring: jump", { after: () => stage.wait(1.4) });
  blow("scorched-earth", "Scorched earth");
  blow("heat-mark", "A fuse on you: get away");
  stage.hold();
  stage.scene("braziers", "It takes off; three braziers bring it down", () => {
    const { raid } = arena;
    arena.takeoff();
    stage.wait(1.1);
    arena.light(0, me);
    raid.braziers[0].litUntil = arena.time + 0.9;
    stage.wait(1.7);
    for (const i of [0, 1, 2]) {
      arena.light(i, me);
      stage.wait(0.6);
    }
    stage.wait(1);
  });
  stage.chapter();
  stage.hold();
  stage.beaten();
  return stage.made();
}
