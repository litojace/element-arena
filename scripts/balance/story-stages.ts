/**
 * Story stages against bots (docs/story/04-systems.md, section 3;
 * CLAUDE.md, "Balancing champions"): each built stage of a chapter played
 * `games` times in the server's own story room (story/story-room.ts), the
 * player's seat taken by a bot at `level`, its champion turning through
 * the whole roster (players pick any). Prints, per stage: wins, the mean
 * fight time of a win, how many won each star, and on stages with allies
 * how often the foes were after an ally against the player while both
 * stood (the ally rule's target weight, measured) and how much of their
 * damage landed on an ally meanwhile. On a stage with someone to guard
 * (escort.ts): the most it lost within one second, in a middling game and
 * in the worst, so that nobody ever downs it in one burst. Last, the hardest
 * single hit the player took, as a share of their full health and counted
 * whole: the game stops a hit at the health that is left, which would hide
 * one that takes a full bar. And how low the player's health went, in a
 * middling game (0: they went down), and in how many games they went down.
 *
 *   npx tsx scripts/balance/story-stages.ts <easy|normal|hard|human|expert> <games> [stage,stage…|-] [encore]
 *
 * STORY_SEED (default 9000) picks another set of seeded games;
 * STORY_ALLY_OVERRIDE (JSON, e.g. {"targetWeight":0.2}) tries other numbers
 * for the ally rule (packages/shared/src/story/allies.ts) in this run, and
 * STORY_KEEPER_OVERRIDE (e.g. {"health":1.5,"encoreHealth":2}) for the
 * Keeper stage's, a Keeper's own numbers too (server story/keepers/;
 * "damage" and "encoreDamage" for its hits);
 * STORY_STAGE_OVERRIDE (JSON, stage id to fields, e.g.
 * {"c1-t3":{"foes":[…]}}) tries other rows for a stage; and
 * STORY_DREAM_ERRORS (JSON, {"errs":0.1,"reads":2.5}) has the player's bot
 * read Snoozaku's dreams (c4-t8) as a person might (dream-errors.ts).
 */
import { FIGHTER_IDS, fullHealthOf } from "../../packages/shared/src/index.ts";
import { rng } from "../../apps/client/src/world-art/kit.ts";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog.ts";
import {
  STORY_ALLY,
  STORY_KEEPER,
} from "../../packages/shared/src/story/allies.ts";
import { STORY_KEEPERS } from "../../apps/server/src/story/keepers/keepers.ts";
import { storyRoomPlan } from "../../packages/shared/src/story/room-plan.ts";
import { BotBrain, type BotLevel } from "../../apps/server/src/bot.ts";
import type { RaidArena } from "../../apps/server/src/raid.ts";
import {
  createStoryRoom,
  seatStory,
  storyRoomBuilt,
  type StoryRoom,
} from "../../apps/server/src/story/story-room.ts";
import { erringDreamer, type DreamErrors } from "./dream-errors.ts";

const level = process.argv[2] as BotLevel;
const games = +(process.argv[3] ?? 40);
// No list (or "-"): every built stage.
const listed = process.argv[4]?.split(",").filter((s) => s && s !== "-");
const only = listed?.length ? listed : undefined;
const encore = process.argv[5] === "encore";
const base = +(process.env.STORY_SEED ?? 9000);
Object.assign(STORY_ALLY, JSON.parse(process.env.STORY_ALLY_OVERRIDE ?? "{}"));
const keeperRow = JSON.parse(process.env.STORY_KEEPER_OVERRIDE ?? "{}") as {
  health?: number;
  encoreHealth?: number;
  damage?: number;
  encoreDamage?: number;
};
Object.assign(STORY_KEEPER, keeperRow);
for (const keeper of Object.values(STORY_KEEPERS)) {
  if (keeper.health)
    keeper.health = {
      trail: keeperRow.health ?? keeper.health.trail,
      encore: keeperRow.encoreHealth ?? keeper.health.encore,
    };
  keeper.damage = {
    trail: keeperRow.damage ?? keeper.damage?.trail ?? 1,
    encore: keeperRow.encoreDamage ?? keeper.damage?.encore ?? 1,
  };
}
const dreamErrors = JSON.parse(
  process.env.STORY_DREAM_ERRORS ?? "null",
) as DreamErrors | null;
const rows = JSON.parse(process.env.STORY_STAGE_OVERRIDE ?? "{}") as Record<
  string,
  object
