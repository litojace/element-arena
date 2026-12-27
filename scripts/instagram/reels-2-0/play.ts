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
import { blowsOf, bossOnCue, seedRolls } from "./boss";
import { busy, type Busy } from "./busy";
import { inPicture, track } from "./camera";
import { callsOnCue, secretsOf } from "./dream";
import { steady } from "./footwork";
import { lulls, type Lulls } from "./lull";
import { markOver } from "./marks";
import { seenBy, ticksBefore } from "./round";
import { WARM_UP, type Scene } from "./scene";
import { playScript } from "./script";
import { SCENES } from "./scenes";
import {
  behindBoss,
  behindSomebody,
  bodyOf,
  BOSS_SIDE,
  mayStepTo,
  underTheLine,
  wellSeen,
} from "./standing";
import { turnsOf, type Turns } from "./turns";

/** Event ids well above any the harness's client has seen. */
const SERIAL = 100_000;
/** A cooldown (s) no scene is long enough to see the end of. */
const NOT_YET = 60;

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

export type Play = {
  /** Dealt by everybody; `hurt` is what the one who leads the scene took. */
  damage: number;
  hurt: number;
  /** Fighters out of good sight, on average. */
  unseen: number;
  /** Seconds in that the scene's own hit lands; null: not in its time. */
  lands: number | null;
  /** Seconds that anybody spends with the words over its head. */
  covered: number;
  /** Seconds that the one who leads the scene has another over its face. */
  hidden: number;
  /** The longest anybody is out of sight behind the boss (s). */
  behind: number;
  /** Share of the shot with two fighters lost to the eye. */
  lost: number;
  /** When its hit, or each blow of its boss, lands (s). */
  blows: number[];
  /** How long it goes quiet, once its big moment has come (lull.ts). */
  lull: Lulls;
  /** How each fighter turns; a boss is a script's, not its own. */
  turns: Map<string, Turns>;
  /** How much each one idles, and the party goes without a basic (busy.ts). */
  busy: Busy;
  /** Every tick, warm-up first: what the client is sent, and who is where. */
  snaps: WireSnapshot[];
  where: Spot[][];
};

export function play(name: string, seed: number): Play {
  const scene = SCENES[name];
  if (scene.warm < WARM_UP)
    throw new Error(
      `${name}: ${scene.warm} frames of warm-up, under ${WARM_UP}: its film would open on another court`,
    );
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
  scene.health?.forEach((share, i) => {
    const p = arena.players.find((q: any) => q.id === SEATS[i]);
    p.hp *= share;
  });
  if (scene.round)
    for (let n = ticksBefore(scene.round, scene.warm); n > 0; n--) tick();
  let frame = -scene.warm;
  const ticks = (s: number) => scene.warm + Math.round(s * FPS);
  const sees = scene.round?.sees ?? scene.sees ?? SEATS[0];
  if (scene.calls) callsOnCue(arena, scene.calls, () => frame);
  if (scene.script) playScript(arena, scene.script, SEATS, () => frame, seed);
  else if (scene.roam !== undefined)
    steady(
      arena,
      (seat, end, taken) => mayStepTo(arena, scene, seat, end, taken),
      new Map((scene.battle.starts ?? []).map((at, i) => [SEATS[i], at])),
      {
        steps: scene.opens ? ticks(scene.opens.steps) : 0,
        fire: scene.opens ? ticks(scene.opens.fire) : 0,
      },
      () => ({
        tick: frame + scene.warm,
        news: (seat) => ({
          cueIn: scene.cues
            .filter((cue) => cue[1] === seat)
            .map(([at]) => Math.round(at * FPS) - frame)
            .find((left) => left > 0),
          marked:
            scene.leaves && seat in scene.leaves
              ? markOver(arena, seat, scene.leaves[seat])
              : undefined,
        }),
      }),
    );
  const frames = Math.round(scene.seconds * FPS);
  const snaps: WireSnapshot[] = [],
    where: Spot[][] = [],
    /** Whether the boss is under water, where it hides nobody. */
    under: boolean[] = [],
    struck = new Map<string, number>(),
    impacts: number[] = [];
  let damage = 0,
    hurt = 0,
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
    const as = <T>(what: T) => (sees === SEATS[0] ? what : seenBy(sees, what));
    const now = as(spots(arena));
    const sent = as(
      JSON.parse(
        JSON.stringify({
          ...packSnapshot(arena.snapshot()),
          ...secretsOf(arena, sees),
        }),
      ),
    ) as WireSnapshot;
    // Once a round is won its court stands still, shots in the air too, under
    // the words of the break; a film has none, and they would hang there.
    if (scene.round && arena.phase !== "playing") sent.projectiles = [];
    snaps.push(sent);
    where.push(now);
    under.push(!!arena.raid?.submerged);
    for (const [id, d] of hits) if (d > 0) struck.set(id, f);
    if (f < 0) continue;
    const white = [...struck.values()].filter((at) => f - at < LOST.white);
    if (white.length > 1 || inOneSpot(now)) lost++;
    for (const d of hits.values()) damage += d;
    hurt += hits.get("me") ?? 0;
    const s = f / FPS,
      own = scene.lands,
      news = arena.events.filter((e: any) => e.id > seen);
    if (news.some((e: any) => e.kind === "raid-impact")) impacts.push(s);
    const landed = news.some(
      (e: any) => e.kind === "hit" && e.abilityId === own?.ability,
    );
    if (own && landed && s >= own.from && s <= own.to) lands ??= +s.toFixed(2);
  }
  // One for each of the game's frames: slow motion has more (slow-motion.ts).
  const shots = track(scene, where).slice(0, where.length);
  const out = shots
    .map((shot, i) => unseen(where[i], shot, scene.camera))
    .slice(scene.warm)
    .reduce((a, b) => a + b, 0);
  const covered = shots.filter(
    (shot, i) =>
      i >= scene.warm &&
      where[i].some((s) => s.alive && underTheLine(s, shot, scene.camera)),
  ).length;
  const hidden = where.slice(scene.warm).filter(([lead, ...others]) =>
    behindSomebody(
      lead,
      others.filter((s) => s.alive),
    ),
  ).length;
  const body = bodyOf(scene.battle.boss);
  const behind = SEATS.map((seat) => {
    let now = 0,
      longest = 0;
    for (const [i, at] of where.entries()) {
      if (i < scene.warm) continue;
      const one = at.find((s) => s.id === seat);
      const hides =
        !!one?.alive &&
        !under[i] &&
        behindBoss(
          one,
          at.filter((s) => s.boss).map(({ x, y }) => ({ x, y, body })),
        );
      now = hides ? now + 1 : 0;
      longest = Math.max(longest, now);
    }
    return longest;
  });
  return {
    damage: Math.round(damage),
    hurt: Math.round(hurt),
    unseen: +(out / frames).toFixed(2),
    covered: +(covered / FPS).toFixed(2),
    hidden: +(hidden / FPS).toFixed(2),
    behind: +(Math.max(...behind) / FPS).toFixed(2),
    lands,
    lost: +(lost / frames).toFixed(2),
    blows:
      (scene.boss && blowsOf(scene.boss.attacks, impacts)) ??
      [scene.blow ?? lands ?? []].flat(),
    lull: lulls(snaps, scene.warm, scene.blow ?? lands ?? 0),
    turns: turnsOf(snaps, scene.warm, (id) => SEATS.includes(id)),
    busy: busy(snaps, scene.warm, (id) => SEATS.includes(id)),
    snaps,
    where,
  };
}
