/** The numbers in a film (bare-fight.ts): whose hits still tell what they took. */
import { readFileSync } from "node:fs";
import { transform } from "esbuild";
import { expect, it } from "vitest";
import { SEATS } from "../../scripts/app-store/preview/battle-sim";
import { bareFight } from "../../scripts/instagram/launch-reel/bare-fight";

const EVENTS = "battle/scene-events.ts";
const WORDS = "battle-text.ts";

it("leaves out what the quiet ones take, and only that", () => {
  const [[from, to]] = bareFight({ quiet: [SEATS[0], SEATS[2]] })[EVENTS];
  const source = readFileSync(`apps/client/src/${EVENTS}`, "utf8");
  expect(source.split(from)).toHaveLength(2);
  const shown = (kind: string, target: string) =>
    new Function("event", "battleNumber", `${to} return number;`)(
      { kind, target },
      () => "told",
    );
  expect(shown("hit", SEATS[0])).toBeNull();
  expect(shown("hit", SEATS[2])).toBeNull();
  expect(shown("heal", SEATS[0])).toBe("told");
  expect(shown("hit", SEATS[1])).toBe("told");
});

it("sets each one's numbers on a raid boss aside, and nobody else's", async () => {
  const [[from, to]] = bareFight({ aside: { [SEATS[1]]: 70 } })[EVENTS];
  // As the client is served: the anchor is that text.
  const source = readFileSync(`apps/client/src/${EVENTS}`, "utf8");
  const { code } = await transform(source, { loader: "ts" });
  expect(code.split(from)).toHaveLength(2);
  const at = (source: string, target: string) =>
    new Function("event", "number", `return [${to}][0];`)(
      { x: 100, y: 0, source, target },
      { text: "" },
    );
  expect(at(SEATS[1], "raid-boss")).toBe(170);
  expect(at(SEATS[0], "raid-boss")).toBe(100);
  expect(at(SEATS[1], SEATS[0])).toBe(100);
});

it("keeps numbers and no other word, or no word at all", () => {
  const hides = (patches: ReturnType<typeof bareFight>, text: string) => {
    let hidden = false;
    const label = { setVisible: () => (hidden = true) };
    const code = patches[WORDS][0][1].split("\n")[0];
    new Function("label", "text", code)(label, text);
    return hidden;
  };
  for (const text of ["−12", "+2", "−1,250", "+3.5"]) {
    expect(hides(bareFight({}), text), text).toBe(false);
    expect(hides(bareFight(), text), text).toBe(true);
  }
  for (const text of ["SOAKED!", "+25% ULT", "COMBO!"])
    expect(hides(bareFight({}), text), text).toBe(true);
  expect(bareFight({})[EVENTS]).toBeUndefined();
});
