/**
 * Where a filmed fighter may stand (README.md here): in good sight, clear of
 * the others, of their blows and of what burns.
 */
import { SEATS } from "../../app-store/preview/battle-sim";
import { inPicture } from "./camera";
import type { Scene } from "./scene";

/**
 * Where in the picture a fighter's feet are well seen (shares of its width and
 * height), clear of Instagram's own buttons and words.
 */
const SEEN = { left: 0.1, right: 0.88, top: 0.26, bottom: 0.82 };
/** A boss is wide: this much more room on each side. */
export const BOSS_SIDE = 0.2;
export const wellSeen = ({ x, y }: { x: number; y: number }, side = 0) =>
  x > SEEN.left + side &&
  x < SEEN.right - side &&
  y > SEEN.top &&
  y < SEEN.bottom;
/** Room each fighter keeps to the others, to a boss, and to the spot where one
 * that dives comes up (world units). */
const APART = { fighter: 75, boss: 95, surfacing: 160 };
/** Room it keeps to the rim of a burning pool. */
const CLEAR_OF_FIRE = 25;
/** How near (world units) nobody stands to a friend's way to its foe: the
 * blows drawn along it would cover them. */
const LINE_OF_FIRE = 42;
type At = { x: number; y: number };
/** How far a spot is from the straight way between two others. */
function offTheWay({ x, y }: At, a: At, b: At) {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const along = ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1);
  const t = Math.max(0, Math.min(1, along));
  return Math.hypot(x - a.x - t * dx, y - a.y - t * dy);
}
/** Whether one who stands there and its friends keep out of each other's way. */
function outOfTheWay(players: any[], me: any, end: At) {
  const alive = players.filter((p) => p.hp > 0 && p !== me);
  const friends = alive.filter((p) => p.team === me.team);
  const foes = alive.filter((p) => p.team !== me.team);
  const foeOf = (at: At) =>
    foes.reduce((near, foe) =>
      Math.hypot(foe.x - at.x, foe.y - at.y) <
      Math.hypot(near.x - at.x, near.y - at.y)
        ? foe
        : near,
    );
  return (
    !foes.length ||
    friends.every(
      (friend) =>
        offTheWay(end, friend, foeOf(friend)) > LINE_OF_FIRE &&
        offTheWay(friend, end, foeOf(end)) > LINE_OF_FIRE,
    )
  );
}
/** Whether a step may end there: near its place, clear of all, well seen. */
export function mayStepTo(
  arena: any,
  { battle, boss, camera, charges, roam = Infinity }: Scene,
  seat: string,
  end: At,
  taken: At[],
) {
  const [x, y] = battle.starts?.[SEATS.indexOf(seat)] ?? [end.x, end.y];
  const clear = [...arena.players, ...taken].every(
    (p: any) =>
      p.id === seat ||
      p.hp <= 0 ||
      (charges && seat === "me") ||
      Math.hypot(p.x - end.x, p.y - end.y) >
        (p.raidBoss ? APART.boss : APART.fighter),
  );
  const shot = camera.over && {
    x: camera.over[0],
    y: camera.over[1],
    z: camera.widest / camera.closest,
  };
  // One that dives comes up where the first hero stood.
  const [under] = battle.starts ?? [];
  const surfaces =
    boss?.travels &&
    seat !== "me" &&
    Math.hypot(end.x - under[0], end.y - under[1]) < APART.surfacing;
  const burns = (arena.raid?.emberPatches ?? []).some(
    (fire: any) =>
      Math.hypot(end.x - fire.x, end.y - fire.y) < fire.radius + CLEAR_OF_FIRE,
  );
  const me = arena.players.find((p: any) => p.id === seat);
  return (
    clear &&
    !surfaces &&
    !burns &&
    outOfTheWay(arena.players, me, end) &&
    Math.hypot(end.x - x, end.y - y) <= roam &&
    (!shot || wellSeen(inPicture(end, shot, camera)))
  );
}
