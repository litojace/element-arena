import { describe, expect, it } from "vitest";
import { drawContact } from "../../scripts/series/engine/tail-contact";

/** Tells how dark the ends of every shade are that is laid. */
function sheet() {
  const ends: string[] = [];
  let hard = 0;
  const c = new Proxy(
    {
      createRadialGradient: () => ({
        addColorStop: (at: number, color: string) => {
          if (at === 1) ends.push(color);
        },
      }),
      fill: () => void hard++,
    },
    { get: (its, key) => its[key as keyof typeof its] ?? (() => {}) },
  );
  return {
    c: c as unknown as CanvasRenderingContext2D,
    ends,
    isHard: () => hard,
  };
}

describe("the shade right under a tail that lies there", () => {
  it("fades out all round, and never ends in a line", () => {
    const { c, ends, isHard } = sheet();
    drawContact(
      c,
      [0, 4, 8].map((x) => ({ x, y: 0, half: 6 })) as never,
      { under: 6 } as never,
    );
    expect(ends).toHaveLength(3);
    expect(ends.every((color) => /,\s*0\)$/.test(color))).toBe(true);
    expect(isHard()).toBe(0);
  });
});
