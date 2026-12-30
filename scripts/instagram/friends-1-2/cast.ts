/**
 * Casting for the 1.2 Reel, "Your friend is down. Now what?": two-player
 * Spire climbs of a zone's upper floors, played by the human-like bot with
 * no health floors and no cued ultimates. A climb whose party has not beaten
 * the zone's raid boss ends at floor 9 of the zone, with the win on screen
 * (SpireRules.nextFloor). Kept: climbs whose last floor has a rescue near
 * its end (one friend falls, the other revives them, they win).
 *
 *   npx tsx scripts/instagram/friends-1-2/cast.ts <shard> <seconds> <out dir>
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { createSpireArena } from "../../../apps/server/src/spire";
import { BotBrain } from "../../../apps/server/src/bot";
import { FIGHTER_IDS, packSnapshot } from "../../../packages/shared/src/index";
import { SPIRE_FLOORS } from "../../../packages/shared/src/spire";
import { SteadyBrain } from "../../app-store/preview/steady-brain";
import { spots, type Spot } from "../../app-store/preview/battle-sim";

const [shardArg, secondsArg, out] = process.argv.slice(2);
const shard = Number(shardArg);
const SEATS = ["me", "p2"];
const NAMES = ["Kairo", "Nova"];
/** Courts bright enough for the dark Echoes to read on a phone: sand, sea, sun. */
const ZONES = (process.env.ZONES ?? "5,5,1,2").split(",").map(Number);
/** Seconds of play kept before the end of the climb. */
const KEEP = 45;
const TICK = 1 / 30;

export type Take = {
  id: string;
  score: number;
  floor: number;
  team: string[];
  /** Seconds before the last Echo fell. */
  fall: number;
  revived: number;
  lowest: number;
  foesAtFall: number;
  lastBlowBy: string;
  falls: string[];
  /** Where the rescue is: from the court's middle, in world units. */
  offCentre: number;
  /** World units between the friends when the climb is won. */
  gap: number;
  ults: number;
};

let seed = shard * 100_003;
let rolls = seed;
const random = () => {
  rolls = (Math.imul(rolls, 1664525) + 1013904223) >>> 0;
  return rolls / 4294967296;
};

