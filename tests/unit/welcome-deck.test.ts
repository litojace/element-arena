import { CHARACTERS } from "@arena/shared";
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  type CrewMember,
  SCENE,
} from "../../apps/client/src/welcome-deck/crew";
import { crewPicture } from "../../apps/client/src/welcome-deck/figure";
import {
  PENNANT_FRAMES,
  PICTURES,
} from "../../apps/client/src/welcome-deck/layout";
import { wave } from "../../apps/client/src/welcome-deck/paint/pennant";
import {
  DECK_DIR,
  inputsHash,
  PAINTED_DIR,
} from "../../scripts/welcome-paint/inputs.mjs";

const crew = SCENE.filter(
  (thing): thing is CrewMember => typeof thing !== "string",
);

describe("the front door's crew (docs/welcome-deck.md)", () => {
  it("has each champion once, each at a job of its own", () => {
    const ids = crew.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(CHARACTERS).toHaveProperty(id);
    const poses = crew.map(({ pose }) => JSON.stringify(pose));
    expect(new Set(poses).size).toBe(poses.length);
    // Nor do two share a sign: three once sweated the same two drops.
    const marks = crew.flatMap(({ pose }) => pose.mark ?? []);
    expect(new Set(marks).size).toBe(marks.length);
  });
  for (const { id, pose } of crew) {
    it(`${id} doesn't stare out at the player`, () => {
      expect(
        pose.facing !== "down" || pose.mood === "happy" || pose.asleep,
        "from the front, its eyes are shut",
      ).toBe(true);
    });
    it(`${id}'s picture is one the browser can draw`, () => {
      const svg = decodeURIComponent(crewPicture(id, pose).split(",")[1]!);
      expect(svg).not.toMatch(/undefined|NaN/);
      // An image is read as strict XML: one doubled attribute draws nothing.
      for (const [tag] of svg.matchAll(/<[a-zA-Z][^>]*>/g)) {
        const names = [...tag.matchAll(/\s([\w:-]+)="/g)].map((m) => m[1]);
        expect(new Set(names).size, tag).toBe(names.length);
      }
    });
  }
});

describe("the welcome deck's painted pictures", () => {
  it("shows each picture once, and each has its file", () => {
    const things = SCENE.filter((thing) => typeof thing === "string");
    expect([...things].sort()).toEqual(Object.keys(PICTURES).sort());
    const files = readdirSync(PAINTED_DIR);
    for (const name of [...things, "balloon", "sky", "clouds"])
      expect(files).toContain(`${name}.webp`);
  });
  it("were painted from today's painters", () => {
    const { inputs } = JSON.parse(
      readFileSync(`${PAINTED_DIR}inputs.json`, "utf8"),
    );
    expect(
      inputs,
      "run: npx playwright test --config scripts/welcome-paint/playwright.config.ts",
    ).toBe(inputsHash());
  });
  it("the pennant's wave loops, is tied at the staff, and shows every frame", () => {
    for (const along of [0.2, 0.5, 1])
      expect(wave(along, 1)).toBeCloseTo(wave(along, 0), 6);
    for (const turn of [0, 0.3, 0.7]) expect(wave(0, turn)).toBeCloseTo(0, 6);
    const css = readFileSync(
      `${DECK_DIR}../themes/poster/welcome-deck.css`,
      "utf8",
    );
    expect(css).toContain(`steps(${PENNANT_FRAMES})`);
  });
  it("are never painted in the game", () => {
    for (const file of readdirSync(DECK_DIR).filter((f) => f.endsWith(".ts")))
      expect(readFileSync(DECK_DIR + file, "utf8"), file).not.toMatch(
        /from "\.\/paint\//,
      );
  });
});
