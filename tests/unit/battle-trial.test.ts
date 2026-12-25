import { describe, expect, it, vi } from "vitest";
import { trialAsked } from "../../apps/client/src/perf/trial/asked";
import { freshBuffers } from "../../apps/client/src/perf/trial/fresh-buffers";
import {
  TRIAL,
  TrialSchedule,
} from "../../apps/client/src/perf/trial/schedule";
import {
  leaveOut,
  switchesFor,
} from "../../apps/client/src/perf/trial/switches";
import { trialTable } from "../../apps/client/src/perf/trial/table";

/** Plays `seconds`, each frame as long as `gapOf` says for what is off. */
function play(
  run: TrialSchedule,
  seconds: number,
  gapOf: (off: string | undefined) => number,
  { from = 0, standing = 4 } = {},
) {
  let now = from;
  while (now < from + seconds * 1000) {
    now += gapOf(run.off);
    run.frame(now, standing, 5);
  }
  return now;
}
const turnSeconds = (TRIAL.settleMs + TRIAL.stretchMs) / 1000;

describe("the battle trial (?perf=1&try=1)", () => {
  it("is only on when the address asks for both", () => {
    expect(trialAsked("?perf=1&try=1")).toBe("few");
    expect(trialAsked("?try=1&lang=vi&perf=1")).toBe("few");
    expect(trialAsked("?perf=1&try=all")).toBe("all");
    expect(trialAsked("?perf=1")).toBeUndefined();
    expect(trialAsked("?try=1")).toBeUndefined();
    expect(trialAsked("?perf=1&try=10")).toBeUndefined();
    expect(trialAsked("")).toBeUndefined();
  });

  it("the short round comes to each mend twice in a minute", () => {
    const run = new TrialSchedule(switchesFor("few").map((s) => s.id));
    play(run, 2 * 5 * 2 * turnSeconds + turnSeconds, () => 20);
    for (const v of run.verdicts()) expect(v.gains, v.id).toHaveLength(2);
    expect(run.verdicts()).toHaveLength(switchesFor("few").length);
    for (const mend of switchesFor("few"))
      expect(switchesFor("all")).toContain(mend);
  });

  it("says how far apart the normal stretches were", () => {
    const run = new TrialSchedule(["a"]);
    const now = play(run, turnSeconds * 1.5, () => 25);
    play(run, turnSeconds * 3, () => 20, { from: now });
    expect(trialTable(run, "about")).toMatch(
      /normal, 4 standing .*\(40\.0 to 50\.0, 2×\)/,
    );
  });

  it("marks a row the screen holds at its cap", () => {
    const run = new TrialSchedule(["page", "buffers"]);
    play(run, turnSeconds * 5.5, (off) => (off === "page" ? 1000 / 60 : 20));
    const row = (label: string) =>
      trialTable(run, "about")
        .split("\n")
        .find((l) => l.startsWith(label));
    expect(row("no page over canvas")).toMatch(/at the cap$/);
    expect(row("fresh vertex buffers")).toMatch(/\(once\)$/);
  });

  it("puts a normal stretch between any two switches", () => {
    const run = new TrialSchedule(["a", "b"]);
    play(run, turnSeconds * 9, () => 20);
    expect(run.stretches.slice(0, 8).map((s) => s.off ?? "-")).toEqual(
      // The second round runs backwards.
      ["-", "a", "-", "b", "-", "b", "-", "a"],
    );
  });

  it("finds the switch that made the difference, and by how much", () => {
    const run = new TrialSchedule(["a", "b"]);
    play(run, turnSeconds * 9, (off) => (off === "b" ? 20 : 25));
    const [a, b] = run.verdicts();
    expect(a!.off.fps - a!.normal.fps).toBeCloseTo(0, 5);
    expect(b!.off.fps).toBeCloseTo(50, 5);
    expect(b!.normal.fps).toBeCloseTo(40, 5);
    expect(b!.gains).toHaveLength(2);
  });

  it("a switch isn't credited with a fighter going down", () => {
    const run = new TrialSchedule(["a"]);
    // Four up and slow; then two up and fast, from the middle of "a" on.
    const now = play(run, turnSeconds * 1.5, () => 25);
    expect(run.off).toBe("a");
    play(run, turnSeconds * 3.5, () => 17, { from: now, standing: 2 });
    const [a] = run.verdicts();
    expect(a!.off.fps - a!.normal.fps).toBeCloseTo(0, 5);
    expect(run.byStanding().map((s) => s.standing)).toEqual([4, 2]);
  });

  it("leaves out a pause, and starts that stretch over", () => {
    const run = new TrialSchedule(["a"]);
    const now = play(run, turnSeconds * 0.8, () => 20);
    play(run, turnSeconds * 1.2, () => 20, { from: now + 5000 });
    expect(run.stretches).toHaveLength(1);
    expect(run.stretches[0]!.fps).toBeCloseTo(50, 5);
    expect(run.stretches[0]!.stutter).toBe(0);
  });

  it("hides objects for one paint only, and leaves hidden ones hidden", () => {
    const court = { type: "Image", depth: -10, visible: true },
      ring = { type: "Graphics", depth: 0.3, visible: true },
      pooled = { type: "Graphics", depth: 0.3, visible: false };
    const lines = switchesFor("all").find((s) => s.id === "lines")!;
    const putBack = leaveOut([court, ring, pooled], lines.hides);
    expect([court, ring, pooled].map((o) => o.visible)).toEqual([
      true,
      false,
      false,
    ]);
    putBack();
    expect([court, ring, pooled].map((o) => o.visible)).toEqual([
      true,
      true,
      false,
    ]);
  });

  it("gives a buffer its full room back when fresh buffers end", () => {
    const sizes = new Map<object, number>(),
      buffer = {} as WebGLBuffer;
    let bound: object | null = null;
    const gl = {
      ARRAY_BUFFER: 1,
      ARRAY_BUFFER_BINDING: 2,
      BUFFER_SIZE: 3,
      STREAM_DRAW: 4,
      DYNAMIC_DRAW: 5,
      getParameter: () => null,
      getBufferParameter: () => sizes.get(bound!),
      bindBuffer: (_: number, b: object | null) => void (bound = b),
      bufferData: (_: number, data: number | ArrayBufferView) =>
        void sizes.set(
          bound!,
          typeof data === "number" ? data : data.byteLength,
        ),
      bufferSubData: vi.fn((_: number, at: number, data: ArrayBufferView) => {
        // What WebGL answers with INVALID_VALUE, and nothing drawn.
        if (at + data.byteLength > sizes.get(bound!)!) throw new Error("room");
      }),
    };
    sizes.set(buffer, 1000);
    const written = gl.bufferSubData;
    const fresh = freshBuffers(gl as unknown as WebGLRenderingContext);
    gl.bindBuffer(1, buffer);
    fresh(true);
    gl.bufferSubData(1, 0, new Uint8Array(40));
    expect(sizes.get(buffer)).toBe(40);
    expect(written).not.toHaveBeenCalled();
    fresh(false);
    gl.bufferSubData(1, 0, new Uint8Array(900));
    expect(sizes.get(buffer)).toBe(1000);
    expect(written).toHaveBeenCalledOnce();
  });

  it("the table names every switch, reached or not", () => {
    const run = new TrialSchedule(switchesFor("all").map((s) => s.id));
    play(run, turnSeconds * 5.5, () => 20);
    const table = trialTable(run, "about");
    for (const { label } of switchesFor("all")) expect(table).toContain(label);
    expect(table).toContain("not reached");
    expect(table).toMatch(/normal, 4 standing/);
    const few = trialTable(
      new TrialSchedule(switchesFor("few").map((s) => s.id)),
      "about",
    );
    expect(few).not.toContain("density 1");
  });
});
