import { BossStage } from "./boss-stage";

/** Inkpurr's attacks one by one, then its lanterns, curse and copies. */
export function inkpurr() {
  const stage = new BossStage("gloomshade", 3);
  const { arena, me } = stage;
  // Past its first two of each, which it plays more gently.
  for (const kind of ["lunge", "hands", "pulse"])
    arena.seenAttacks.set(kind, 2);
  stage.blow("lunge", "Shadow lunge");
  stage.blow("hands", "Grasping hands: the tiles flip");
  stage.blow("snuff", "Lantern snuff, and relit", {
    after: () => {
      stage.wait(0.8);
      for (const lantern of arena.raid.lanterns)
        if (!lantern.lit) arena.relight(lantern, me);
      stage.wait(0.9);
    },
  });
  stage.blow("curse", "A curse on you, until it has you", {
    after: () => {
      for (let i = 0; i < 2; i++) {
        stage.wait(0.5);
        arena.addCurse(me);
      }
      stage.wait(1.3);
      arena.raid.curses = {};
    },
  });
  stage.blow("split", "It splits; you hit copies", {
    after: () => {
      while (arena.raid.decoys.length > 1) {
        stage.wait(0.6);
        arena.popDecoy(0, me);
      }
      stage.wait(0.8);
      arena.raid.decoys = [];
      arena.raid.curses = {};
      stage.wait(0.2);
    },
  });
  stage.blow("pulse", "Nightmare pulse: jump");
  stage.chapter();
  stage.beaten();
  return stage.made();
}
