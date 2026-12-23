// What a whole raid fight costs a frame with the new bosses and their new
// attacks, against today's: one recorded fight played in two browsers in
// lockstep, frame about, so whatever slows the machine slows both alike.
//   npx tsx scripts/boss-redesign/fights.ts <out.jsonl> <recordings folder> <run,run,…>
// A run: <recording>:<attack>:<high|low>[:solo][:null][:bodies][:skills], e.g.
// "snoozaku:whale-song:low:solo". Solo leaves one raider in. Null plays today's
// twice and must come out even. Bodies, or skills: only that half is new.
// "2-6" times only those seconds of a long attack.
import { appendFileSync, readFileSync } from "node:fs";
import {
  FPS,
  RaidPlayer,
  type Level,
  type Recording,
} from "../boss-skills/raid-player";

const [, , out, folder, asked] = process.argv;
/** A phone's screen. This machine draws every pixel on its processor, so at a
 * phone's full sharpness nothing but the pixels would show in the times. */
const SIZE = { width: 844, height: 390, scale: Number(process.env.SCALE ?? 1) };
const mean = (list: number[]) =>
  list.reduce((sum, ms) => sum + ms, 0) / list.length;
/** The mean of the middle half: a hiccup of the machine is not the game's. */
const middle = (list: number[]) =>
  mean(
    [...list]
      .sort((a, b) => a - b)
      .slice(list.length >> 2, list.length - (list.length >> 2)),
  );
const at = (list: number[], part: number) =>
  [...list].sort((a, b) => a - b)[Math.floor((list.length - 1) * part)];
/** The second of the attack that costs the most, as its middle half. */
function heaviest(list: number[]) {
  let most = 0;
  // The two rounds lie one after the other: the same second of both.
  const round = list.length / 2;
  for (let i = 0; i + FPS <= round; i++)
    most = Math.max(
      most,
      middle([
        ...list.slice(i, i + FPS),
        ...list.slice(round + i, round + i + FPS),
      ]),
    );
  return most;
}
/** The recording with one raider left in it: the player's own. */
function alone(recording: Recording): Recording {
  const snaps = (recording.snaps as { players: any[] }[]).map((snap) => ({
    ...snap,
    players: snap.players.filter((p) => p.raidBoss || p.id === "me"),
  }));
  return { ...recording, snaps };
}
/** Each frame's time in both looks: drawn, or only the game's own code. */
interface Pair {
  today: number[];
  now: number[];
}
async function play(
  lanes: [RaidPlayer, RaidPlayer],
  first: number,
  last: number,
  counting: boolean,
): Promise<Pair> {
  const times: [number[], number[]] = [[], []];
  for (const lane of lanes) {
    await lane.onlyCount(counting);
    await lane.settle(first);
    await lane.time(first);
  }
  for (let f = first; f < last; f++)
    for (const i of f % 2 ? [0, 1] : [1, 0])
      times[i].push(mean(await lanes[i].time(f)));
  return { today: times[0], now: times[1] };
}
function summary({ today, now }: Pair) {
  const n = (ms: number) => +ms.toFixed(2);
  return {
    today: n(middle(today)),
    now: n(middle(now)),
    more: n(middle(now.map((ms, i) => ms - today[i]))),
    second: [n(heaviest(today)), n(heaviest(now))],
    slow: [n(at(today, 0.95)), n(at(now, 0.95))],
  };
}

for (const run of asked.split(",")) {
  const [file, attack, level, ...how] = run.split(":"),
    whole = JSON.parse(
      readFileSync(`${folder}/${file}.json`, "utf8"),
    ) as Recording,
    fight = how.includes("solo") ? alone(whole) : whole,
    skill = fight.skills.find((s) => s.id === attack);
  if (!skill)
    throw Error(
      `${file} has no "${attack}": one of ${fight.skills.map((s) => s.id).join(", ")}`,
    );
  const same = how.includes("null"),
    skills = !same && !how.includes("bodies"),
    bodies = !same && !how.includes("skills"),
    lane = (isNew: boolean, work: (player: RaidPlayer) => Promise<void>) =>
      RaidPlayer.open(
        fight,
        level as Level,
        SIZE,
        false,
        isNew && skills,
        work,
        isNew && bodies,
      );
  // Twice, the other one opened first the second time: a browser can be a
  // little faster than its twin all along.
  const drawn: Pair = { today: [], now: [] },
    code: Pair = { today: [], now: [] };
  let memory = [0, 0];
  const [since, until] = how
    .find((word) => /^\d+-\d+$/.test(word))
    ?.split("-")
    .map(Number) ?? [0, Infinity];
  const first = Math.round((skill.from + since) * FPS),
    last = Math.min(
      Math.round(Math.min(skill.to, skill.from + until) * FPS),
      fight.snaps.length,
    );
  const measure = async (today: RaidPlayer, now: RaidPlayer) => {
    for (const [into, counting] of [
      [drawn, false],
      [code, true],
    ] as const) {
      const pair = await play([today, now], first, last, counting);
      into.today.push(...pair.today);
      into.now.push(...pair.now);
      if (!counting)
        // The most of the two rounds: some art comes in late.
        memory = [await today.textures(), await now.textures()].map((mb, i) =>
          Math.max(memory[i], +mb.toFixed(1)),
        );
    }
    for (const player of [today, now]) {
      const held = await player.level();
      if (held !== level) throw Error(`${run} was drawn at ${held}`);
    }
  };
  await lane(false, (today) => lane(true, (now) => measure(today, now)));
  await lane(true, (now) => lane(false, (today) => measure(today, now)));
  const line = JSON.stringify({
    run,
    frames: last - first,
    drawn: summary(drawn),
    code: summary(code),
    memory,
  });
  appendFileSync(out, `${line}\n`);
  console.log(line);
}
