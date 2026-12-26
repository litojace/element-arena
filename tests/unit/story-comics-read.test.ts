import { afterEach, describe, expect, it, vi } from "vitest";
import {
  comicsRead,
  markComicRead,
} from "../../apps/client/src/story/world/comics-read";

// Which comics this device has read (story/world/comics-read.ts).
function storage(initial?: string) {
  let value: string | null = initial ?? null;
  vi.stubGlobal("localStorage", {
    getItem: () => value,
    setItem: (_: string, v: string) => (value = v),
  });
  return () => value;
}

afterEach(() => vi.unstubAllGlobals());

describe("the comics read on this device", () => {
  it("are kept, each once", () => {
    const saved = storage();
    expect([...comicsRead()]).toEqual([]);
    markComicRead("ch1.opening");
    markComicRead("ch1.end");
    markComicRead("ch1.opening");
    expect([...comicsRead()]).toEqual(["ch1.opening", "ch1.end"]);
    expect(saved()).toBe('["ch1.opening","ch1.end"]');
  });
  it("are none when what is saved can't be read", () => {
    for (const bad of ["{", '{"a":1}', "null"]) {
      storage(bad);
      expect([...comicsRead()], bad).toEqual([]);
    }
  });
  it("are remembered until the game closes when storage is blocked", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });
    expect(() => markComicRead("ch1.opening")).not.toThrow();
    // Else the comic the trail leads to would open itself over and over.
    expect([...comicsRead()]).toEqual(["ch1.opening"]);
  });
});
