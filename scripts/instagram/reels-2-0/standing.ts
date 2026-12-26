/**
 * Where a filmed fighter may stand (README.md here): in good sight, clear of
 * the others, of their blows and of what burns.
 */
import { SEATS } from "../../app-store/preview/battle-sim";
import type { Shot } from "../../app-store/preview/director";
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
/** Where the plate with the words ends (share of the picture's height), and how
 * far the tallest head or ears reach over a fighter's feet (world units). */
const LINE_ENDS = 0.215;
const HEAD = 55;
/** Whether the words would lie over the head of one who stands there. */
export const underTheLine = (
  at: At,
  shot: Shot,
  camera: Scene["camera"],
): boolean =>
  inPicture({ x: at.x, y: at.y - HEAD }, shot, camera).y < LINE_ENDS;
/** Whoever stands this near (world units), a little lower in the picture, is
 * drawn over another's face. */
const IN_FRONT = { side: 36, down: 42 };
/** Whether one of the others stands right in front of it, over its face. */
export const behindSomebody = (at: At, others: At[]): boolean =>
  others.some(
    ({ x, y }) =>
      Math.abs(x - at.x) < IN_FRONT.side &&
      y > at.y &&
      y - at.y < IN_FRONT.down,
  );
/** A boss's body hides whoever stands this near to its side, up the picture
 * from it, or this little down from it (world units). */
export type Body = { side: number; up: number; down: number };
const BODY: Body = { side: 80, up: 110, down: 0 };
/** Those that are wider: Tidelotl's gills cover who stands beside it. */
const BODIES: Partial<Record<string, Body>> = {
  tidewyrm: { side: 155, up: 110, down: 25 },
};
export const bodyOf = (boss?: string): Body => BODIES[boss ?? ""] ?? BODY;
/** Whether a boss stands before it, over all of it. */
export const behindBoss = (at: At, bosses: (At & { body?: Body })[]): boolean =>
  bosses.some(
    ({ x, y, body = BODY }) =>
      Math.abs(x - at.x) < body.side &&
      y > at.y - body.down &&
      y - at.y < body.up,
  );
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
  { battle, boss, camera, charges, hero, roam = Infinity }: Scene,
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
    (!shot ||
      (wellSeen(inPicture(end, shot, camera)) &&
        !(hero && underTheLine(end, shot, camera))))
  );
}
