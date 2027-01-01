import { describe, expect, it } from "vitest";
import { broughtFile } from "../../scripts/series/sound/private-file";

describe("a sound file that is kept in the private repository", () => {
  it("is asked for by name, with how to bring it, when it isn't here", () => {
    expect(() => broughtFile("/nowhere/near2.mp3")).toThrow(
      /\/nowhere\/near2\.mp3 is not here: .*bring-sounds\.sh/,
    );
  });
  it("is itself when it is", () => {
    const here = new URL(import.meta.url).pathname;
    expect(broughtFile(here)).toBe(here);
  });
});
