import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ELEMENT_TONES,
  elementTone,
} from "../../packages/shared/src/element-tones";

describe("the elements' colors for a canvas", () => {
  it("are the --el-* tokens, every one of them", () => {
    const css = readFileSync("apps/client/src/ui/tokens.css", "utf8");
    const tokens = [...css.matchAll(/^\s*--el-(\w+):\s*(#[0-9a-f]{6});/gm)];
    expect(
      Object.fromEntries(tokens.map(([, id, tone]) => [id, tone])),
    ).toEqual(
      Object.fromEntries(
        Object.entries(ELEMENT_TONES).map(([k, v]) => [k.toLowerCase(), v]),
      ),
    );
  });

  it("names the element it doesn't know", () => {
    expect(() => elementTone("Cheese")).toThrow('"Cheese"');
  });
});
