// Throwaway probe (not committed): Pyranda against brawlers, bot duels on main.
import { writeFileSync } from "node:fs";
import { CHARACTERS, RULES, type Ability, type Fighter } from "../../packages/shared/src/index.ts";
import { Arena } from "../../apps/server/src/simulation.ts";
import { BotBrain, type BotLevel } from "../../apps/server/src/bot.ts";
const [level, games, out] = [process.argv[2] as BotLevel, +process.argv[3], process.argv[4]];
const opps = (process.env.OPPS ?? "coilemur,shadopus,astrabun").split(",");
const res: Record<string, any> = {};
// PYR_STYLE: extra bot style for Pyranda only (e.g. {"range":1.5}), to test spacing.
const pyrStyle = process.env.PYR_STYLE ? JSON.parse(process.env.PYR_STYLE) : null;
if (pyrStyle) {
  const orig = (BotBrain.prototype as any).styleOf;
  (BotBrain.prototype as any).styleOf = function (me: Fighter) {
    const base = orig.call(this, me);
    return me.character === "pyranda" ? { ...base, ...pyrStyle } : base;
  };
}
for (const opp of opps) {
  const r = { games: 0, pyrWins: 0, rounds: 0, sec: 0, oppReach: 0, near: 0, pyrDealt: 0, oppDealt: 0,
    lobCasts: 0, lobCastsNear: 0, lobHits: 0, lobHitsNear: 0, mortarCasts: 0, mortarHits: 0, curtainCasts: 0 };
  for (let g = 0; g < games; g++) {
    const seed = 7000 + g;
    const a = new Arena(`probe${seed}`);
    if (process.env.RR_COURTS === "1") a.rotateArenas = true;
    const [first, second] = g % 2 ? [opp, "pyranda"] : ["pyranda", opp];
    a.add("A", "A", first as any); a.add("B", "B", second as any);
    a.bots.set("A", new BotBrain("A", level, seed)); a.bots.set("B", new BotBrain("B", level, seed * 7 + 3));
    const pid = first === "pyranda" ? "A" : "B";
    const gap = () => { const [p, q] = a.players; return Math.hypot(p.x - q.x, p.y - q.y); };
    const cast = a.cast.bind(a);
    a.cast = (p: Fighter, ab: Ability, ex?: boolean) => {
      if (a.phase === "playing" && p.hp > 0 && p.id === pid) {
        if (ab.id === "ember-lob") { r.lobCasts++; if (gap() <= 260) r.lobCastsNear++; }
        if (ab.id === "chestnut-mortar") r.mortarCasts++;
        if (ab.id === "ember-curtain") r.curtainCasts++;
      }
      return cast(p, ab, ex);
    };
    const damage = a.damage.bind(a);
    a.damage = (t: Fighter, amt: number, owner: string, ab?: Ability) => {
      const before = t.hp; const ret = damage(t, amt, owner, ab);
      if (owner === pid && t.id !== pid && before - t.hp > 0 && ab) {
        if (ab.id === "ember-lob") { r.lobHits++; if (gap() <= 260) r.lobHitsNear++; }
        if (ab.id === "chestnut-mortar") r.mortarHits++;
      }
      return ret;
    };
    a.start(); a.acknowledgeInstructions("A");
    const oppBasic = (CHARACTERS as any)[opp].basic.range + RULES.radius;
    for (let s = 0; s < 30 * 60 * 12 && a.phase !== "finished"; s++) {
      a.tick();
      if (a.phase !== "playing") continue;
      const [p, q] = a.players; if (p.hp <= 0 || q.hp <= 0) continue;
      const d = gap(); r.sec += 1 / RULES.tick;
      if (d <= oppBasic) r.oppReach += 1 / RULES.tick;
      if (d <= 260) r.near += 1 / RULES.tick;
    }
    if (a.phase !== "finished") continue;
    r.games++; r.rounds += a.round;
    if (a.winner === pid) r.pyrWins++;
    const me = a.players.find((f) => f.id === pid)!, them = a.players.find((f) => f.id !== pid)!;
    r.pyrDealt += me.stats.dealt; r.oppDealt += them.stats.dealt;
  }
  res[opp] = r;
  console.log(opp, JSON.stringify(r));
}
writeFileSync(out, JSON.stringify(res, null, 1));
console.log("PROBE-DONE");