>;
for (const chapter of STORY_CHAPTERS)
  for (const stage of chapter.stages)
    if (rows[stage.id]) Object.assign(stage, rows[stage.id]);

/** The hardest hit so far on the player, a share of their full health. */
interface HardestHit {
  share: number;
  by: string;
}

/** The player's hits are told whole; what they lose stays the same (health stops at 0). */
function countHitsWhole(room: StoryRoom) {
  const limit = room.damageLimit.bind(room);
  room.damageLimit = (target) => {
    const most = limit(target);
    return target.id === "P" && most >= target.hp ? Infinity : most;
  };
}

for (const chapter of STORY_CHAPTERS)
  for (const stage of chapter.stages) {
    if (only && !only.includes(stage.id)) continue;
    const probe = storyRoomPlan(stage, encore, 0, FIGHTER_IDS[0]);
    if (!storyRoomBuilt(probe)) continue;
    let wins = 0,
      winSeconds = 0,
      unfinished = 0,
      onAlly = 0,
      onPlayer = 0,
      hitAlly = 0,
      hitPlayer = 0,
      downs = 0,
      dreams = 0,
      mistakes = 0;
    const stars = [0, 0, 0];
    const bursts: number[] = [];
    /** The player's lowest health each game, a share of the full bar. */
    const lowest: number[] = [];
    const hardest: HardestHit = { share: 0, by: "" };
    for (let g = 0; g < games; g++) {
      const seed = base + g * 131;
      const champion = FIGHTER_IDS[g % FIGHTER_IDS.length];
      const plan = storyRoomPlan(stage, encore, seed, champion);
      const arena = createStoryRoom(`story${seed}`, plan);
      arena.add("P", "P", champion);
      const run = seatStory(
        arena,
        { accountId: "balance", playerId: "P", chapter, stage, plan },
        seed,
      );
      arena.bots.set("P", new BotBrain("P", level, seed * 7 + 3));
      if (dreamErrors) erringDreamer(arena, "P", dreamErrors, rng(seed));
      countHitsWhole(arena);
      arena.start();
      arena.acknowledgeInstructions("P");
      const me = arena.players.find((p) => p.id === "P")!;
      const full = fullHealthOf(me, arena.mode, arena.players.length);
      let seen = 0,
        stands = true,
        low = 1;
      const guarded = arena.players.find((p) =>
        p.id.startsWith("story-escort"),
      );
      /** The guarded one's health over the last second, oldest first. */
      const lately: number[] = [];
      let burst = 0;
      // Twelve minutes at 30 Hz; unfinished stages count as lost.
      for (let t = 0; t < 30 * 60 * 12 && arena.phase !== "finished"; t++) {
        arena.tick();
        if (guarded) {
          lately.push(guarded.hp);
          if (lately.length > 30) lately.shift();
          burst = Math.max(burst, Math.max(...lately) - guarded.hp);
        }
        if (stands && me.hp <= 0) downs++;
        low = Math.min(low, Math.max(0, me.hp) / full);
        stands = me.hp > 0;
        const fresh = arena.events.filter((e) => e.id > seen);
        seen = fresh.at(-1)?.id ?? seen;
        for (const e of fresh)
          if (e.kind === "hit" && e.target === "P" && e.source !== "P")
            if ((e.value ?? 0) / full > hardest.share) {
              hardest.share = (e.value ?? 0) / full;
              const by = arena.players.find((p) => p.id === e.source);
              hardest.by = `${e.abilityId ?? "a hit"} from ${by?.name ?? "the court"} on ${champion}`;
            }
        if (!run.allyIds.length) continue;
        // Only while the player and every ally stand: a choice to make.
        const choosing =
          arena.phase === "playing" &&
          !arena.players.some(
            (p) => (p.id === "P" || run.allyIds.includes(p.id)) && p.hp <= 0,
          );
        for (const e of fresh) {
          if (
            !choosing ||
            e.kind !== "hit" ||
            !e.source ||
            !run.foeIds.has(e.source)
          )
            continue;
          if (e.target === "P") hitPlayer += e.value ?? 0;
          else if (e.target && run.allyIds.includes(e.target))
            hitAlly += e.value ?? 0;
        }
        if (!choosing) continue;
        for (const id of run.foeIds) {
          const target = arena.bots.get(id)?.target;
          if (target === "P") onPlayer++;
          else if (target && run.allyIds.includes(target)) onAlly++;
        }
      }
      lowest.push(low);
      if (guarded) bursts.push(burst);
      if (arena.phase !== "finished") {
        unfinished++;
        // What it was stuck on, for whoever looks into it.
        const raid = (arena as { raid?: { message: string; elapsed: number } })
          .raid;
        console.error(
          `  unfinished: ${stage.id} game ${g} (${champion}), ${arena.phase}` +
            (raid ? `, ${Math.round(raid.elapsed)} s: ${raid.message}` : "") +
            `; the player at ${Math.round(me.x)}, ${Math.round(me.y)}, ${Math.round(me.hp)} hp` +
            ` (${me.statuses.map((x) => x.kind).join(", ") || "no statuses"})`,
        );
      }
      const { dreamsSolved = 0, dreamMistakes = 0 } =
        (arena as Partial<Pick<RaidArena, "raid">>).raid ?? {};
      dreams += dreamsSolved;
      mistakes += dreamMistakes;
      if (run.facts.won) {
        wins++;
        winSeconds += run.facts.seconds;
        for (let s = 0; s < 3; s++) if (run.stars & (1 << s)) stars[s]++;
      }
    }
    lowest.sort((a, b) => a - b);
    const pct = (n: number) => `${Math.round((100 * n) / games)}%`;
    console.log(
      [
        `${stage.id}${encore ? " encore" : ""} (${stage.kind}) as ${level}`,
        `wins ${wins}/${games} (${pct(wins)})`,
        `win time ${wins ? Math.round(winSeconds / wins) : "-"} s`,
        `stars ${stars.map((n) => pct(n)).join(" / ")}`,
        bursts.length
          ? `guarded one's worst second: ${Math.round(bursts.sort((a, b) => a - b)[bursts.length >> 1])} health in a middling game, ${Math.round(bursts.at(-1)!)} at worst`
          : "",
        unfinished ? `unfinished ${unfinished}` : "",
        `the player down ${(downs / games).toFixed(1)} times a game, in ${pct(lowest.filter((n) => n <= 0).length)} of them; lowest health ${Math.round(100 * lowest[games >> 1])}%`,
        dreams + mistakes
          ? `dreams a game ${(dreams / games).toFixed(1)} solved, ${(mistakes / games).toFixed(1)} lost`
          : "",
        onAlly + onPlayer
          ? `foes after an ally ${Math.round((100 * onAlly) / (onAlly + onPlayer))}% of the time (ally:player ${(onAlly / Math.max(1, onPlayer)).toFixed(2)}), damage ally:player ${(hitAlly / Math.max(1, hitPlayer)).toFixed(2)}`
          : "",
        `hardest hit ${Math.round(100 * hardest.share)}% (${hardest.by})`,
      ]
        .filter(Boolean)
        .join(" · "),
    );
  }
