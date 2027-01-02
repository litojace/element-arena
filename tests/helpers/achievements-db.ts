import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import {
  achievementStore,
  type AchievementStore,
} from "../../apps/server/src/achievements/store";
import { achievementPlan } from "../../apps/server/src/achievements/plan";
import { openShopDb } from "./shop-db";

const MIGRATION =
  "supabase/migrations/20270102180000_achievements_2_0.sql" as const;

export interface PlayedMatch {
  players: {
    id: string | null;
    team: number;
    character?: string;
    kos?: number;
    combos?: number;
    dealt?: number;
    feats?: string[];
  }[];
  winner: number | null;
  rounds?: number[];
  mode?: "duel" | "teams" | "ffa";
  arena?: string;
  bot?: "easy" | "normal" | "hard";
  /** When it was played (now). */
  at?: string;
}

/** The real database in memory, with the achievements' store on it and a
 * game to play: everything is recorded through the game server's own doors. */
export async function openAchievementsDb(players: Record<string, string>) {
  const shop = await openShopDb(players);
  const { db, rows } = shop;
  /** One of the game server's calls, by parameter name as PostgREST does. */
  async function service(name: string, args: Record<string, unknown>) {
    await db.exec("reset role;set role service_role");
    const names = Object.keys(args);
    const asked = names.map((n, i) => `${n} => $${i + 1}`).join(", ");
    try {
      const answer = await db.query<{ v: unknown }>(
        `select public.${name}(${asked}) v`,
        names.map((n) =>
          n === "p_refs" || typeof args[n] === "string"
            ? args[n]
            : JSON.stringify(args[n]),
        ),
      );
      return answer.rows[0].v;
    } finally {
      await shop.owner();
    }
  }
  const store: AchievementStore = achievementStore(service);
  const plan = achievementPlan();

  return {
    ...shop,
    service,
    store,
    plan,
    /** The achievements' migration once more (as a second deploy would). */
    again: async () => db.exec(await readFile(MIGRATION, "utf8")),
    standing: (id: string, p = plan) => store.standing(id, p),
    claim: (id: string, refs: string[] | null, p = plan) =>
      store.claim(id, refs, p),
    facts: async (id: string) =>
      Object.fromEntries(
        (
          await rows<{ name: string; value: number }>(
            `select name, max(value)::int as value from public.arena_player_facts($1)
              where value > 0 group by name`,
            [id],
          )
        ).map((f) => [f.name, f.value]),
      ) as Record<string, number | undefined>,
    titles: async (id: string) =>
      (
        await rows<{ name: string }>(
          `select t.name from public.arena_player_titles p
             join public.arena_titles t on t.id = p.title_id where p.player_id = $1`,
          [id],
        )
      ).map((t) => t.name),
    /** What the ledger paid this player, by reason. */
    paid: async (id: string, reason: string) =>
      (
        await rows<{ n: number }>(
          `select coalesce(sum(amount), 0)::int as n from public.arena_coin_ledger
            where player_id = $1 and reason = $2`,
          [id, reason],
        )
      )[0].n,
    /** A finished match, reported by every person in it. */
    async play(m: PlayedMatch) {
      const id = randomUUID();
      const winner = m.winner;
      const summary = {
        v: 1,
        mode: m.mode ?? "duel",
        arena: m.arena ?? "classic",
        bot: m.bot ?? null,
        winnerTeam: winner,
        rounds: m.rounds ?? (winner === null ? [] : [winner, winner]),
        players: m.players.map((p) => ({
          account: p.id,
          name: p.id ? "Somebody" : "Bot",
          character: p.character ?? "voltkit",
          team: p.team,
          dealt: p.dealt ?? 100,
          kos: p.kos ?? 0,
          combos: p.combos ?? 0,
          ...(p.feats ? { feats: p.feats } : {}),
        })),
      };
      if (m.at) {
        // The past: written as the report would have, on its own day.
        await rows(
          `insert into public.arena_matches(id, mode, arena, vs_bot, summary, played_at)
           values ($1, $2, $3, $4, $5, $6)`,
          [
            id,
            summary.mode,
            summary.arena,
            m.players.some((p) => !p.id),
            JSON.stringify(summary),
            m.at,
          ],
        );
        for (const p of summary.players)
          if (p.account)
            await rows(
              `insert into public.arena_match_players(match_id, player_id, character, team, won, dealt, kos, combos)
               values ($1, $2, $3, $4, $5, $6, $7, $8)`,
              [
                id,
                p.account,
                p.character,
                p.team,
                p.team === winner,
                p.dealt,
                p.kos,
                p.combos,
              ],
            );
        return id;
      }
      for (const p of m.players)
        if (p.id)
          await service("arena_report_match_for", {
            p_player: p.id,
            p_match_id: id,
            p_summary: summary,
          });
      return id;
    },
  };
}
export type AchievementsDb = Awaited<ReturnType<typeof openAchievementsDb>>;
