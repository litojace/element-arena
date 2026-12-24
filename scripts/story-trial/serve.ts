/**
 * Trial only (claude/story-all-trial, never merged): the real game server
 * with story mode on and every chapter out, over the real migrations.
 *   npx tsx scripts/story-trial/serve.ts          game 3001, database 3902, control 3903
 * Control: POST /orders {mode, stars, speed, drain}; POST /player; GET /state?id=; POST /sql
 */
import { createServer } from "node:http";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { ANON_KEY, SERVICE_KEY, sessionOf, startSupabase } from "./supabase";
import { pilot, type Orders } from "./pilot";

/** OFFSET moves every port, so a second rig can stand beside the first. */
const OFFSET = Number(process.env.OFFSET ?? 0);
const [GAME, DATA, CONTROL, CLIENT] = [3001, 3902, 3903, 4291].map(
  (port) => port + OFFSET,
) as [number, number, number, number];
const said: string[] = [];
const log = (line: string) => {
  said.push(line);
  console.log(new Date().toISOString().slice(11, 19), line);
};
process.env.SUPABASE_URL = `http://127.0.0.1:${DATA}`;
process.env.SUPABASE_ANON_KEY = ANON_KEY;
process.env.SUPABASE_SERVICE_ROLE_KEY = SERVICE_KEY;
process.env.STORY_ENABLED = "on";
process.env.CLIENT_ORIGIN = `http://127.0.0.1:${CLIENT}`;
const db = await startSupabase(DATA, log);
const { createArenaServer } = await import("../../apps/server/src/server");
const server = createArenaServer({
  story: {
    releases: STORY_CHAPTERS.map(({ id }) => ({ chapter: id, released: true })),
  },
  connectionLog: (event, details) => {
    if (/story|error|fail|crash/i.test(event))
      log(`${event} ${JSON.stringify(details)}`);
  },
});
server.http.listen(GAME, "127.0.0.1", () => log("up"));
let orders: Orders = { mode: "win", speed: 1, drain: 0.12 };
setInterval(() => {
  for (const arena of server.rooms.values()) {
    try {
      pilot(arena, orders);
    } catch (error) {
      log(`pilot: ${(error as Error).stack}`);
    }
  }
}, 1000 / 30);

createServer(async (req, res) => {
  const parts: Buffer[] = [];
  for await (const p of req) parts.push(p as Buffer);
  const body = parts.length ? JSON.parse(Buffer.concat(parts).toString()) : {};
  const url = new URL(req.url!, "http://x");
  const answer = async () => {
    if (url.pathname === "/orders") return (orders = { ...orders, ...body });
    if (url.pathname === "/player") {
      const id = await db.signUp(body.name);
      return { id, session: sessionOf(id) };
    }
    if (url.pathname === "/sql")
      return (await db.sql(body.text, body.args)).rows;
    if (url.pathname === "/said") return said.splice(0);
    if (url.pathname === "/rooms")
      return [...server.rooms.values()].map((a) => ({
        phase: a.phase,
        time: a.time,
        players: a.players.map((p) => [p.id, p.character, Math.round(p.hp)]),
        story: a.snapshot().story,
      }));
    return null;
  };
  try {
    const value = await answer();
    res
      .writeHead(200, { "content-type": "application/json" })
      .end(JSON.stringify(value));
  } catch (error) {
    res.writeHead(500).end((error as Error).message);
  }
}).listen(CONTROL, "127.0.0.1");
