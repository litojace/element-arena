// find-clip.ts <wt> <matches> <out.json> [mode]: Expert promo FFA rounds where a low bot backs off, gets clear, comes back.
const WT = process.argv[2];
const { FIGHTER_IDS, RULES, ARENA_ROTATION, maxHealth } = await import(WT + "/packages/shared/src/index.ts");
const { promoArena } = await import(WT + "/scripts/pvp-video/match.ts");
import { writeFileSync } from "node:fs";
const matches = +process.argv[3], out = process.argv[4];
const base = 31;
let lcg = base * 2654435761;
const rand = () => (lcg = (lcg * 1664525 + 1013904223) >>> 0) / 4294967296;
const found: any[] = [];
for (let m = 0; m < matches; m++) {
  const pool = [...FIGHTER_IDS];
  const picks = Array.from({ length: 4 }, () => pool.splice(Math.floor(rand() * pool.length), 1)[0]);
  const arenaId = ARENA_ROTATION[Math.floor(rand() * ARENA_ROTATION.length)];
  const arena = promoArena(base, m, picks, arenaId);
  let startTick = -1, round = 0;
  const kos: [number, number][] = []; const gone = [false, false, false, false];
  const ep: any = {};
  let eps: any[] = [];
  for (let t = 0; t < 30 * 60 * 12 && arena.phase !== "finished"; t++) {
    const before = arena.phase;
    const dealt = arena.players.map((p: any) => p.stats.dealt ?? 0);
    arena.tick();
    if (before !== "playing" && arena.phase === "playing") { startTick = t; kos.length = 0; gone.fill(false); eps = []; for (const k of Object.keys(ep)) delete ep[k]; }
    if (arena.phase === "playing") {
      const sec = (t - startTick) / RULES.tick;
      arena.players.forEach((p: any, i: number) => {
        if ((p.out || p.hp <= 0) && !gone[i]) { gone[i] = true; kos.push([+sec.toFixed(2), i]); }
        if (p.hp <= 0 || p.out) { delete ep[i]; return; }
        const bo = (arena.bots.get(p.id) as any).backOff;
        if (bo && !ep[i]) ep[i] = { i, champ: p.character, why: bo.why, start: sec, share: p.hp / maxHealth(p.character, "ffa", 4), clear: 0, maxClear: 0, back: -1 };
        const e = ep[i]; if (!e) return;
        const clear = arena.enemiesOf(p, true).filter((o: any) => o.hp > 0).every((o: any) => Math.hypot(o.x - p.x, o.y - p.y) > Math.max(380, arena.kit(o).basic.range + 60) || !arena.lineClear(o, p));
        e.clear = clear ? e.clear + 1 / 30 : 0; e.maxClear = Math.max(e.maxClear, e.clear);
        if (e.maxClear >= 1 && e.back < 0 && (p.stats.dealt ?? 0) > dealt[i]) { e.back = sec; eps.push({ ...e }); delete ep[i]; }
      });
    }
    if (before === "playing" && arena.phase !== "playing") {
      const winner = arena.players.findIndex((p: any) => !p.out && p.hp > 0);
      for (const e of eps) if (e.i === winner) found.push({ seed: base, match: m, round, arena: arenaId, picks, startTick, endTick: t, seconds: (t - startTick) / 30, winner, score: 0, parts: {}, ults: [], kos: kos.map(k => [...k]), ep: e });
      round++;
    }
  }
}
writeFileSync(out, JSON.stringify(found));
console.log(found.length, "found", found.map(f => `m${f.match} r${f.round} ${f.ep.champ} ${f.ep.why} start ${f.ep.start.toFixed(1)} back ${f.ep.back.toFixed(1)} round ${f.seconds.toFixed(1)}s`).join("\n"));
