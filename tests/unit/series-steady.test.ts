import { describe, expect, it } from "vitest";
import { alive, effort } from "../../scripts/series/engine/acting";
import { beats, mix, startle } from "../../scripts/series/engine/time";
import { turnOf } from "../../scripts/series/engine/turned";
import { tremblesIn, type SpotAt } from "../../scripts/series/trembles";

describe("nothing in a film trembles", () => {
  it("a breath that slows never beats faster than its paces", () => {
    const pace = (t: number) => mix(9, 3, Math.min(1, Math.max(0, t - 8)));
    let before = beats(0, pace);
    for (let t = 1 / 30; t < 12; t += 1 / 30) {
      const now = beats(t, pace);
      expect((now - before) * 30).toBeGreaterThan(2.9);
      expect((now - before) * 30).toBeLessThan(9.1);
      before = now;
    }
  });
  it("a steady pace beats as it did", () => {
    expect(beats(7.3, 3.1)).toBeCloseTo(7.3 * 3.1, 9);
    expect(beats(7.3, () => 3.1)).toBeCloseTo(7.3 * 3.1, 9);
  });
  it("a body breathes by those beats", () => {
    const part = () => ({ y: 0, rotation: 0 });
    const at = (t: number) => {
      const p = { body: part(), head: part() };
      alive(
        { p, squash() {} } as unknown as Parameters<typeof alive>[0],
        t,
        (s) => mix(9, 3, Math.min(1, Math.max(0, s - 8))),
        1,
      );
      return p.head.y;
    };
    // (A sine of up to 9 radians a second: no frame moves it further.)
    for (let t = 6; t < 12; t += 1 / 30)
      expect(Math.abs(at(t + 1 / 30) - at(t))).toBeLessThan((0.9 * 9.1) / 30);
  });
  it("a part that leans a little and is squashed keeps its way round", () => {
    // Turned a hair to the right inside a body wider than high that leans
    // back: its two edges lean to different sides.
    const m = { a: 1, b: 0.01, c: 0.02, d: 1 };
    expect(turnOf(m)).toBeCloseTo(0.01, 4);
  });
  it("a head nods with a voice softly, however its mouth snaps", () => {
    // Three short words.
    const words = [
      [1, 1.07],
      [1.2, 1.3],
      [1.45, 1.49],
    ];
    const speaks = (t: number) =>
      words.some(([from, to]) => t >= from && t < to)
        ? ("eek" as const)
        : undefined;
    const nods = Array.from({ length: 90 }, (_, frame) =>
      effort(speaks, frame / 30, "voltkit"),
    );
    expect(Math.max(...nods)).toBeGreaterThan(0.4);
    // How sharply it bends from one frame to the next: a step would be 0.28.
    for (let i = 2; i < nods.length; i++)
      expect(
        Math.abs(nods[i] - 2 * nods[i - 1] + nods[i - 2]),
        `at frame ${i}`,
      ).toBeLessThan(0.15);
  });
  it("a body starts at a sound once, and doesn't shake", () => {
    const starts = Array.from({ length: 45 }, (_, frame) =>
      startle((frame - 10) / 30, 0),
    );
    expect(Math.max(...starts)).toBeCloseTo(1, 1);
    // Up, down, and one give: never up again as far as an eye sees.
    const down = starts.findIndex((it, i) => i > 13 && it <= 0);
    expect(Math.max(...starts.slice(down))).toBeLessThan(0.03);
    expect(Math.min(...starts)).toBeGreaterThan(-0.15);
  });
});

describe("a line that trembles is found (check-trembles.mts)", () => {
  const track = (at: (frame: number) => number): SpotAt[] =>
    Array.from({ length: 60 }, (_, frame) => ({ frame, x: at(frame), y: 0 }));
  const wrong = (at: (frame: number) => number, cuts: number[] = []) =>
    tremblesIn("head", track(at), new Set(cuts)).map((it) => it.name);

  it("a breath, a step and a shake of the head are smooth", () => {
    expect(wrong((f) => 4 * Math.sin((f / 30) * 3))).toEqual([]);
    expect(wrong((f) => f * 9 + 12 * Math.sin((f / 30) * 18))).toEqual([]);
  });
  it("to and fro in every other frame is a tremble", () => {
    const seen = wrong((f) => 6 * f + (f > 20 && f < 34 ? (f % 2) * 2 : 0));
    expect(new Set(seen)).toEqual(new Set(["head trembles"]));
  });
  it("a line that is elsewhere from one frame to the next has jumped", () => {
    expect(wrong((f) => (f < 30 ? 0 : 10))).toEqual(["head jumps"]);
  });
  it("where the film cuts, everything may be elsewhere", () => {
    expect(wrong((f) => (f < 30 ? 0 : 10), [30])).toEqual([]);
  });
});
