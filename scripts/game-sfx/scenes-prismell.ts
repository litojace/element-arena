import { BossStage } from "./boss-stage";
import { put } from "./stage";

/** Prismell's attacks one by one, then its light and mirrors. */
export function prismell() {
  const stage = new BossStage("prismatail", 3);
  const { arena, me } = stage;
  const dark = () => {
    arena.relayAt = Infinity;
    arena.raid.lightLinks = [];
  };
  const blow: BossStage["blow"] = (kind, name) =>
    stage.blow(kind, name, { place: dark });
  blow("prism-lance", "Prism lance");
  blow("refraction", "Refraction: off a mirror");
  blow("fan-display", "Fan display");
  blow("glare", "Glare: look away");
  blow("halo-crush", "Halo crush: out by the gap");
  stage.hold();
  dark();
  stage.scene(
    "relay",
    "Carry the light, turn a mirror, break the shield",
    () => {
      // The skylight's light reaches you; a turned mirror carries it on.
      put(me, { x: 480, y: 520 });
      arena.relayAt = arena.time;
      stage.wait(0.9);
      for (let i = 0; i < 2; i++) {
        arena.turn(2);
        stage.wait(0.5);
      }
      put(me, { x: 615, y: 375 });
      stage.until(() => arena.raid.shieldBreaks > 0, 6);
      stage.wait(1.2);
      arena.raid.exposedUntil = arena.time + 0.1;
      stage.wait(2.4);
    },
  );
  dark();
  stage.chapter();
  dark();
  stage.beaten();
  return stage.made();
}
