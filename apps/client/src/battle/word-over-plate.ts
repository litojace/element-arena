/*
 * Where a word stands that must read whole over a fighter: right above
 * their plate, which is drawn over the court and would cover it.
 */
import type { GameEvent, Fighter } from "../../../../packages/shared/src/index";
import type { ArenaScene } from "./arena-scene";
import {
  calloutPlace,
  toWorld,
  type CalloutStage,
  type TopHud,
} from "./ult-callout";

type Point = { x: number; y: number };
/** The parts of ArenaScene read here. */
type Court = Pick<ArenaScene, "aimView" | "plates"> & { scale: CalloutStage };

/** A blow's event names no target: whoever stands within this of it (world
 * px), nearest first. */
const AT_THE_BLOW = 60;

/** The fighter `owner`'s blow at `at` landed on. */
function struckAt(
  fighters: readonly Pick<Fighter, "id" | "x" | "y">[],
  at: Point,
  owner: string | undefined,
): string | undefined {
  let nearest: string | undefined,
    reach = AT_THE_BLOW;
  for (const f of fighters) {
    const away = Math.hypot(f.x - at.x, f.y - at.y);
    if (f.id === owner || away > reach) continue;
    nearest = f.id;
    reach = away;
  }
  return nearest;
}

/**
 * Whose plate a word about `event` stands over: the fighter it hit, the one
 * who cast an EX skill, whoever a burst landed on, or, with nobody there,
 * the one who made it.
 */
export function wordIsAbout(
  event: Pick<
    GameEvent,
    "x" | "y" | "target" | "owner" | "source" | "abilityId"
  >,
  fighters: readonly Pick<Fighter, "id" | "x" | "y">[],
): string | undefined {
  if (event.target) return event.target;
  const by = event.source ?? event.owner;
  if (event.abilityId === "ex-cast") return by;
  return struckAt(fighters, event, by) ?? by;
}

/**
 * The middle (world px) of a word of `size` (world px) right above
 * `fighter`'s plate and under `hud`; undefined while that plate is hidden
 * (off screen, stealth).
 */
export function wordOverPlate(
  court: Court,
  fighter: string,
  size: { width: number; height: number },
  hud: readonly TopHud[],
): Point | undefined {
  const { aimView: view, scale: stage } = court,
    plate = court.plates.get(fighter);
  if (!view || !plate?.w) return undefined;
  const perWorld = view.zoomY * stage.zoom,
    at = calloutPlace(
      { x: plate.x, y: plate.bottom - plate.h },
      { width: size.width * perWorld, height: size.height * perWorld },
      stage.width * stage.zoom,
      hud,
    );
  return toWorld(at.x, at.y, view, stage);
}
