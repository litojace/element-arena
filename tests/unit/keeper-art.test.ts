import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { valueOf } from "../../apps/client/src/story/keeper-art/art-record";
import {
  KEEPER_ART,
  KEEPER_ART_IDS,
} from "../../apps/client/src/story/keeper-art/keeper-art-table";
import {
  PAINTED_DIR,
  inputsHash,
  inputsNote,
} from "../../scripts/keeper-paint/inputs.mjs";

const RUN =
  "npx playwright test --config scripts/keeper-paint/playwright.config.ts";

describe("the Keepers' shipped art", () => {
  it.each(KEEPER_ART_IDS)("%s's is of its drawing as it is now", (id) => {
    const noted = JSON.parse(readFileSync(inputsNote(id), "utf8")).inputs;
    expect(
      noted,
      `${id}'s drawing or rig changed (${KEEPER_ART[id].rig}.ts): paint it again with \`KEEPERS=${id} ${RUN}\` and commit story/keeper-art/painted/`,
    ).toBe(inputsHash(KEEPER_ART[id].rig));
  });

  it.each(KEEPER_ART_IDS)("%s's numbers have every picture they name", (id) => {
    const { pictures, record } = JSON.parse(
      readFileSync(`${PAINTED_DIR}${id}.json`, "utf8"),
    );
    expect(pictures).toBeGreaterThan(0);
    for (let i = 0; i < pictures; i++)
      expect(existsSync(`${PAINTED_DIR}${id}-${i}.webp`)).toBe(true);
    const canvases = Array.from(
      { length: pictures },
      () => ({}) as HTMLCanvasElement,
    );
    expect(() => valueOf(record, canvases)).not.toThrow();
  });

  it("says which picture is missing", () => {
    expect(() => valueOf({ page: { $picture: 2 } }, [])).toThrow(/picture 2/);
  });
});
