import {
  ARENAS,
  RULES,
  type ArenaId,
  type Rect,
} from "../../packages/shared/src/index";
import { Arena } from "../../apps/server/src/simulation";
import { Stage, add, put, type Point } from "./stage";

/**
 * A court's hazard twice: you beside it, then in it as it strikes. In a duel
 * whose rival stands far off, so nothing else sounds.
 */
interface CourtScene {
  arena: ArenaId;
  name: string;
  /** Where the hazard is, and the event of its going off. */
  area: (court: (typeof ARENAS)[ArenaId]) => Rect;
  event: string;
}
const round = (h: { x: number; y: number; radius: number }): Rect => ({
  x: h.x - h.radius,
  y: h.y - h.radius,
  w: h.radius * 2,
  h: h.radius * 2,
});
const first = (court: (typeof ARENAS)[ArenaId]) => {
  const [h] = court.hazards;
  return h.rect ?? round(h);
};
const COURTS: CourtScene[] = [
  {
    arena: "ember-forge",
    name: "Sweet Kitchen: a burner",
    area: first,
    event: "hazard-vent",
  },
  {
    arena: "tide-pools",
    name: "Lily Marsh: a pond",
    area: first,
    event: "hazard-pool",
  },
  {
    arena: "neon-rooftop",
    name: "Neon Rooftop: a rail",
    area: first,
    event: "hazard-rail",
  },
  {
    arena: "sandstorm-canyon",
    name: "Sandstorm Canyon: the wind",
    area: first,
    event: "hazard-wind",
  },
  {
    arena: "shifting-ruins",
    name: "Toy Box: the block",
    area: (c) => c.shifting!.rect,
    event: "hazard-wall",
  },
];
/** Beside the hazard: this far from its edge (px). */
const BESIDE = 60;
/** The picture starts this long before the warning does (s): Stage.scene's
 * own half a second, and as much again. */
const BEFORE = 1;

function court({ arena: id, name, area, event }: CourtScene) {
  const arena = new Arena("SOUND-COURT", "duel") as any;
  arena.arenaId = id;
  arena.serial = 100_000;
  const stage = new Stage(arena);
  const me = add(stage, "me", "pyranda"),
    rival = add(stage, "p2", "voltkit");
  arena.start();
  arena.nextOrb = Infinity;
  arena.acknowledgeInstructions("me");
  arena.acknowledgeInstructions("p2");
  stage.until(() => arena.phase === "playing", 20);
  arena.deadline = arena.time + 90;
  arena.nextOrb = Infinity;
  for (const p of [me, rival]) stage.held.set(p, p.hp);
  const layout = ARENAS[id],
    rect = area(layout);
  const { period, warn } = layout.shifting
    ? {
        period: layout.shifting.up + layout.shifting.down,
        warn: layout.shifting.warn,
      }
    : layout.hazards[0];
  const middle = { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
  const far = { x: middle.x < 800 ? 1450 : 150, y: middle.y < 450 ? 800 : 100 };
  // From below, where no wall is in the way of the picture.
  const beside = { x: middle.x, y: rect.y + rect.h + BESIDE };
  const stand = (where: Point) => {
    put(me, where);
    put(rival, far);
  };
  /** Until it goes off, with you `where`; returns when that was. */
  const strike = (where: Point) => {
    const heard = arena.serial;
    stage.until(() => {
      stand(where);
      return struck(arena, event, middle, heard);
    }, 14);
    return stage.now;
  };
  // It goes off on a clock: once unfilmed, then each from its next warning.
  let last = strike(far);
  const wait = (until: number, where: Point) => {
    while (stage.now < until) {
      stand(where);
      stage.tick();
    }
  };
  const film = (caption: string, where: Point) => {
    wait(last + period - warn - BEFORE, where);
    stage.scene(id, caption, () => (last = strike(where)));
  };
  film(`${name}, beside you`, beside);
  if (layout.shifting) {
    // The block shoves you off it, so there is no standing under that one;
    // but it sinks again.
    const sinks = last + layout.shifting.up;
    wait(sinks - BEFORE, beside);
    stage.scene(id, `${name} sinks`, () => wait(sinks, beside));
  } else film(`${name}, under you`, middle);
  return {
    snaps: stage.snaps,
    skills: stage.scenes,
    meta: { mode: "duel", arena: id },
  };
}
const struck = (arena: any, event: string, at: Point, after: number) =>
  arena.events.some(
    (e: any) =>
      e.id > after &&
      e.abilityId === event &&
      Math.hypot(e.x - at.x, e.y - at.y) < RULES.radius,
  );

export const COURT_SCENES = Object.fromEntries(
  COURTS.map((scene) => [`court-${scene.arena}`, () => court(scene)]),
);
