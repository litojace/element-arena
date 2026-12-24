"""countdown-spec.py IN OUT: battle-performance.spec.ts with the squad of PERF_HEROES, whose match opens in
its countdown (where moves-2-0 rehearses its effects) and is let go once the rehearsal, if any, is over. The fight is
worked out before the clock starts and played back on it, as a server of its own would send it: worked out in the page
as it goes, it falls behind when painting does, then rushes, and casts crowd together as they never do in a match."""
import sys
src, out = sys.argv[1:]
t = open(src).read()
for old, new in (
    ('process.env.PERF_SQUAD === "heavy"', "process.env.PERF_HEROES"),
    ('? ["pyranda", "sunbara", "mystowl", "coilemur"]', '? process.env.PERF_HEROES.split(",")'),
    ('        a.start();\n        a.phase = "playing";', '        a.start();\n        a.phase = "countdown";'),
    ('        w.__startGpuFight = () => {\n', '        w.__startGpuFight = () => {\n          a.phase = "playing";\n'),
    ('    await page.evaluate(() => (window as any).__startGpuFight());', '''    await page.waitForTimeout(1500);
    const rehearsed = await page.waitForFunction(() => {
      const r = (window as any).__perfGame.scene.getScene("arena").rehearsal;
      if (!r) return "none here";
      return r.frames > 0 && !r.waiting.length && !r.on && `${r.frames} frames`;
    }, undefined, { timeout: 60_000 });
    console.log("REHEARSED", await rehearsed.jsonValue());
    await page.evaluate(() => (window as any).__startGpuFight());'''),
    # The fight on tape: every tick's snapshot, before the clock starts.
    ('      const step = () => {\n        // Restore', '      const tape: { snap?: any; sim: any }[] = [];\n      const step = () => {\n        // Restore'),
    ('        if (tick % Math.round(tickHz / snapshotHz)) return;', '        tape[tick] = { sim: { ...w.__simulation, debt: 0 } };\n        if (tick % Math.round(tickHz / snapshotHz)) return;'),
    ("""        const start = performance.now();
        w.__push();
        w.__perf.push.push(performance.now() - start);
        if (tick % 10 === 0)
          w.__perf.bytes.push(JSON.stringify(w.__snap).length);
""", """        tape[tick].snap = structuredClone(w.__snap);
      };
      const play = ({ snap, sim }: { snap?: any; sim: any }) => {
        w.__simulation = sim;
        if (!snap) return;
        w.__snap = snap;
        const start = performance.now();
        w.__push();
        w.__perf.push.push(performance.now() - start);
        if (sim.ticks % 10 === 0) w.__perf.bytes.push(JSON.stringify(snap).length);
"""),
    ('          a.phase = "playing";\n', '          a.phase = "playing";\n          for (let i = 0; i < tickHz * 30; i++) step();\n'),
    ("""        const until = gpu ? Math.min(due, stepped + 10) : due;
        while (stepped < until) {
          stepped++;
          step();
        }
        if (gpu) w.__simulation.debt = due - stepped;
""", """        while (stepped < due && tape[stepped + 1]) play(tape[++stepped]!);
"""),
    # Each frame first takes what is due: a timer waits for as long as painting keeps the page busy (2 s, measured).
    ("      w.__fight = setInterval(() => {\n", "      w.__deliver = () => {\n"),
    ("      }, 1000 / tickHz);\n      const game", "      };\n      w.__fight = setInterval(() => w.__deliver(), 1000 / tickHz);\n      const game"),
    ("        game.loop.callback = (time: number, delta: number) => {\n", "        game.loop.callback = (time: number, delta: number) => {\n          w.__deliver();\n"),
    # How far the fight on screen ever was behind the clock: the drift check compares only the sample's two ends.
    ("      if (GPU) {\n        expect([...new Set(", "      console.log(\"BEHIND\", Math.max(...raw.gpu.map((f: any) => f.clockMs / 1000 - f.serverTime)).toFixed(2));\n      if (GPU) {\n        expect([...new Set("),
):
    if t.count(old) != 1:
        sys.exit(f"countdown-spec: {src} has {t.count(old)} of: {old}")
    t = t.replace(old, new)
open(out, "w").write(t)
