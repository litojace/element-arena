import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rowNotes } from "../../apps/client/src/story/floor/note-row";

type Room = Parameters<typeof rowNotes>[0];
const octave = (note: number, step: string) =>
  rowNotes({ players: [], story: { octave: { note, step } } } as never as Room);
const tussle = (step: string) =>
  rowNotes({ players: [], story: { tussle: { step } } } as never as Room);
const held = (n: number) => Array<string>(n).fill("yes");
const unplayed = (n: number) => Array<string>(n).fill("no");

describe("a floor game's row of notes (docs/story-finale.md)", () => {
  it("shows which note is being played, and which ones hold", () => {
    expect(octave(0, "do")).toEqual(["now", ...unplayed(7)]);
    expect(octave(3, "do")).toEqual([...held(3), "now", ...unplayed(4)]);
    expect(octave(3, "ring")).toEqual([...held(4), ...unplayed(4)]);
    expect(octave(6, "hang")).toEqual([...held(7), "no"]);
  });
  it("lets a missed note sag until it comes again", () => {
    expect(octave(3, "sour")).toEqual([...held(3), "sour", ...unplayed(4)]);
    expect(octave(3, "do")[3]).toBe("now");
  });
  it("keeps the eighth for you to sound", () => {
    expect(tussle("trot")).toEqual([...held(7), "no"]);
    expect(tussle("bonk")).toEqual([...held(7), "now"]);
    expect(tussle("note")).toEqual(held(8));
  });
  it("never blinks for ever, and is still under Reduce motion", () => {
    const css = readFileSync(
      "apps/client/src/themes/poster/note-row.css",
      "utf8",
    );
    expect(css).not.toContain("infinite");
    expect(css).toMatch(/data-motion="reduced"[^}]*[\s\S]*animation: none/);
  });
});
