/**
 * Plays one scene of scenes.ts in Node, with no drawing (README.md here), and
 * keeps what it was like to look at. cast.ts picks among many plays.
 */
import {
  packSnapshot,
  type WireSnapshot,
} from "../../../packages/shared/src/index";
import {
  SEATS,
  buildBattle,
  spots,
  type Spot,
} from "../../app-store/preview/battle-sim";
import type { Shot } from "../../app-store/preview/director";
import { FPS } from "../../app-store/preview/film";
import { bossOnCue, seedRolls } from "./boss";
import { inPicture, track } from "./camera";
import { steady } from "./footwork";
import type { Scene } from "./scene";
import { SCENES } from "./scenes";
import { turnsOf, type Turns } from "./turns";

/** Event ids well above any the harness's client has seen. */
const SERIAL = 100_000;
/** A cooldown (s) no scene is long enough to see the end of. */
const NOT_YET = 60;

/**
 * Where in the picture a fighter's feet are well seen (shares of its width and
 * height), clear of Instagram's own buttons and words.
 */
const SEEN = { left: 0.1, right: 0.88, top: 0.26, bottom: 0.82 };
/** A boss is wide: this much more room on each side. */
const BOSS_SIDE = 0.2;
const wellSeen = ({ x, y }: { x: number; y: number }, side = 0) =>
  x > SEEN.left + side &&
  x < SEEN.right - side &&
  y > SEEN.top &&
  y < SEEN.bottom;
/** The fighters out of good sight; the one who leads the scene counts twice. */
const unseen = (now: Spot[], shot: Shot, camera: Scene["camera"]) =>
  now.reduce((out, s) => {
    return (
      out +
      (wellSeen(inPicture(s, shot, camera), s.boss ? BOSS_SIDE : 0) || !s.alive
        ? 0
        : s.id === "me"
          ? 2
          : 1)
    );
  }, 0);

/**
 * Two fighters are lost to the eye while they stand in one spot (world units
 * apart), or flash white from a hit at once (ticks).
 */
const LOST = { side: 45, down: 45, white: 4 };
const inOneSpot = (now: Spot[]) =>
  now.some((a, i) =>
    now
      .slice(i + 1)
      .some(
        (b) =>
          a.alive &&
          b.alive &&
          Math.abs(a.x - b.x) < LOST.side &&
          Math.abs(a.y - b.y) < LOST.down,
      ),
  );

/** Room each fighter keeps to the others, and a boss (world units). */
const APART = { fighter: 75, boss: 95 };
/** Whether a step may end there: near its place, clear of all, well seen. */
function mayStepTo(
  arena: any,
  { battle, camera, charges, roam = Infinity }: Scene,
  seat: string,
  end: { x: number; y: number },
  taken: { x: number; y: number }[],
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
  return (
    clear &&
    Math.hypot(end.x - x, end.y - y) <= roam &&
    (!shot || wellSeen(inPicture(end, shot, camera)))
  );
}

export type Play = {
  damage: number;
  /** Fighters out of good sight, on average. */
  unseen: number;
  /** Seconds in that the scene's own hit lands; null: not in its time. */
  lands: number | null;
  /** Share of the shot with two fighters lost to the eye. */
  lost: number;
  /** When its hit, or each blow of its boss, lands (s). */
  blows: number[];
  /** How each fighter turns; a boss is a script's, not its own. */
  turns: Map<string, Turns>;
  /** Every tick, warm-up first: what the client is sent, and who is where. */
  snaps: WireSnapshot[];
  where: Spot[][];
};

export function play(name: string, seed: number): Play {
  const scene = SCENES[name];
  const battle = () => {
    seedRolls(seed);
    return buildBattle(scene.battle, seed, SERIAL);
  };
  const boss = scene.boss && bossOnCue(scene.boss, () => battle().arena);
  if (boss && boss.starts < -scene.warm)
    throw new Error(
      `${name}: its boss winds up ${-boss.starts} frames before the film, ${scene.warm} are warmed up`,
    );
  const { arena, tick } = battle();
  let frame = -scene.warm;
  const ticks = (s: number) => scene.warm + Math.round(s * FPS);
  if (scene.roam !== undefined)
    steady(
      arena,
      (seat, end, taken) => mayStepTo(arena, scene, seat, end, taken),
      new Map(
        (scene.battle.starts ?? []).map((at, i) => [
          SEATS[i],
          scene.homes?.[SEATS[i]] ?? at,
        ]),
      ),
      {
        steps: scene.opens ? ticks(scene.opens.steps) : 0,
        fire: scene.opens ? ticks(scene.opens.fire) : 0,
      },
      () => ({
        tick: frame + scene.warm,
        cueIn: (seat) =>
          scene.cues
            .filter((cue) => cue[1] === seat)
            .map(([at]) => Math.round(at * FPS) - frame)
            .find((left) => left > 0),
      }),
    );
  const frames = Math.round(scene.seconds * FPS);
  const snaps: WireSnapshot[] = [],
    where: Spot[][] = [],
    struck = new Map<string, number>();
  let damage = 0,
    lost = 0,
    lands: number | null = null;
  for (let f = -scene.warm; f < frames; f++) {
    frame = f;
    const seen = arena.serial;
    boss?.before(arena, f);
    if (scene.basicsOnly)
      for (const p of arena.players)
        if (!p.raidBoss) p.cooldowns = p.cooldowns.map(() => NOT_YET);
    const hits = tick(
      scene.cues
        .filter(([s]) => Math.round(s * FPS) === f)
        .map(([, seat, slot, at]) => ({ seat, slot, at })),
    );
    boss?.after(arena);
    const now = spots(arena);
    snaps.push(JSON.parse(JSON.stringify(packSnapshot(arena.snapshot()))));
    where.push(now);
    for (const [id, d] of hits) if (d > 0) struck.set(id, f);
    if (f < 0) continue;
    const white = [...struck.values()].filter((at) => f - at < LOST.white);
    if (white.length > 1 || inOneSpot(now)) lost++;
    for (const d of hits.values()) damage += d;
    const s = f / FPS,
      own = scene.lands;
    const landed = arena.events.some(
      (e: any) =>
        e.id > seen && e.kind === "hit" && e.abilityId === own?.ability,
    );
    if (own && landed && s >= own.from && s <= own.to) lands ??= +s.toFixed(2);
  }
  const out = track(scene.camera, where)
    .map((shot, i) => unseen(where[i], shot, scene.camera))
    .slice(scene.warm)
    .reduce((a, b) => a + b, 0);
  return {
    damage: Math.round(damage),
    unseen: +(out / frames).toFixed(2),
    lands,
    lost: +(lost / frames).toFixed(2),
    blows:
      scene.boss?.attacks.map(({ lands }) => lands) ??
      [scene.blow ?? lands ?? []].flat(),
    turns: turnsOf(snaps, scene.warm, (id) => SEATS.includes(id)),
    snaps,
    where,
  };
}
