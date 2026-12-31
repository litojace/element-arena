// Only one rule places a figure's shadow, and it keeps --aside: how far the
// feet stand from the middle of the figure's box (figure-shade.ts). A place's
// own rule once dropped it, so on every sunlit page a shadow slid out from
// under its feet (23 Dec: the finale's its-manners).
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const POSTER = new URL("../../apps/client/src/themes/poster/", import.meta.url);

/** Every rule of Poster's story sheets that moves the shadow itself. */
const placing = readdirSync(POSTER)
  .filter((name) => /^story.*\.css$/.test(name))
  .flatMap((sheet) => {
    const css = readFileSync(new URL(sheet, POSTER), "utf8").replace(
      /\/\*[\s\S]*?\*\//g,
      "",
    );
    return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .map(([, selector, body]) => ({ sheet, selector: selector.trim(), body }))
      .filter(
        ({ selector, body }) =>
          /\.sc-shade(?!::)/.test(selector) &&
          /(^|[\s;])(translate|--across)\s*:/.test(body),
      );
  });

describe("the rules that place a figure's shadow", () => {
  it("keep it under the feet, in every light", () => {
    expect(placing.length).toBeGreaterThan(0);
    for (const { sheet, selector, body } of placing)
      expect(body, `${sheet}: ${selector} drops --aside`).toContain("--aside");
  });
});
