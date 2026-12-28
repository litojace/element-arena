import type Phaser from "phaser";
import type { GameEvent, Vec } from "../../../../packages/shared/src/index";
import { abilityNamed } from "../networking/abilities";
import type { ArenaScene } from "./arena-scene";
import type { DrawnPlaces } from "./drawn-places";
import { whereSeen } from "./stealth";
import { hiddenHere } from "./this-screen";

/** A thrown body is never waited for longer: the longest slide, begun late. */
const FLIGHT_MS = 500;

/**
 * Where on the court the body a new `hit` struck is drawn, read live: what
 * the hit puts on the body goes with it. The server's spot is ahead of a
 * body that still slides from a push before (a burn that ticks meanwhile, a
 * throw's landing).
 */
export function struckBody(
  places: Slides,
  { x, y, target }: GameEvent & { target: string },
): () => Vec {
  let slid = places.slidBy(target),
    at = places.slidAt(target, { x, y }) ?? { x: 0, y: 0 };
  const off = { x: 0, y: 0 };
  const body = () => {
    const now = places.slidBy(target);
    if (now && now !== slid) {
      // Its first push, or the one that ends the round: counted from zero.
      slid = now;
      at = { x: -off.x, y: -off.y };
    }
    if (slid && now) {
      off.x = slid.x - at.x;
      off.y = slid.y - at.y;
    }
    return { x: x + off.x, y: y + off.y };
  };
  // One that slips into stealth on the way leaves them where it was last seen.
  const seen = whereSeen(() => hiddenHere(target), body);
  return () => seen() ?? { x, y };
}
/** Who knows how far each fighter's pushes have slid it (DrawnPlaces). */
type Slides = Pick<DrawnPlaces, "slidBy" | "slidAt">;

/**
 * Keeps a word (a damage number, a combo's name) over the fighter a new `hit`
 * struck while a push slides it. It moves the word's origin, so it adds to
 * whatever tween moves or scales the word.
 */
export function rideSlide(
  scene: ArenaScene,
  hit: GameEvent & { target: string },
  label: Phaser.GameObjects.Text,
) {
  const body = struckBody(scene.places, hit),
    origin = { x: label.originX, y: label.originY };
  let x = hit.x,
    y = hit.y;
  const ride = () => {
    if (!label.active) {
      scene.events.off("postupdate", ride);
      return;
    }
    const at = body();
    if (at.x === x && at.y === y) return;
    ({ x, y } = at);
    label.setOrigin(
      origin.x - (x - hit.x) / label.displayWidth,
      origin.y - (y - hit.y) / label.displayHeight,
    );
  };
  scene.events.on("postupdate", ride);
  ride();
}

/** A hit on somebody (some hits strike the floor or a prop). */
export const strikes = (e: GameEvent): e is GameEvent & { target: string } =>
  e.kind === "hit" && e.target !== undefined;

/** Close enough to its landing place to have landed (world px). */
const LANDED = 12;

/**
 * Whom a throw's landing (Kraken Grasp's `burst`) hurled there, if it is
 * still on its way: the hit on it comes right after, from the same spot.
 */
export function flyingTo(
  scene: ArenaScene,
  landing: GameEvent,
  events: readonly GameEvent[],
): string | undefined {
  if (landing.kind !== "burst" || !abilityNamed(landing.abilityId)?.throw)
    return undefined;
  const id = events.find(
    (e) =>
      e.kind === "hit" &&
      e.id > landing.id &&
      e.abilityId === landing.abilityId &&
      e.source === landing.owner &&
      e.x === landing.x &&
      e.y === landing.y,
  )?.target;
  return id !== undefined && awayFrom(scene, id, landing) ? id : undefined;
}

const awayFrom = (scene: ArenaScene, id: string, spot: Vec) => {
  const at = scene.positions.get(id);
  return !!at && Math.hypot(at.x - spot.x, at.y - spot.y) > LANDED;
};

/** Runs `then` once the fighter `id` is drawn at `spot`, soon in any case. */
export function onceThere(
  scene: ArenaScene,
  id: string,
  spot: Vec,
  then: () => void,
) {
  const until = scene.feelClock + FLIGHT_MS;
  const look = () => {
    if (awayFrom(scene, id, spot) && scene.feelClock < until) return;
    scene.events.off("postupdate", look);
    then();
  };
  scene.events.on("postupdate", look);
}
