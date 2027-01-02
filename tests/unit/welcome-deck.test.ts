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
import {
  DECK_DIR,
  inputsHash,
  PAINTED_DIR,
} from "../../scripts/welcome-blender/inputs";
import {
  CREW_DIR,
  crewDrawings,
  drawingHashes,
} from "../../scripts/welcome-crew/drawings";
import { webpSize } from "./webp-size";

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

describe("how the crew stand", () => {
  const turns = (svg: string) =>
    [...svg.matchAll(/<g transform="rotate\(([-\d.]+) /g)].map((m) => +m[1]!);
  const drawn = (pose: CrewMember["pose"]) =>
    decodeURIComponent(crewPicture("mystowl", pose).split(",")[1]!);
  it("leans the body over flat feet: the legs come before what turns", () => {
    const svg = drawn({ facing: "right", lean: 9 });
    const upright = drawn({ facing: "right" });
    expect(turns(svg)).toContain(9);
    const legs = svg.slice(0, svg.indexOf('<g transform="rotate(9 '));
    expect(legs, "the legs, drawn outside the turn").toContain("<path");
    expect(upright.indexOf("<g transform")).toBeLessThan(
      upright.indexOf("<path"),
    );
  });
  // One of Halcyra's wings went in under its jacket, and the other lay over
  // its collar.
  it("treats both raised arms alike from the front", () => {
    const pose = { facing: "down", farLift: 62, nearLift: 62 } as const,
      svg = decodeURIComponent(crewPicture("halcyra", pose).split(",")[1]!),
      near = svg.indexOf("rotate(-62 "),
      layersFrom = (at: number) => svg.slice(at).split("<svg ").length - 1;
    // Its own layer, then the torso's and the face's.
    expect(near).toBeGreaterThan(svg.indexOf("rotate(62 "));
    expect(layersFrom(near)).toBe(3);
  });
  it("turns all of who lies down, feet too", () => {
    const svg = drawn({ facing: "right", lying: -42 });
    expect(turns(svg)[0]).toBe(-42);
    expect(svg.indexOf("<g transform")).toBeLessThan(svg.indexOf("<path"));
  });
  it("only Mossloth, in the hammock, lies", () => {
    expect(crew.filter(({ pose }) => pose.lying).map(({ id }) => id)).toEqual([
      "mossloth",
    ]);
  });
});

describe("the welcome deck's painted pictures", () => {
  it("shows each picture once, and each has its file", () => {
    const things = SCENE.filter((thing) => typeof thing === "string");
    expect([...things].sort()).toEqual(Object.keys(PICTURES).sort());
    const files = readdirSync(PAINTED_DIR);
    for (const name of [...things, "balloon", "sky", "sea", "clouds"])
      expect(files).toContain(`${name}.webp`);
  });
  it("were made from today's scripts and layout", () => {
    const { inputs } = JSON.parse(
      readFileSync(`${PAINTED_DIR}inputs.json`, "utf8"),
    );
    expect(
      inputs,
      "run: npx tsx scripts/welcome-blender/make.mts (its header says what it needs), and commit painted/",
    ).toBe(inputsHash());
  });
  it("the pennant's row holds the frames the page steps through", () => {
    // (That its loop closes, paint_deck.py checks as it lays the row.)
    const { width, height } = webpSize(`${PAINTED_DIR}pennant.webp`);
    expect(width % PENNANT_FRAMES).toBe(0);
    const { w, h } = PICTURES.pennant;
    expect(width / PENNANT_FRAMES / height).toBeCloseTo(w / h, 1);
    const css = readFileSync(
      `${DECK_DIR}../themes/poster/welcome-deck.css`,
      "utf8",
    );
    expect(css).toContain(`steps(${PENNANT_FRAMES})`);
  });
  it("are never painted in the game", () => {
    for (const file of readdirSync(DECK_DIR).filter((f) => f.endsWith(".ts")))
      expect(readFileSync(DECK_DIR + file, "utf8"), file).not.toMatch(
        /getContext|createElement\("canvas"\)/,
      );
  });
});

// Drawn in the game as SVG images, the crew brought the Android emulator down
// in 6 of 15 launches; as painted pictures, in 2 of 40 (1 Jan 2027,
// docs/welcome-deck.md, "The crew's pictures").
describe("the crew's pictures", () => {
  it("are of the drawings as they are now", () => {
    const noted = JSON.parse(readFileSync(`${CREW_DIR}drawings.json`, "utf8"));
    expect(
      noted,
      "a pose, a champion or its Sky Pirates skin changed: run npx tsx scripts/welcome-crew/paint.mts, look at the title, and commit painted/crew/",
    ).toEqual(drawingHashes());
  });
  it("are one file each, at the size they were painted", () => {
    const drawings = crewDrawings();
    expect(readdirSync(CREW_DIR).sort()).toEqual(
      [...drawings.map(({ id }) => `crew-${id}.webp`), "drawings.json"].sort(),
    );
    for (const { id, width, height } of drawings)
      expect(webpSize(`${CREW_DIR}crew-${id}.webp`), id).toEqual({
        width,
        height,
      });
  });
  it("have a cache of their own, before the one the raid art fills", () => {
    const rules = [
      ...readFileSync(`${DECK_DIR}../sw.ts`, "utf8").matchAll(
        /cache: "([\w-]+)",\s+test: \/(.+)\/,/g,
      ),
    ];
    const rule = rules.find(([, , test]) =>
      new RegExp(test!).test("/assets/crew-halcyra-B-K_5ov1.webp"),
    );
    expect(rule?.[1]).toBe("arena-crew-v1");
  });
  it("are never drawn in the game", () => {
    // What the page loads may take the poses' types, not the drawing itself.
    for (const file of ["deck.ts", "crew.ts", "layout.ts", "figure-box.ts"])
      expect(readFileSync(DECK_DIR + file, "utf8"), file).not.toMatch(
        /import (?!type )[^;]*"\.\/(figure|marks|tools)"|data:image\/svg/,
      );
  });
});