function climb() {
  const zone = ZONES[Math.floor(random() * ZONES.length)];
  const top = zone * 10 - 1;
  const kin = new Set(
    SPIRE_FLOORS[top].waves.flat().map((e) => e.character as string),
  );
  const open = FIGHTER_IDS.filter((c) => !kin.has(c));
  const first = open[Math.floor(random() * open.length)];
  const rest = open.filter((c) => c !== first);
  const team = [first, rest[Math.floor(random() * rest.length)]];
  const a: any = createSpireArena("SPIRE42", zone);
  a.serial = 100_000;
  team.forEach((c, i) => {
    a.add(SEATS[i], NAMES[i], c);
    a.bots.set(
      SEATS[i],
      new SteadyBrain(new BotBrain(SEATS[i], "human", ++seed)),
    );
  });
  // Resumed past the zone's elite, as a returning pair's climb is.
  a.configureSpire({ startFloor: top - 3, ceiling: top, resumed: true });
  a.start();
  SEATS.forEach((s) => a.acknowledgeInstructions(s));
  const heroes: any[] = SEATS.map((s) =>
    a.players.find((p: any) => p.id === s),
  );
  const full = heroes.map(() => 0);
  const ring: string[] = [];
  const where: Spot[][] = [];
  const falls: {
    who: number;
    t: number;
    other: number;
    foes: number;
    off: number;
  }[] = [];
  const revives: { who: number; t: number }[] = [];
  let lows: [number, number, number][] = [];
  let up = [true, true];
  let cleared = 0;
  let lastBlowBy = "";
  let ults: number[] = [];
  const foesUp = () =>
    a.players.filter((p: any) => p.echo && p.hp > 0 && !p.out);
  for (let i = 0; i < 1500 * 30 && a.phase !== "finished"; i++) {
    if (a.phase === "intermission")
      for (const s of SEATS) {
        const offer = a.spire.state.offers[s];
        if (offer?.length)
          a.pickRite(s, offer[Math.floor(random() * offer.length)]);
      }
    const before = foesUp().length;
    const dealt = SEATS.map((s) => a.raid.contributions?.[s]?.damage ?? 0);
    const charge = heroes.map((h) => h.ult ?? 0);
    a.tick();
    const st = a.spire.state;
    if (st.floor !== top) continue;
    ring.push(JSON.stringify(packSnapshot(a.snapshot())));
    where.push(spots(a));
    if (ring.length > KEEP * 30) (ring.shift(), where.shift());
    heroes.forEach((h, k) => {
      full[k] = Math.max(full[k], h.hp);
      const now = h.hp > 0;
      if (a.phase === "playing" && up[k] && !now)
        falls.push({
          who: k,
          t: a.time,
          other: heroes[1 - k].hp / full[1 - k],
          foes: st.echoesLeft,
          off: Math.hypot(h.x - 800, (h.y - 450) * 1.5),
        });
      if (a.phase === "playing" && !up[k] && now)
        revives.push({ who: k, t: a.time });
      up[k] = now;
      if (charge[k] >= 100 && (h.ult ?? 0) < 50) ults.push(a.time);
    });
    lows.push([a.time, heroes[0].hp / full[0], heroes[1].hp / full[1]]);
    const after = foesUp().length;
    if (after < before)
      lastBlowBy =
        SEATS[
          (a.raid.contributions?.p2?.damage ?? 0) - dealt[1] >
          (a.raid.contributions?.me?.damage ?? 0) - dealt[0]
            ? 1
            : 0
        ];
    if (!cleared && st.clearedAt !== undefined) cleared = st.clearedAt;
  }
  if (a.raid.result !== "victory" || !cleared || !revives.length) return null;
  if (heroes.some((h) => h.hp <= 0)) return null;
  // The last rescue of the floor, and everything from the first fall of a
  // run of falls no more than 16 s before the win.
  const near = falls.filter((f) => cleared - f.t <= 22);
  if (!near.length) return null;
  const fall = near[0];
  const revive = revives.find((r) => r.t > fall.t && r.who === fall.who);
  if (!revive) return null;
  const lowest = Math.min(
    ...lows
      .filter(([t]) => t >= fall.t && t <= cleared)
      .map((l) => l[2 - fall.who])
      .filter((v) => v > 0),
  );
  const length = cleared - fall.t;
  const saver = SEATS[1 - fall.who];
  const favor = near.some((f) => f.who !== fall.who && f.t > revive.t);
  const gap = Math.hypot(heroes[0].x - heroes[1].x, heroes[0].y - heroes[1].y);
  const score =
    (favor ? 60 : 0) +
    (lastBlowBy === SEATS[fall.who] ? 25 : 0) +
    40 * (1 - Math.min(1, lowest / 0.5)) +
    12 * Math.min(3, fall.foes) -
    4 * Math.max(0, length - 15) -
    6 * Math.max(0, 8 - length) -
    6 * Math.max(0, revive.t - fall.t - 6) -
    15 * Math.max(0, near.length - 2) -
    0.08 * Math.max(0, fall.off - 300) -
    // The High Five needs the two side by side, neither on the other.
    0.3 * Math.max(0, 100 - gap) -
    0.1 * Math.max(0, gap - 220);
  const id = `z${zone}-${shard}-${seed}`;
  const take: Take = {
    id,
    score,
    floor: top,
    team,
    fall: length,
    revived: cleared - revive.t,
    lowest,
    foesAtFall: fall.foes,
    lastBlowBy,
    falls: near.map(
      (f) => `${SEATS[f.who]}@-${(cleared - f.t).toFixed(1)} (saver ${saver})`,
    ),
    offCentre: Math.round(fall.off),
    gap: Math.round(gap),
    ults: ults.filter((t) => t > fall.t).length,
  };
  return { take, ring, where };
}

mkdirSync(out, { recursive: true });
const until = Date.now() + Number(secondsArg) * 1000;
const takes: Take[] = [];
let climbs = 0,
  best = -Infinity;
while (Date.now() < until) {
  climbs++;
  const r = climb();
  if (!r) continue;
  takes.push(r.take);
  // Dump only what could be chosen: the best few of the shard.
  const rank = takes.filter((t) => t.score > r.take.score).length;
  if (rank < 5) {
    writeFileSync(`${out}/${r.take.id}-take.json`, JSON.stringify(r.take));
    writeFileSync(`${out}/${r.take.id}.json`, `[${r.ring.join(",")}]`);
    writeFileSync(`${out}/${r.take.id}-spots.json`, JSON.stringify(r.where));
  }
  best = Math.max(best, r.take.score);
}
writeFileSync(`${out}/takes-${shard}.json`, JSON.stringify(takes));
console.log(
  `shard ${shard}: ${climbs} climbs, ${takes.length} rescues, best ${best.toFixed(0)}`,
);
