import type { RaidBossId } from "../../packages/shared/src/raid";
import { BossStage } from "./boss-stage";
import { put } from "./stage";

/** The attacks only an Ascendant boss has (the Spire's boss floors). */
const SCENES: Record<RaidBossId, (stage: BossStage) => void> = {
  grumblecrag(stage) {
    stage.blow("avalanche", "Avalanche: then its lane bursts");
    stage.blow("twin-slam", "Twin Slam: jump, and jump again");
  },
  tidewyrm(stage) {
    stage.blow("breaker", "Breaker Wall: find the calm lane", {
      after: () => stage.until(() => !stage.arena.raid.waves.length, 5),
    });
    stage.blow("geyser", "Geysers, three in a row");
  },
  gloomshade(stage) {
    stage.blow("nightfall", "Nightfall: into the moonlight");
    stage.blow("pounce", "Shade Pounce");
  },
  somnara(stage) {
    stage.blow("dream-tide", "Dream Tide: one pad stays awake");
  },
  prismatail(stage) {
    const { arena, me, mate } = stage;
    arena.relayAt = Infinity;
    stage.blow("eclipse", "Eclipse: the light moves");
    arena.relayAt = Infinity;
    stage.blow("umbral-prism", "Umbral Prism, until it shatters");
    stage.hold();
    stage.scene("cleansed", "Umbral Prism, handed the light", () => {
      arena.startAttack("umbral-prism", me);
      stage.wait(1.6);
      // Beside the skylight, a step from each other.
      const [sky] = arena.relaySources();
      put(me, { x: sky.x + 60, y: sky.y });
      put(mate, { x: sky.x + 240, y: sky.y });
      arena.relayAt = arena.time;
      stage.until(() => !arena.raid.warnings.length, 6);
      stage.wait(1);
    });
  },
  emberwing(stage) {
    const { arena, me, mate } = stage;
    arena.takeoff();
    stage.blow("snuff-gale", "Snuffing Gale");
    const bound = (name: string, kindle: boolean) => {
      stage.hold();
      for (const brazier of arena.raid.braziers) brazier.litUntil = 0;
      stage.scene("bound-wicks", name, () => {
        arena.startAttack("bound-wicks", me);
        const { braziers } = arena.raid.warnings.at(-1);
        stage.wait(1.4);
        if (kindle)
          [me, mate].forEach((p, i) =>
            put(p, arena.raid.braziers[braziers[i]]),
          );
        stage.until(() => !arena.raid.warnings.length, 9);
        stage.wait(1);
      });
    };
    bound("Bound Wicks, lit together", true);
    bound("Bound Wicks: the fuse runs out", false);
  },
  "storm-twins"(stage) {
    const { arena } = stage;
    const bursts = () =>
      arena.raid.warnings.some((w: { overload?: boolean }) => w.overload);
    stage.hold();
    stage.scene(
      "mirror-charge",
      "Mirror Charge, and the twins overload",
      () => {
        arena.startAttack("mirror-charge", stage.me);
        stage.until(bursts, 9);
        stage.until(() => !bursts(), 3);
        stage.wait(1);
      },
    );
    stage.blow("short-circuit", "Short Circuit: share the beam");
  },
};

export function ascendant(boss: RaidBossId) {
  const stage = new BossStage(boss, 3, "ascendant");
  SCENES[boss](stage);
  return stage.made();
}
